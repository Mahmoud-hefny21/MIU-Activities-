// Source of public/pages/miu-hub.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <script src="/assets/js/public-live-data.js?v=20261201dedupe1"></script>
      <title>{"MIU Hub - MIU Activities"}</title>
      <meta name="description" content="Official MIU and faculty events and announcements in one place." />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/event-modal.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/events.css?v=20261202pill1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/student-feedback.js?v=20261119checkin1" defer></script>
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1" defer></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="stylesheet" href="/assets/css/pages/miu-hub.css?v=20261202fixedcard2" />
      <link rel="stylesheet" href="/assets/css/pages/portal-details.css?v=20261202undo1" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div className="page-shell">
        <div id="site-header"></div>
        {' '}
        <main className="app-container miu-hub-page">
          <section className="miu-ref-hero" aria-labelledby="miuHubTitle">
            <div className="miu-ref-hero-copy">
              <span className="admin-eyebrow">MIU Hub · Official updates</span>
              {' '}
              <h1 id="miuHubTitle" className="miu-ref-hero-title">
                MIU
                {' '}
                <em>Hub</em>
              </h1>
              {' '}
              <p className="miu-ref-hero-sub">
                Official events and announcements from MIU and its faculties, in one place.
              </p>
            </div>
          </section>
          {' '}
          <section id="miuHubUpdates" aria-labelledby="miuHubUpdatesTitle">
            <div className="miu-ref-toolbar">
              <div className="miu-ref-pills miu-hub-filters" role="group" aria-label="Filter MIU Hub">
                <button className="miu-ref-pill" type="button" data-hub-filter="" aria-pressed="true">All</button>
                {' '}
                <button className="miu-ref-pill" type="button" data-hub-filter="event" aria-pressed="false">
                  Events
                </button>
                {' '}
                <button className="miu-ref-pill" type="button" data-hub-filter="announcement" aria-pressed="false">
                  Announcements
                </button>
              </div>
              {' '}
              <div className="miu-ref-search-group">
                <label className="miu-search">
                  {' '}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="10.5" cy="10.5" r="6.5"></circle>
                    <path d="m16 16 4.5 4.5"></path>
                  </svg>
                  {' '}
                  <input id="miuHubSearch" type="search" aria-label="Search official updates" placeholder="Search in MIU Hub…" maxLength="200" autoComplete="off" />
                  {' '}
                </label>
                {' '}
                <button id="miuHubSearchClear" className="miu-search-clear" type="button" aria-label="Clear search" hidden>
                  ×
                </button>
              </div>
            </div>
            {' '}
            <header className="miu-ref-section-head"><h2 id="miuHubUpdatesTitle">Latest from MIU</h2></header>
            {' '}
            <p id="miuHubStatus" className="miu-hub-status" role="status">Loading official updates…</p>
            {' '}
            <div id="miuHubList" className="miu-hub-list" aria-live="polite"></div>
            {' '}
            <div className="miu-hub-more">
              <button id="miuHubMore" className="secondary-btn" type="button" hidden>Show more</button>
            </div>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/public-data-cache.js?v=20261014persistent1" defer></script>
      <script src="/assets/js/event-popup-loader.js?v=20261202registration" defer></script>
      <script src="/assets/js/saved-content.js?v=20261202toast2" defer></script>
      <script src="/assets/js/pages/miu-hub.js?v=20261203media6" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
