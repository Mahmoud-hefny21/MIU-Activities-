// Source of public/pages/booths.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Booths - MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/events.css?v=20261202pill1" />
      <link rel="stylesheet" href="/assets/css/pages/public-listings.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/event-modal.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/content-pagination.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/booths.css?v=20261202undo1" />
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
        <main className="app-container catalog-page miu-hub-page miu-booths-page">
          <section className="events-page">
            <div className="miu-ref-hero">
              <div className="miu-ref-hero-copy">
                <span className="admin-eyebrow">MIU Hub · Campus booths</span>
                {' '}
                <h1 className="miu-ref-hero-title is-burgundy">Booths</h1>
                {' '}
                <p className="miu-ref-hero-sub">
                  Reserved campus booths sorted by date. Pick a booth to see its full schedule and details.
                </p>
              </div>
            </div>
            {' '}
            <div className="miu-ref-toolbar">
              <div className="miu-ref-pills" id="boothFilterPills" role="group" aria-label="Filter booths">
                <button className="miu-ref-pill is-active" type="button" data-booth-filter="all" aria-pressed="true">
                  All Booths
                </button>
                {' '}
                <button className="miu-ref-pill" type="button" data-booth-filter="open" aria-pressed="false">
                  Open Now
                </button>
                {' '}
                <button className="miu-ref-pill" type="button" data-booth-filter="upcoming" aria-pressed="false">
                  Upcoming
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
                  <input id="miuBoothSearch" type="search" aria-label="Search booths" placeholder="Search booths…" maxLength="200" />
                  {' '}
                </label>
              </div>
            </div>
            {' '}
            <header className="miu-ref-section-head">
              <h2>Available Booths</h2>
              {' '}
              <a className="miu-ref-section-meta" href="/#calendar">
                Calendar
                {' '}
                <span aria-hidden="true">→</span>
              </a>
            </header>
            {' '}
            <div id="boothsList" className="miu-hub-list"></div>
            {' '}
            <div id="boothDetail" className="event-modal hidden" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
              <article className="event-modal-panel booth-sheet">
                <header className="booth-sheet-head">
                  <span className="booth-sheet-logo"><img id="detailImg" alt="" /></span>
                  {' '}
                  <div className="booth-sheet-heading">
                    <span className="booth-sheet-club" id="detailClub"></span>
                    {' '}
                    <h2 id="detailTitle"></h2>
                    {' '}
                    <span id="detailStatus" className="booth-sheet-status"></span>
                  </div>
                  {' '}
                  <button id="boothBack" className="booth-sheet-close" type="button" aria-label="Close booth details">
                    ×
                  </button>
                </header>
                {' '}
                <div className="booth-sheet-body">
                  <p id="detailMeta" hidden></p>
                  {' '}
                  <dl id="detailFacts" className="booth-sheet-facts"></dl>
                  {' '}
                  <section className="booth-sheet-about" id="detailAbout">
                    <h3>About this booth</h3>
                    {' '}
                    <p id="detailDesc"></p>
                  </section>
                  {' '}
                  <a id="detailClubLink" className="booth-sheet-cta" href="/clubs">
                    View club
                    {' '}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            </div>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/public-data-cache.js?v=20261014persistent1"></script>
      <script src="/assets/js/content-pagination.js?v=20261130nomyclubs1"></script>
      <script src="/assets/js/pages/booths.js?v=20261203logotile5"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
