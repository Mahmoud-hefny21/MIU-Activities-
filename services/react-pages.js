// Every page of the site is a React file in client/views; there are no .html files.
// build/react-pages.mjs (npm run build:react) is those pages compiled for Node: loading it
// renders each one once, so requests are answered from memory.
const { pages, bundles } = require('../build/react-pages.mjs');

// <Slot name="BUNDLE:event-modal" /> in a page stands for that React bundle's module script, with its ?v= hash.
const defaultIcon = '<link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png">';
const withAssets = html => {
  const page = html.replace(/<!-- BUNDLE:([\w/-]+) -->/g, (_, name) => {
    if (!bundles[name]) throw new Error(`No React bundle for ${name}`);
    return `<script type="module" src="${bundles[name]}"></script>`;
  });
  return /<link\b[^>]*\brel="icon"/i.test(page) ? page : page.replace('</head>', defaultIcon + '</head>');
};
const routes = new Map(Object.entries(pages).filter(([key]) => key.startsWith('/')).map(([key, html]) => [key, withAssets(html)]));
routes.set('/', routes.get('/index.html'));

// A public page by URL path (/pages/saved.html), or undefined.
const publicPage = urlPath => routes.get(urlPath);

// A template only the server uses (private:error-page, private:admin-dashboard-v2).
function privatePage(name) {
  const html = pages['private:' + name] && withAssets(pages['private:' + name]);
  if (!html) throw new Error(`Unknown private page ${name}`);
  return html;
}

// Answer with a page; res.send adds the ETag and answers 304 when the browser's copy is current.
function sendPage(res, urlPath) {
  const html = publicPage(urlPath);
  if (!html) throw new Error(`Unknown page ${urlPath}`);
  res.type('html');
  if (['localhost', '127.0.0.1', '::1'].includes(String(res.req.hostname || '').toLowerCase())) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }
  return res.send(html);
}

// Serves the public pages at their URLs (GET/HEAD), where express.static used to serve files.
function servePages(req, res, next) {
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !routes.has(req.path)) return next();
  return sendPage(res, req.path);
}

// The browser bundle of a page with React logic (pages/miu-attendance), with its ?v= hash.
function bundleUrl(name) {
  if (!bundles[name]) throw new Error(`No React bundle for ${name}`);
  return bundles[name];
}

module.exports = { publicPage, privatePage, sendPage, servePages, bundleUrl, pagePaths: () => [...routes.keys()] };
