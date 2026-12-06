// Source of public/speaker-request.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Speaker requests · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <script src="/assets/js/speaker-request-redirect.js?v=20261122csp1"></script>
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
      <main className="page-shell">
        <p>
          Speaker requests are managed by authorized club representatives in the
          {' '}
          <a href="/club-dashboard#speakerRequestDashboardPanel">Club Dashboard</a>
          .
        </p>
      </main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
    </>
  );
}
