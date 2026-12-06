// Source of public/pages/event-form.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Event Studio · MIU Activities"}</title>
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
        <h1 className="visually-hidden">Event Studio</h1>
        {' '}
        <section className="committee-card">
          <div className="committee-top">
            <div>
              <div className="committee-label">EVENT MODULE</div>
              {' '}
              <h2 id="studioTitle">Event Studio</h2>
            </div>
            {' '}
            <div className="top-actions"><a className="secondary-btn" href="/" data-history-back="">Back</a></div>
          </div>
          {' '}
          <nav className="module-nav" aria-label="Content modules">
            <a href="/pages/event-form.html" className="is-active">Events</a>
            {' '}
            <a href="/pages/feed-form.html">Feed</a>
            {' '}
            <a href="/pages/sponsor-form.html">Sponsors</a>
            {' '}
            <a href="/pages/booth-form.html">Booths</a>
            {' '}
            <a href="/pages/club-content.html">All content</a>
          </nav>
          {' '}
          <p id="sessionMessage"></p>
          {' '}
          <div className="content-layout" id="contentLayout" hidden>
            <div className="panel">
              <h2 id="formTitle">New event</h2>
              {' '}
              <form id="contentForm">
                <label>Title</label>
                {' '}
                <input id="titleInput" required />
                {' '}
                <label htmlFor="dateInput">Event date</label>
                {' '}
                <input id="dateInput" type="date" aria-describedby="dateHint" />
                {' '}
                <small id="dateHint" className="meta">
                  Optional. The saved format is YYYY-MM-DD, for example 2026-10-20.
                </small>
                {' '}
                <label htmlFor="timeInput">Time</label>
                {' '}
                <input id="timeInput" type="time" />
                {' '}
                <label>Location</label>
                {' '}
                <input id="locationInput" />
                {' '}
                <label htmlFor="registrationEnabledInput">Does this event have registration?</label>
                {' '}
                <select id="registrationEnabledInput" defaultValue="false">
                  <option value="false">No, registration is not needed</option>
                  {' '}
                  <option value="true">Yes, let students register</option>
                </select>
                {' '}
                <small className="meta">
                  When enabled, students will see the registration form on the public event page.
                </small>
                {' '}
                <label htmlFor="eventAudienceInput">Who can attend this event?</label>
                {' '}
                <select id="eventAudienceInput" defaultValue="">
                  <option value="" disabled>Choose the event audience</option>
                  {' '}
                  <option value="all_students">All university students (club members and non-members)</option>
                  {' '}
                  <option value="members">Members of this club only</option>
                </select>
                {' '}
                <small className="meta">
                  This controls who can register and whose university account can check in using the event QR code.
                </small>
                {' '}
                <div id="attendanceEnabledField">
                  <label htmlFor="attendanceEnabledInput">Will attendance be recorded?</label>
                  {' '}
                  <select id="attendanceEnabledInput" defaultValue="false">
                    <option value="false">No, attendance will not be recorded</option>
                    {' '}
                    <option value="true">Yes, attendance will be recorded</option>
                  </select>
                  {' '}
                  <small className="meta">
                    With registration, only registered students can check in. Without registration, any student in the audience can check in.
                  </small>
                </div>
                {' '}
                <label>Budget</label>
                {' '}
                <input id="budgetInput" type="text" placeholder="Optional" />
                {' '}
                <label>Description</label>
                {' '}
                <textarea id="descInput" />
                {' '}
                <label>Image (required for review)</label>
                {' '}
                <input id="imageInput" type="file" accept="image/*" />
                {' '}
                <small className="meta">
                  Events published on the website need an image. Drafts can be saved without one.
                </small>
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
              <h2>Your events</h2>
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
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1"></script>
      <script src="/assets/js/pages/event-form.js?v=20261123attn1"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
