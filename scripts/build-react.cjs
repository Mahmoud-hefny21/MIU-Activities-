// Builds the React pages. Output is checked in (like build-frontend.cjs), so deployment is unchanged:
//  1. public/assets/react/pages.js — one classic (IIFE) browser bundle that hydrates every React page.
//  2. Each page's HTML gets the React markup pre-rendered into its <main data-react-page="…">,
//     so the first paint is identical to the static page and works without JavaScript.
// Run: npm run build:react    Verify only: npm run build:react -- --check
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Module = require('node:module');

const root = path.resolve(__dirname, '..');
const check = process.argv.includes('--check');
const bundleFile = 'public/assets/react/pages.js';
const reactDir = path.join(root, 'frontend/react');

async function build() {
  const { build: viteBuild } = await import('vite');
  const react = (await import('@vitejs/plugin-react')).default;
  const shared = { configFile: false, root, logLevel: 'warn', plugins: [react()] };

  // Browser bundle: one IIFE file with React included, no imports, no runtime chunks.
  const [client] = await viteBuild({
    ...shared,
    define: { 'process.env.NODE_ENV': '"production"' },
    build: {
      write: false, minify: true, target: 'es2019', emptyOutDir: false,
      rollupOptions: {
        input: path.join(reactDir, 'main.jsx'),
        output: { format: 'iife', entryFileNames: 'pages.js', inlineDynamicImports: true }
      }
    }
  }).then(result => [].concat(result));
  const bundle = client.output.find(chunk => chunk.type === 'chunk').code;

  // Server render: compile the registry for Node and render each page to static markup.
  const [server] = await viteBuild({
    ...shared,
    build: { write: false, ssr: path.join(reactDir, 'registry.jsx'), minify: false,
      rollupOptions: { output: { format: 'cjs' } } }
  }).then(result => [].concat(result));
  const compiled = new Module(path.join(reactDir, 'registry.ssr.cjs'));
  compiled.paths = Module._nodeModulePaths(reactDir);
  compiled._compile(server.output.find(chunk => chunk.type === 'chunk').code, compiled.id);
  const { pages } = compiled.exports;
  const { createElement } = require('react');
  const { renderToString } = require('react-dom/server');

  const version = crypto.createHash('sha256').update(bundle).digest('hex').slice(0, 12);
  const outputs = [[bundleFile, bundle]];
  for (const [name, page] of Object.entries(pages)) {
    const file = path.join(root, page.html);
    const html = fs.readFileSync(file, 'utf8');
    const open = new RegExp(`(<main\\b[^>]*\\bdata-react-page="${name}"[^>]*>)[\\s\\S]*?(</main>)`);
    if (!open.test(html)) throw new Error(`${page.html} has no <main data-react-page="${name}">.`);
    const tag = `<script src="/${bundleFile.replace(/^public\//, '')}?v=${version}" defer></script>`;
    let next = html.replace(open, (_, start, end) => start + renderToString(createElement(page.component)) + end);
    next = /<script src="\/assets\/react\/pages\.js[^"]*" defer><\/script>/.test(next)
      ? next.replace(/<script src="\/assets\/react\/pages\.js[^"]*" defer><\/script>/, tag)
      : next.replace(/(\s*)(<script src="\/assets\/js\/layout\.js)/, `$1${tag}$1$2`);
    outputs.push([page.html, next]);
  }

  for (const [file, content] of outputs) {
    const destination = path.join(root, file);
    const current = fs.existsSync(destination) ? fs.readFileSync(destination, 'utf8') : null;
    if (check) {
      if (current !== content) throw new Error(`${file} is out of date. Run npm run build:react.`);
    } else if (current !== content) {
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, content);
    }
  }
  console.log(`React pages ${check ? 'verified' : 'built'}: ${Object.keys(pages).join(', ')} (${(bundle.length / 1024).toFixed(1)} KB bundle).`);
}

build().catch(error => { console.error(error.message || error); process.exit(1); });
