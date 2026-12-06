// Source of public/pages/club-content.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <title>{"Club Content Studio · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/club-content.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container">
        <h1 className="visually-hidden">Content Studio</h1>
        {' '}
        <section className="committee-card">
          <div className="committee-top">
            <div>
              <div className="committee-label">CLUB CONTENT</div>
              {' '}
              <h2 id="studioTitle">Content Studio</h2>
            </div>
            {' '}
            <div className="top-actions"><a className="secondary-btn" href="/" data-history-back="">Back</a></div>
          </div>
          {' '}
          <p id="sessionMessage"></p>
          {' '}
          <div className="content-layout" id="contentLayout" hidden>
            <div className="panel">
              <h2>Create content</h2>
              {' '}
              <p className="meta u-gap-below">
                Each module assigns its own content type automatically — no need to choose a type.
              </p>
              {' '}
              <div className="module-cards">
                <a className="module-card" href="/pages/event-form.html">
                  {' '}
                  <svg className="module-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="17" rx="2"></rect>
                    <path d="M8 2v4M16 2v4M3 10h18"></path>
                  </svg>
                  <strong>Upcoming Event</strong>
                  {' '}
                  <span>Submit a club event for review. Goes to the Events page and upcoming sections.</span>
                  {' '}
                </a>
                {' '}
                <a className="module-card" href="/pages/feed-form.html">
                  {' '}
                  <svg className="module-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                    <rect x="7" y="7" width="5" height="5" rx="1"></rect>
                    <path d="M15 8h2M15 11h2M7 16h10"></path>
                  </svg>
                  <strong>Latest Feed</strong>
                  {' '}
                  <span>Share a club update on your club feed. Appears in the club view and home feed.</span>
                  {' '}
                </a>
                {' '}
                <a className="module-card" href="/pages/sponsor-form.html">
                  {' '}
                  <svg className="module-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"></polygon>
                  </svg>
                  <strong>Upcoming Sponsor</strong>
                  {' '}
                  <span>Request sponsorship for your club. Appears in the upcoming section once approved.</span>
                  {' '}
                </a>
                {' '}
                <a className="module-card" href="/pages/booth-form.html">
                  {' '}
                  <svg className="module-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10h18l-2-6H5l-2 6Z"></path>
                    <path d="M4 10v10h16V10M9 20v-6h6v6"></path>
                  </svg>
                  <strong>Booth Opening Soon</strong>
                  {' '}
                  <span>Reserve a booth for your club. Appears in the upcoming section once approved.</span>
                  {' '}
                </a>
              </div>
              {' '}
              <div className="module-nav" aria-label="Content modules">
                <a href="/pages/event-form.html">Events</a>
                {' '}
                <a href="/pages/feed-form.html">Feed</a>
                {' '}
                <a href="/pages/sponsor-form.html">Sponsors</a>
                {' '}
                <a href="/pages/booth-form.html">Booths</a>
              </div>
            </div>
            {' '}
            <div className="panel year-plan-panel" id="yearPlanPanel" hidden>
              <h2>Year plan calendar</h2>
              {' '}
              <p className="meta">
                Download the template, fill it in as an Excel sheet with one event per row (
                <strong>Event Name</strong>
                ,
                {' '}
                <strong>Date</strong>
                ,
                {' '}
                <strong>Description</strong>
                ), then upload it here.
              </p>
              {' '}
              <div className="year-plan-actions">
                <a className="secondary-btn" href="/api/club/year-plan/template" download="">Download template</a>
                {' '}
                <label className="primary-btn year-plan-upload">
                  {' '}
                  <input id="yearPlanFile" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden />
                  {' '}
                  Upload Excel plan
                  {' '}
                </label>
                {' '}
                <button id="yearPlanClear" className="secondary-btn" type="button" hidden>Remove from calendar</button>
              </div>
              {' '}
              <p id="yearPlanStatus" className="admin-feedback" role="status" aria-live="polite"></p>
              {' '}
              <ul id="yearPlanSkipped" className="year-plan-skipped" hidden></ul>
            </div>
            {' '}
            <div className="panel">
              <h2>Your content</h2>
              {' '}
              <div className="content-list" id="contentList"></div>
            </div>
          </div>
        </section>
      </main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/content-studio.js?v=20261203advisor1"></script>
      <script src="/assets/js/pages/club-content.js?v=20261122csp1"></script>
      <script src="/assets/js/content-studio-summary.js?v=20261119summary3" defer></script>
      <script src="/assets/js/year-plan-studio.js?v=20261203advisor1" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
