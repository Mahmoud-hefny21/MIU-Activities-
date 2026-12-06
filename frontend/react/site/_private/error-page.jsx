// Source of private/error-page.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#f8fafc" />
      <title>{"{{TITLE}} · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/pages/error-page.css?v=20261119ui1" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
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
          {' '}
          <span><small>CLUBS PORTAL</small></span>
        </div>
        {' '}
        <div className="error-code" aria-label="Error {{STATUS}}">{"{{STATUS}}"}</div>
        {' '}
        <h1 id="error-title">{"{{TITLE}}"}</h1>
        {' '}
        <p className="error-detail">{"{{DETAIL}}"}</p>
        {' '}
        <p className="error-help">
          Your work and account are safe. You can go back and try again, or return to the portal home page.
        </p>
        {' '}
        <div className="error-actions">
          <a className="home-action" href="/">Go to home</a>
          {' '}
          <button className="back-action" type="button" data-action="history-back">Go back</button>
          {' '}
          {"{{RETRY_BUTTON}}"}
        </div>
        {' '}
        <p className="error-reference">
          {"If this keeps happening, contact MIU support and mention error {{STATUS}}."}
        </p>
      </main>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
