// Source of public/pages/attendance-qr.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"My attendance QR · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/reverse-attendance.css?v=20261202undo1" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/attendance-qr-style.js?v=20261120qr2" defer></script>
      <script src="/assets/js/reverse-attendance.js?v=20261203advisor1" defer></script>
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
      <main className="container reverse-attendance-page" data-reverse-attendance="student">
        <a className="miu-intro-link" href="/?myForms=1">← My dashboard</a>
        {' '}
        <h1>My Attendance</h1>
        {' '}
        <nav className="miu-listing-nav" aria-label="Attendance pages">
          <a className="miu-intro-link" href="/pages/attendance-qr.html" aria-current="page">QR Check-in</a>
          {' '}
          <a className="miu-intro-link" href="/?myForms=1&section=my-attendance">Attendance History</a>
        </nav>
        {' '}
        <p>Show this QR code to the person taking attendance. It refreshes every 15 seconds.</p>
        {' '}
        <label>
          Registered event
          <select data-ra-event=""><option value="">Loading registered events…</option></select>
        </label>
        {' '}
        <p data-ra-status="" role="status" aria-live="polite"></p>
        {' '}
        <p data-ra-clock=""></p>
        {' '}
        <div data-ra-qr="" className="reverse-qr" role="img" aria-label="Personal attendance QR"></div>
        {' '}
        <button type="button" className="secondary-btn" data-ra-refresh="">Refresh status</button>
      </main>
      {' '}
      <div id="site-footer"></div>
    </>
  );
}
