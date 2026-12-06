const { bundleUrl, privatePage, publicPage, sendPage } = require('./react-pages');
const toolIds = require('../public/assets/js/admin-dashboard-tools').map(tool => tool.id);
// Reuse trusted repository templates (the site's React pages); never fetch HTML or execute user-supplied markup.
function element(source, tag, id) {
  const start = source.search(new RegExp(`<${tag}\\b[^>]*\\bid="${id}"[^>]*>`));
  if (start < 0) throw new Error(`Missing dashboard template: ${id}`);
  const tags = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g'); tags.lastIndex = start;
  let depth = 0, match;
  while ((match = tags.exec(source))) {
    depth += match[1] ? -1 : 1;
    if (!depth) return source.slice(start, tags.lastIndex);
  }
  throw new Error('Unclosed dashboard template element');
}
function renderDashboardPage(root, tool = '') {
  let html = privatePage('admin-dashboard-v2');
  const source = relative => publicPage('/' + relative);
  const assets = [], scripts = [], modules = [];
  let content = '';
  // A tool that is a React page: an empty root it renders into (embedded: no Back link) and its bundle.
  const reactTool = (page, attributes = '') => {
    modules.push(bundleUrl(page));
    return `<div${attributes} data-react-root data-embedded></div>`;
  };
  if (tool === 'clubs') scripts.push('cloudinary-upload');
  if (tool === 'excel-review') scripts.push('cloudinary-upload', 'import-templates', 'club-names', 'pages/admin-excel-import');
  if (tool === 'profile') scripts.push('cloudinary-upload');
  if (tool === 'member-import') scripts.push('import-templates', 'club-names', 'pages/admin-member-import');
  if (tool === 'student-attendance') scripts.push('student-attendance');
  if (['workflows', 'blocked-requests'].includes(tool)) { scripts.push('workflow-ui'); assets.push('workflow'); }
  if (tool === 'custom-roles') { scripts.push('custom-role-admin'); assets.push('workflow'); }
  const main = relative => source(relative).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1];
  if (['staff', 'supervisors'].includes(tool)) {
    content = reactTool(`dashboards/${tool === 'staff' ? 'staff' : 'supervisor'}-management`, ' class="supervisor-main supervisor-management v2-management-content"');
    assets.push('supervisor-dashboard', 'supervisor-management');
  } else if (tool === 'publishing') {
    content = '<div class="miu-events-dashboard-page v2-publishing-content"><span id="miuEventsCount" hidden></span>' + element(source('dashboards/miu-events-dashboard.html'), 'section', 'miuEventsPanel').replace(' hidden', '') + '</div>';
    assets.push('event-reports', 'miu-events-dashboard'); scripts.push('cloudinary-upload', 'miu-events-dashboard');
  } else if (tool === 'secure-attendance') {
    content = '<div class="reverse-attendance-page" data-reverse-attendance="scanner">' + main('pages/attendance-scanner.html') + '</div>';
    assets.push('reverse-attendance'); scripts.push('reverse-attendance');
  } else if (tool === 'miu-attendance') {
    content = reactTool('pages/miu-attendance');
    assets.push('event-reports');
  } else if (['reports', 'attendance', 'open-attendance'].includes(tool)) {
    content = '<div class="event-reports v2-report-content">' + main('pages/report-downloads.html') + '</div>'; assets.push('event-reports');
    scripts.push('pages/report-downloads');
  }
  html = html.replace('data-tool=""', `data-tool="${tool}"`)
    .replace('<!-- TOOL_CONTENT -->', content)
    .replace('<!-- TOOL_STYLES -->', assets.map(name => `<link rel="stylesheet" href="/assets/css/pages/${name}.css${name === 'miu-events-dashboard' ? '?v=20261119hub4' : name === 'workflow' ? '?v=20261019blockedBadge1' : ''}">`).join('\n'))
    .replace('<!-- TOOL_SCRIPTS -->', modules.map(src => `<script type="module" src="${src}"></script>
`).join('') + scripts.map(name => `<script src="/assets/js/${name}.js?v=${name === 'workflow-ui' ? '20261203textCase1' : ['pages/admin-excel-import', 'reverse-attendance', 'import-templates', 'supervisor-management', 'pages/miu-attendance'].includes(name) ? '20261203advisor1' : name === 'pages/admin-member-import' ? '20261201owner2' : name === 'student-attendance' ? '20261123csp1' : name === 'miu-events-dashboard' ? '20261123attn1' : ['custom-role-admin', 'staff-management'].includes(name) ? '20261018customRoles1' : '20261017clubimport2'}" defer></script>`).join('\n'));
  if (tool) html = html.replace('id="overviewPage"', 'id="overviewPage" hidden').replace('id="toolPage" hidden', 'id="toolPage"');
  return html;
}
function registerAdminDashboardPages(app, { root, requireAdmin, Club }) {
  app.get('/admin/login', (req, res) => {
    res.set('Cache-Control', 'no-store');
    sendPage(res, '/pages/admin-login.html');
  });
  // Bookmarks lead to the one dashboard; retired templates are never served.
  app.get(['/admin/club-accounts', '/admin/club-credentials', '/admin/dashboard-v2/club-accounts'], (req, res) => {
    res.set('Cache-Control', 'no-store').redirect(303, '/admin');
  });
  app.get('/admin/dashboard-v2/:tool?', (req, res) => {
    const tool = req.params.tool || '';
    if (tool && !toolIds.includes(tool)) return res.sendStatus(404);
    const search = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    res.set('Cache-Control', 'no-store').redirect(308, '/admin' + (tool ? '/' + tool : '') + search);
  });
  app.get('/admin/global', (req, res) => res.set('Cache-Control', 'no-store').redirect(308, '/admin'));
  if (Club) app.get('/api/admin/dashboard-content-clubs', requireAdmin, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try { res.json(await Club.find({ archivedAt: null }).select('id name image events posts sponsors booths -_id').lean()); }
    catch { res.status(503).json({ message: 'Published club content is temporarily unavailable.' }); }
  });
  if (Club) app.get('/api/admin/dashboard-clubs/:id', requireAdmin, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ message: 'Choose a valid club.' });
    try {
      const club = await Club.findOne({ id }).select('id name committee category tagline status imageFit pinned seats members applicants description requirements applicationIntro applicationFields').lean();
      if (!club) return res.status(404).json({ message: 'Club not found.' });
      res.json(club);
    } catch { res.status(503).json({ message: 'Club details are temporarily unavailable.' }); }
  });
  for (const tool of ['', ...toolIds]) app.get(`/admin${tool ? '/' + tool : ''}`, requireAdmin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.type('html').send(renderDashboardPage(root, tool));
  });
}
module.exports = { toolIds, element, renderDashboardPage, registerAdminDashboardPages };
