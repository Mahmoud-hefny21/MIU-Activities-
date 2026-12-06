// Source of public/404.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#f8fafc" />
      <title>{"Page not found | MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/pages/error-page.css?v=20261119ui1" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <main className="error-card" aria-labelledby="error-title">
        <div className="error-brand">
          <span className="error-logo">
            <img src="https://res.cloudinary.com/dksecydgj/image/upload/f_auto,q_auto/v1796119905/miu-activities/static/pics/logo-svg.png" alt="Misr International University" />
          </span>
          <span><small>CLUBS PORTAL</small></span>
        </div>
        {' '}
        <div className="error-code" aria-label="Error 404">404</div>
        {' '}
        <h1 id="error-title">We couldn’t find that page</h1>
        {' '}
        <p className="error-detail">The address may be incorrect, or the page may have moved.</p>
        {' '}
        <p className="error-help">
          Your account and saved work are safe. Check the link, or return to the portal home page.
        </p>
        {' '}
        <div className="error-actions">
          <a className="home-action" href="/">Go to home</a>
          <button className="back-action" type="button" data-action="history-back">Go back</button>
        </div>
        {' '}
        <p className="error-reference">
          If you followed a link on MIU Activities, contact support and mention error 404.
        </p>
      </main>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
