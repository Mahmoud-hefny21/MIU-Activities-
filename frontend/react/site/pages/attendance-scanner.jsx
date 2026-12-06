// Source of public/pages/attendance-scanner.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>{"Attendance Scanner · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/reverse-attendance.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/attendance-qr-style.js?v=20261120qr2" defer></script>
      <script src="/assets/js/reverse-attendance.js?v=20261203advisor1" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="container reverse-attendance-page" data-reverse-attendance="scanner">
        <header className="ra-scanner-heading">
          <div>
            <h1>Attendance Scanner</h1>
            {' '}
            <p>Check students in for your assigned events.</p>
          </div>
          {' '}
          <button type="button" className="secondary-btn" data-ra-refresh="">Refresh events</button>
        </header>
        {' '}
        <section className="ra-scanner-event" aria-label="Assigned event">
          <label htmlFor="scannerEvent">Assigned event</label>
          {' '}
          <select id="scannerEvent" data-ra-event="" disabled>
            <option value="">Loading assigned events…</option>
          </select>
          {' '}
          <p data-ra-details="" hidden></p>
        </section>
        {' '}
        <section className="ra-scanner-capture" aria-label="Scan attendance">
          <div className="ra-scanner-viewport">
            <video data-ra-video="" playsInline muted aria-label="Attendance scanner camera" hidden></video>
            {' '}
            <div className="ra-scanner-idle">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M7 12h10"></path>
              </svg>
              {' '}
              <p>Center the student’s QR code in the camera.</p>
            </div>
          </div>
          {' '}
          <p data-ra-status="" role="status" aria-live="polite">Loading assigned events…</p>
          {' '}
          <div className="reverse-attendance-actions">
            <button type="button" className="primary-btn" data-ra-camera="" disabled>Open scanner</button>
            {' '}
            <button type="button" className="secondary-btn" data-ra-close="" hidden>Close camera</button>
          </div>
          {' '}
          <details>
            <summary>Upload a QR image or paste a scanned code</summary>
            {' '}
            <label>
              Attendance code image
              <input data-ra-file="" type="file" accept="image/*" />
            </label>
            {' '}
            <form data-ra-manual="">
              <label>
                Scanned attendance code
                <textarea name="token" required maxLength="2500" autoComplete="off" spellCheck="false" />
              </label>
              {' '}
              <button className="secondary-btn" type="submit">Validate scanned code</button>
            </form>
          </details>
        </section>
        {' '}
        <section data-ra-result="" className="reverse-attendance-result" role="status" aria-live="polite" hidden></section>
        {' '}
        <form data-ra-verify="" hidden>
          <p>Compare the student’s name and university ID with their university card.</p>
          {' '}
          <label className="reverse-checkbox">
            <input name="verified" type="checkbox" required />
            {' '}
            I verified this student’s university card
          </label>
          {' '}
          <label>
            Verification note
            <textarea name="note" required minLength="5" maxLength="500" />
          </label>
          {' '}
          <button className="primary-btn" type="submit">Confirm verified attendance</button>
        </form>
        {' '}
        <button className="secondary-btn" type="button" data-ra-next="" hidden>Scan next student</button>
        {' '}
        <form data-ra-settings="" hidden>
          <h2>{"Capacity & attendance schedule"}</h2>
          {' '}
          <p>Lowering capacity preserves existing registrations.</p>
          {' '}
          <label>
            Maximum registrations (blank = unlimited)
            <input name="capacity" type="number" min="0" max="100000" step="1" />
          </label>
          {' '}
          <label>
            Event timezone
            <input name="timeZone" defaultValue="Africa/Cairo" required maxLength="80" />
          </label>
          {' '}
          <label>
            Attendance end time (blank = end of event day)
            <input name="endTime" type="time" />
          </label>
          {' '}
          <label className="reverse-checkbox">
            <input name="cancellationEnabled" type="checkbox" />
            {' '}
            Allow students to cancel registration before the event starts
          </label>
          {' '}
          <button className="primary-btn" type="submit">{"Save capacity & schedule"}</button>
          {' '}
          <p data-ra-settings-feedback="" role="status"></p>
        </form>
      </main>
      {' '}
      <div id="site-footer"></div>
    </>
  );
}
