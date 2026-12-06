// Source of public/offline.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en", "data-theme": "light" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#f8fafc" />
      <title>{"You're offline | MIU Activities"}</title>
      <script src="/assets/js/offline-theme.js?v=20261202logo4"></script>
      <link rel="stylesheet" href="/assets/css/offline.css?v=20261202undo1" />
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
      <main>
        <div className="offline-logo">
          <img src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" alt="Misr International University" />
        </div>
        {' '}
        <h1>{"You're offline"}</h1>
        {' '}
        <p>
          This page needs an internet connection. Reconnect and try again. Forms and other changes cannot be saved while offline.
        </p>
        {' '}
        <button type="button" data-action="reload">Try again</button>
      </main>
    </>
  );
}
