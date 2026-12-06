// npm run build:react — builds the site from frontend/react/site/**/*.jsx:
//  1. bundles each page that exports App (its React logic) into public/assets/react/<path>.js
//  2. renders each page's Head and Body into its .html (public/ or private/), adding the
//     bundle as <script type="module"> with a content-hash ?v= so browsers pick up changes.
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
const sources = allSources();

const server = await createServer({ configFile: false, root: ROOT, logLevel: 'error', plugins: [react()], server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const pages = [];
try {
  for (const file of sources) pages.push({ file, name: entryName(file), module: await server.ssrLoadModule(file) });
} finally { await server.close(); }

// 1. Client bundles
const clientPages = pages.filter(page => page.module.App);
const versions = new Map();
if (!check && clientPages.length) {
  fs.rmSync(ENTRY_DIR, { recursive: true, force: true });
  const input = {};
  for (const page of clientPages) {
    const entry = path.join(ENTRY_DIR, page.name + '.jsx');
    fs.mkdirSync(path.dirname(entry), { recursive: true });
    fs.writeFileSync(entry, `import * as page from ${JSON.stringify(page.file.replace(/\\/g, '/'))};\nimport { startPage } from ${JSON.stringify(MOUNT)};\nstartPage(page);\n`);
    input[page.name] = entry;
  }
  await build({
    configFile: false, root: ROOT, logLevel: 'warn', plugins: [react()], publicDir: false,
    build: {
      outDir: OUT_DIR, emptyOutDir: true, target: 'es2020',
      rolldownOptions: { input, output: { entryFileNames: '[name].js', chunkFileNames: 'chunks/[name]-[hash].js', assetFileNames: 'chunks/[name]-[hash][extname]' } }
    }
  });
  fs.rmSync(ENTRY_DIR, { recursive: true, force: true });
}
for (const page of clientPages) {
  const bundle = path.join(OUT_DIR, page.name + '.js');
  if (!fs.existsSync(bundle)) throw new Error(`Missing bundle ${path.relative(ROOT, bundle)}. Run npm run build:react.`);
  versions.set(page.name, crypto.createHash('sha256').update(fs.readFileSync(bundle)).digest('hex').slice(0, 10));
}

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
    const script = App && h('script', { type: 'module', src: `/assets/react/${page.name}.js?v=${versions.get(page.name)}` });
    html = '<!DOCTYPE html>\n' + note + renderToStaticMarkup(h('html', htmlProps, h('head', null, Head && h(Head), script), h('body', bodyProps, h(Body)))) + '\n';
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
