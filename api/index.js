// The server loads after the ES modules it needs are ready (see services/esm-modules.js, services/react-pages.js).
const { ready: pagesReady } = require('../services/react-pages');
const { ready: esmReady } = require('../services/esm-modules');
let app;
let ensureReady;

module.exports = async (req, res) => {
  await Promise.all([pagesReady, esmReady]);
  if (!app) { app = require('../server'); ensureReady = app.ensureReady; }
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (['/api/site/public-data-stream', '/api/admin/dashboard-stream'].includes(pathname)) req.publicStreamDeadline = Date.now() + 30000;
  // Public shells/assets can render before SQL connects. Their API requests still wait for
  // full initialization, including authentication and existing migrations.
  const publicShell = ['/', '/admin/login', '/club-login', '/club-dashboard', '/attendance', '/api/pwa/version'].includes(pathname)
    || /^\/(?:assets|components|push)\//.test(pathname)
    || /^\/(?:pages\/|dashboards\/)?[\w-]+\.html$/.test(pathname)
    || ['/manifest.webmanifest', '/sw.js', '/robots.txt'].includes(pathname);
  if (!publicShell) await ensureReady();
  return app(req, res);
};
