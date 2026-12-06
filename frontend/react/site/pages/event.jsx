// Source of public/pages/event.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "dedicated-event-body" };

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
      <title>{"Event - MIU Activities"}</title>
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
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/student-feedback.js?v=20261119checkin1" defer></script>
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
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
        <main className="app-container dedicated-event-page">
          <a id="eventBackLink" className="secondary-btn event-back-link" href="/pages/events.html">
            {' '}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6"></path>
            </svg>
            {' '}
            <span>Back to events</span>
            {' '}
          </a>
          {' '}
          <p id="eventPageStatus" className="event-page-status" role="status">Loading event…</p>
          {' '}
          <article id="eventPageContent" className="event-page-content" hidden>
            <button id="eventPageImageTrigger" className="event-page-image-trigger" type="button" aria-label="Enlarge event image" aria-haspopup="dialog" hidden>
              {' '}
              <img id="eventPageImage" className="event-page-image" alt="" />
              {' '}
            </button>
            {' '}
            <div className="event-page-copy">
              <div className="portal-event-heading">
                <time id="eventPageDateTile" className="portal-date" hidden>
                  <span></span>
                  <strong></strong>
                  <span></span>
                </time>
                {' '}
                <div>
                  <h1 id="eventPageTitle"></h1>
                  <span id="eventPageClub" className="event-detail-club"></span>
                </div>
              </div>
              {' '}
              <p id="eventPageMeta" className="event-detail-meta"></p>
              {' '}
              <p id="eventPageAttendance" className="event-attendance-status" hidden></p>
              {' '}
              <section className="portal-event-about" aria-labelledby="eventPageAboutTitle">
                <h2 id="eventPageAboutTitle">About the Event</h2>
                {' '}
                <p id="eventPageDescription" className="event-page-description"></p>
              </section>
              {' '}
              <form id="regForm">
                <div className="field-group">
                  <label htmlFor="regName">Your Name</label>
                  {' '}
                  <input id="regName" name="name" placeholder="Full name" autoComplete="name" required />
                </div>
                {' '}
                <div className="field-group">
                  <label htmlFor="regEmail">University Email</label>
                  {' '}
                  <input id="regEmail" name="email" type="email" placeholder="example@miuegypt.edu.eg" autoComplete="email" required />
                </div>
                {' '}
                <button className="primary-btn" type="submit">Register for event</button>
              </form>
              {' '}
              <p id="regFeedback" className="admin-feedback" aria-live="polite"></p>
            </div>
          </article>
          {' '}
          <section id="eventCompletion" className="event-completion" hidden aria-labelledby="eventCompletionTitle"></section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/pages/event-detail.js?v=20261202registration" defer></script>
      <script src="/assets/js/pages/event-completion.js?v=20261202save1" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
