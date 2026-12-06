// Source of public/pages/booth-form.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Booth Studio · MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/content-form.css?v=20261202undo1" />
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
        <h1 className="visually-hidden">Booth Studio</h1>
        {' '}
        <section className="committee-card">
          <div className="committee-top">
            <div>
              <div className="committee-label">BOOTH MODULE</div>
              {' '}
              <h2 id="studioTitle">Booth Studio</h2>
            </div>
            {' '}
            <div className="top-actions"><a className="secondary-btn" href="/" data-history-back="">Back</a></div>
          </div>
          {' '}
          <nav className="module-nav" aria-label="Content modules">
            <a href="/pages/event-form.html">Events</a>
            {' '}
            <a href="/pages/feed-form.html">Feed</a>
            {' '}
            <a href="/pages/sponsor-form.html">Sponsors</a>
            {' '}
            <a href="/pages/booth-form.html" className="is-active">Booths</a>
            {' '}
            <a href="/pages/club-content.html">All content</a>
          </nav>
          {' '}
          <p id="sessionMessage"></p>
          {' '}
          <div className="content-layout" id="contentLayout" hidden>
            <div className="panel">
              <h2 id="formTitle">New booth request</h2>
              {' '}
              <form id="contentForm">
                <label>Booth Name</label>
                {' '}
                <input id="boothNameInput" required />
                {' '}
                <label>Booth Purpose</label>
                {' '}
                <textarea id="boothPurposeInput" />
                {' '}
                <label>Description</label>
                {' '}
                <textarea id="boothDescInput" />
                {' '}
                <label>Preferred Location</label>
                {' '}
                <input id="boothLocationInput" placeholder="e.g. Main hall, Gate area" />
                {' '}
                <label>Booth Size</label>
                {' '}
                <input id="boothSizeInput" type="text" placeholder="e.g. 3x3 meters" />
                {' '}
                <label>Required Equipment</label>
                {' '}
                <textarea id="boothEquipmentInput" placeholder="List required equipment" />
                {' '}
                <label htmlFor="boothSetupDateInput">Setup Date</label>
                {' '}
                <input id="boothSetupDateInput" type="date" />
                {' '}
                <label htmlFor="boothOpenDateInput">Opening Date</label>
                {' '}
                <input id="boothOpenDateInput" type="date" />
                {' '}
                <label htmlFor="boothCloseDateInput">Closing Date</label>
                {' '}
                <input id="boothCloseDateInput" type="date" />
                {' '}
                <label>Contact Person</label>
                {' '}
                <input id="boothContactInput" />
                {' '}
                <label>Additional Notes</label>
                {' '}
                <textarea id="boothNotesInput" />
                {' '}
                <div className="content-form-actions">
                  <button className="primary-btn" type="submit" name="action" value="draft">Save as draft</button>
                  {' '}
                  <button className="secondary-btn" type="button" id="submitReviewBtn">Submit for review</button>
                  {' '}
                  <button className="secondary-btn" type="button" id="resetFormBtn">Clear</button>
                </div>
                {' '}
                <p id="formFeedback"></p>
              </form>
            </div>
            {' '}
            <div className="panel">
              <h2>Your booths</h2>
              {' '}
              <div className="content-list" id="contentList"></div>
            </div>
          </div>
        </section>
      </main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/content-studio.js?v=20261203advisor1"></script>
      <script src="/assets/js/date-time-picker.js?v=20261010pickers1"></script>
      <script src="/assets/js/pages/booth-form.js?v=1"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
