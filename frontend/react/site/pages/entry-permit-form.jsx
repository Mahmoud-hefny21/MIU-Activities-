// Source of public/pages/entry-permit-form.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Entry Permit · MIU Activities"}</title>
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
        <h1 className="visually-hidden">Entry Permit</h1>
        {' '}
        <section className="committee-card">
          <div className="committee-top">
            <div>
              <div className="committee-label">ENTRY PERMIT</div>
              <h2 id="studioTitle">Entry Permit</h2>
            </div>
            {' '}
            <div className="top-actions"><a className="secondary-btn" href="/" data-history-back="">Back</a></div>
          </div>
          {' '}
          <nav className="module-nav" aria-label="Content modules">
            <a href="/pages/event-form.html">Events</a>
            <a href="/pages/feed-form.html">Feed</a>
            <a href="/pages/sponsor-form.html">Sponsors</a>
            <a href="/pages/booth-form.html">Booths</a>
            <a href="/pages/club-content.html">All content</a>
          </nav>
          {' '}
          <p id="sessionMessage"></p>
          {' '}
          <div className="content-layout" id="contentLayout" hidden>
            <div className="panel">
              <h2 id="formTitle">New Entry Permit</h2>
              {' '}
              <p className="meta">Reviewed by PR, then Security, then PR final approval.</p>
              {' '}
              <form id="contentForm">
                <label htmlFor="titleInput">Request title</label>
                <input id="titleInput" required maxLength="140" />
                {' '}
                <div className="entry-permit-field">
                  <label htmlFor="dateInput">Requested date</label>
                  <div className="entry-permit-picker">
                    <input id="dateInput" type="date" />
                    <button type="button" data-open-picker="dateInput" aria-label="Choose requested date" title="Choose date">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3.5" y="5" width="17" height="15.5" rx="2"></rect>
                        <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01"></path>
                      </svg>
                    </button>
                  </div>
                </div>
                {' '}
                <div className="entry-permit-field">
                  <label htmlFor="timeInput">Entry time</label>
                  <div className="entry-permit-picker">
                    <input id="timeInput" type="time" />
                    <button type="button" data-open-picker="timeInput" aria-label="Choose entry time" title="Choose time">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="8.5"></circle>
                        <path d="M12 7v5l3.5 2"></path>
                      </svg>
                    </button>
                  </div>
                </div>
                {' '}
                <label htmlFor="locationInput">Campus location / destination</label>
                <input id="locationInput" maxLength="120" />
                {' '}
                <section className="entry-permit-items-section" aria-labelledby="permitItemsTitle">
                  <div className="entry-permit-items-heading">
                    <div>
                      <h3 id="permitItemsTitle">People and items to bring in</h3>
                      <p>Add the requested quantity, number or ID, and clear details for every row.</p>
                    </div>
                    <button id="addEntryPermitRowBtn" className="secondary-btn" type="button">Add row</button>
                  </div>
                  {' '}
                  <div className="entry-permit-table-wrap">
                    <table className="entry-permit-table">
                      <thead>
                        <tr>
                          <th scope="col">Quantity</th>
                          <th scope="col">Number / ID</th>
                          <th scope="col">Details</th>
                          <th scope="col">Action</th>
                        </tr>
                      </thead>
                      <tbody id="entryPermitItemsBody"></tbody>
                    </table>
                  </div>
                </section>
                {' '}
                <label htmlFor="imageInput">Supporting image</label>
                <input id="imageInput" type="file" accept="image/*" />
                {' '}
                <div className="content-form-actions">
                  <button className="primary-btn" type="submit" name="action" value="draft">Save as draft</button>
                  <button className="secondary-btn" type="button" id="submitReviewBtn">Submit for review</button>
                  <button className="secondary-btn" type="button" id="resetFormBtn">Clear</button>
                </div>
                {' '}
                <p id="formFeedback" role="status" aria-live="polite"></p>
              </form>
            </div>
            {' '}
            <div className="panel">
              <h2>Your Entry Permits</h2>
              <div className="content-list" id="contentList"></div>
            </div>
          </div>
        </section>
      </main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/content-studio.js?v=20261203advisor1"></script>
      <script src="/assets/js/pages/entry-permit-form.js?v=20261014permitmobilecards1"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
