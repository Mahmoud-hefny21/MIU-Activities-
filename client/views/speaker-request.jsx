// The page at /speaker-request.html, served by Express (services/react-pages.js) from this file.
import { useEffect } from 'react';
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
      <main className="page-shell" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207gesture1" defer></script>
    </>
  );
}

// React logic: speaker requests now live in the Club Dashboard, so this old address forwards there.
const TARGET = '/club-dashboard#speakerRequestDashboardPanel';
export function App() {
  useEffect(() => { window.location.replace(TARGET); }, []);
  return (
    <p>
      Speaker requests are managed by authorized club representatives in the{' '}
      <a href={TARGET}>Club Dashboard</a>.
    </p>
  );
}
