// npm run build:react — builds the site from frontend/react/site/**/*.jsx:
//  1. bundles the React app (frontend/react/app, the pages listed in its routes.js) into
//     public/assets/react/app.js, and each other page with React logic (App), or a panel that
//     dashboards embed, into public/assets/react/<path>.js
//  2. renders each page's Head and Body into its .html (public/ or private/), adding its
//     bundle as <script type="module"> with a content-hash ?v= so browsers pick up changes.
//     App pages also get <html data-spa> and preloads of their own code.
// --check: build nothing, fail if any generated file is out of date (used by check:frontend).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { build, createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { ROOT, SITE_DIR, allSources, entryName, targetFor } from './site-paths.mjs';

const check = process.argv.includes('--check');
const OUT_DIR = path.join(ROOT, 'public/assets/react');
const ENTRY_DIR = path.join(ROOT, '.tmp-react-entries');
const MOUNT = path.join(ROOT, 'frontend/react/mount.jsx').replace(/\\/g, '/');
const APP_ENTRY = path.join(ROOT, 'frontend/react/app/main.jsx');
const MANIFEST = path.join(OUT_DIR, '.vite/manifest.json');
const sources = allSources();

const server = await createServer({ configFile: false, root: ROOT, logLevel: 'error', plugins: [react()], server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const pages = [];
let spaNames;
try {
  for (const file of sources) pages.push({ file, name: entryName(file), module: await server.ssrLoadModule(file) });
  spaNames = Object.keys((await server.ssrLoadModule(path.join(ROOT, 'frontend/react/app/routes.js'))).spaPages);
} finally { await server.close(); }
for (const name of spaNames) {
  const page = pages.find(item => item.name === name);
  if (!page?.module.App) throw new Error(`frontend/react/app/routes.js lists ${name}, which has no App.`);
  page.spa = true;
}

// 1. Client bundles
const clientPages = pages.filter(page => page.module.App && (!page.spa || page.module.panel));
const versions = new Map();
if (!check) {
  fs.rmSync(ENTRY_DIR, { recursive: true, force: true });
  const input = {};
  for (const page of clientPages) {
    const entry = path.join(ENTRY_DIR, page.name + '.jsx');
    fs.mkdirSync(path.dirname(entry), { recursive: true });
    fs.writeFileSync(entry, `import * as page from ${JSON.stringify(page.file.replace(/\\/g, '/'))};\nimport { startPage } from ${JSON.stringify(MOUNT)};\nstartPage(page);\n`);
    input[page.name] = entry;
  }
  input.app = APP_ENTRY;
  // createServer above set NODE_ENV=development; the bundles must use React's production build.
  process.env.NODE_ENV = 'production';
  await build({
    configFile: false, mode: 'production', root: ROOT, logLevel: 'warn', plugins: [react()], publicDir: false,
    build: {
      outDir: OUT_DIR, emptyOutDir: true, target: 'es2020', manifest: true,
      rolldownOptions: { input, output: { entryFileNames: '[name].js', chunkFileNames: 'chunks/[name]-[hash].js', assetFileNames: 'chunks/[name]-[hash][extname]' } }
    }
  });
  fs.rmSync(ENTRY_DIR, { recursive: true, force: true });
}
for (const name of [...clientPages.map(page => page.name), 'app']) {
  const bundle = path.join(OUT_DIR, name + '.js');
  if (!fs.existsSync(bundle)) throw new Error(`Missing bundle ${path.relative(ROOT, bundle)}. Run npm run build:react.`);
  versions.set(name, crypto.createHash('sha256').update(fs.readFileSync(bundle)).digest('hex').slice(0, 10));
}
// The chunks an app page needs, so its HTML can start loading them alongside app.js.
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const preloadsFor = file => {
  const files = new Set();
  const visit = key => {
    const chunk = manifest[key];
    if (!chunk || files.has(chunk.file)) return;
    if (!chunk.isEntry) files.add(chunk.file);
    (chunk.imports || []).forEach(visit);
  };
  visit(path.relative(ROOT, file).split(path.sep).join('/'));
  return [...files].sort();
};

// 2. HTML
const { createElement: h } = await import('react');
const { renderStatic: renderToStaticMarkup } = await import('./render-static.mjs');
let stale = 0;
for (const page of pages) {
  const { Head, Body, App, fragment, htmlProps = {}, bodyProps = {} } = page.module;
  if (!Body) throw new Error(`${path.relative(ROOT, page.file)} must export Body.`);
  const note = `<!-- Generated from ${path.relative(ROOT, page.file).split(path.sep).join('/')} by npm run build:react. Edit that file, not this one. -->\n`;
  let html;
  if (fragment) {
    html = note + renderToStaticMarkup(h(Body)) + '\n';
  } else {
    const bundle = page.spa ? 'app' : App && page.name;
    const script = bundle && h('script', { type: 'module', src: `/assets/react/${bundle}.js?v=${versions.get(bundle)}` });
    const preloads = page.spa && preloadsFor(page.file).map(file => h('link', { key: file, rel: 'modulepreload', href: `/assets/react/${file}` }));
    const rootProps = page.spa ? { ...htmlProps, 'data-spa': true } : htmlProps;
    html = '<!DOCTYPE html>\n' + note + renderToStaticMarkup(h('html', rootProps, h('head', null, Head && h(Head), script, preloads), h('body', bodyProps, h(Body)))) + '\n';
  }
  const target = targetFor(page.file);
  // Git on Windows may check files out with CRLF line endings; those count as up to date.
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : null;
  if (current === html) continue;
  if (check) { console.error(`${path.relative(ROOT, target)} is out of date. Run npm run build:react.`); stale++; continue; }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
}
if (stale) process.exit(1);
console.log(`React site ${check ? 'verified' : 'built'}: ${pages.length} pages from ${path.relative(ROOT, SITE_DIR)}, ${clientPages.length} with React logic.`);
