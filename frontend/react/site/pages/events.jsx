// Source of public/pages/events.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Events - MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/public-listings.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/student-feedback.js?v=20261119checkin1" defer></script>
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/content-pagination.css?v=20261202undo1" />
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
        <main className="app-container catalog-page miu-hub-page">
          <section className="events-page miu-events-listing miu-events-ref">
            <div className="miu-ref-hero">
              <div className="miu-ref-hero-copy">
                <span className="admin-eyebrow">MIU Hub · Events</span>
                {' '}
                <h1 className="miu-ref-hero-title">Events</h1>
                {' '}
                <p className="miu-ref-hero-sub">{"Discover & reserve upcoming events across all MIU clubs."}</p>
              </div>
            </div>
            {' '}
            <div className="miu-ref-toolbar">
              <nav className="miu-ref-pills" aria-label="Event pages">
                <a className="miu-ref-pill" href="/pages/events.html" aria-current="page">All Events</a>
                {' '}
                <a className="miu-ref-pill" href="/?myForms=1&section=my-attendance">My Events</a>
                {' '}
                <a className="miu-ref-pill" href="/pages/miu-hub.html">MIU Hub</a>
                {' '}
                <a className="miu-ref-pill" href="/#calendar">
                  {' '}
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="16" rx="2"></rect>
                    <path d="M8 3v4M16 3v4M3 10h18"></path>
                  </svg>
                  {' '}
                  Calendar
                  {' '}
                </a>
              </nav>
              {' '}
              <div className="miu-ref-search-group">
                <label className="miu-search">
                  {' '}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="10.5" cy="10.5" r="6.5"></circle>
                    <path d="m16 16 4.5 4.5"></path>
                  </svg>
                  {' '}
                  <input id="miuEventSearch" type="search" aria-label="Search events" placeholder="Search events…" maxLength="200" />
                  {' '}
                </label>
              </div>
            </div>
            {' '}
            <header className="miu-ref-section-head miu-all-events-head" id="allEventsHead">
              <h2>All Events</h2>
              {' '}
              <label className="miu-events-sort">
                <span aria-hidden="true">Sort by:</span>
                {' '}
                <select id="eventsSort" aria-label="Sort events">
                  <option value="upcoming">Upcoming</option>
                  {' '}
                  <option value="latest">Latest date</option>
                  {' '}
                  <option value="title">Name (A–Z)</option>
                </select>
                {' '}
              </label>
            </header>
            {' '}
            <p id="eventSavedFeedback" role="status" hidden></p>
            {' '}
            <div id="eventsList" className="miu-hub-list" aria-live="polite"></div>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      {' '}
      <div className="event-modal hidden" id="eventModal" role="dialog" aria-modal="true" aria-labelledby="eventModalTitle">
        <article className="event-modal-panel">
          <button id="eventModalClose" className="calendar-close-btn event-modal-close" type="button" aria-label="Close event">
            ×
          </button>
          {' '}
          <img id="eventModalImage" className="event-modal-image" alt="" />
          {' '}
          <div className="event-modal-copy">
            <span id="eventModalClub" className="event-modal-club"></span>
            {' '}
            <h2 id="eventModalTitle"></h2>
            {' '}
            <p id="eventModalMeta" className="event-modal-meta"></p>
            {' '}
            <p id="eventModalDescription" className="event-modal-description"></p>
            {' '}
            <form id="eventModalForm">
              <div className="field-group">
                <label htmlFor="eventModalName">Your Name</label>
                {' '}
                <input id="eventModalName" placeholder="Full name" required />
              </div>
              {' '}
              <div className="field-group">
                <label htmlFor="eventModalEmail">University Email</label>
                {' '}
                <input id="eventModalEmail" type="email" placeholder="example@miuegypt.edu.eg" required />
              </div>
              {' '}
              <button className="primary-btn" type="submit">Register for event</button>
            </form>
            {' '}
            <p id="eventModalFeedback" className="admin-feedback" aria-live="polite"></p>
          </div>
        </article>
      </div>
      <script src="/assets/js/event-modal.js?v=20261202registration" defer></script>
      <script src="/assets/js/public-data-cache.js?v=20261014persistent1" defer></script>
      <script src="/assets/js/content-pagination.js?v=20261130nomyclubs1" defer></script>
      <script src="/assets/js/saved-content.js?v=20261202toast2" defer></script>
      <script src="/assets/js/pages/events.js?v=20261202hubcards1" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
