// Source of public/dashboards/custom-role.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "custom-role-page staff-dashboard" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Staff dashboard · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/pr-dashboard.css" />
      <link rel="stylesheet" href="/assets/css/pages/workflow.css?v=20261202media1" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/workflow-ui.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/custom-role-dashboard.js?v=20261018customRoles1" defer></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="stylesheet" href="/assets/css/pages/club-dashboard-ref.css?v=20261202staffhero3" />
      <link rel="stylesheet" href="/assets/css/sidebar-clean.css?v=20261202undo1" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      <main className="app-container committee-dashboard-layout">
        <h1 className="visually-hidden">Staff dashboard</h1>
        {' '}
        <aside className="committee-sidebar" aria-label="Staff dashboard navigation">
          <h2>DASHBOARD</h2>
          <button className="committee-sidebar-link is-active" type="button" data-role-panel="overview" aria-current="page">
            Overview
          </button>
          <div id="customRoleNavigation"></div>
          <a className="committee-sidebar-link" href="/">View website</a>
        </aside>
        {' '}
        <section className="committee-card">
          <div className="committee-top miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <span className="committee-label admin-eyebrow">STAFF DASHBOARD</span>
              <h1 id="customRoleTitle" className="miu-ref-hero-title">Your dashboard</h1>
              <p id="customRoleDescription" className="miu-ref-hero-sub"></p>
            </div>
            <button id="customRoleRefresh" type="button" className="secondary-btn">Refresh</button>
          </div>
          <p id="customRoleFeedback" role="status">Loading your assigned tools…</p>
          {' '}
          <section id="customOverviewPanel">
            <h2>Overview</h2>
            <p id="customRoleScope" className="workflow-note"></p>
            <div id="customRoleStats" className="committee-overview-stats overview-grid-4"></div>
          </section>
          {' '}
          <section id="customRequestsPanel" hidden></section>
          <section id="customNotificationsPanel" hidden></section>
        </section>
      </main>
      <div id="site-footer"></div>
    </>
  );
}
