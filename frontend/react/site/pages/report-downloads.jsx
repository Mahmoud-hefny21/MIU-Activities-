// Source of public/pages/report-downloads.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Download reports · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/install-welcome.js?v=20261014promptqueue1" defer></script>
      <script src="/assets/js/pages/report-downloads.js?v=20261122empty1" defer></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container event-reports">
        <section className="committee-card">
          <h1 id="downloadTitle">Event reports</h1>
          {' '}
          <p id="downloadIntro">Choose a calendar year or a custom period. Both date boundaries are included.</p>
          {' '}
          <form id="downloadForm" className="report-filters">
            <label>
              Club
              <select id="downloadClub" required disabled></select>
            </label>
            {' '}
            <label id="downloadEventLabel">
              Event
              <select id="downloadEvent" disabled><option value="">Select a published event</option></select>
            </label>
            {' '}
            <label>
              Period
              <select id="downloadPeriod">
                <option value="range">From date to date</option>
                <option value="year">Full calendar year</option>
              </select>
            </label>
            {' '}
            <label id="downloadYearLabel" hidden>
              Year
              <input id="downloadYear" type="number" min="1900" max="9998" step="1" disabled />
            </label>
            {' '}
            <label id="downloadStartLabel">
              From
              <input id="downloadStart" type="date" required />
            </label>
            {' '}
            <label id="downloadEndLabel">
              To
              <input id="downloadEnd" type="date" required />
            </label>
            {' '}
            <button id="downloadButton" className="primary-btn" type="submit" disabled>Download Excel</button>
          </form>
          {' '}
          <p id="downloadFeedback" role="status" aria-live="polite">Loading download permissions…</p>
          {' '}
          <p id="downloadHelp"></p>
          {' '}
          <div id="downloadEvents"></div>
        </section>
      </main>
      <div id="site-footer"></div>
    </>
  );
}
