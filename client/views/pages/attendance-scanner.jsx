// The page at /pages/attendance-scanner.html, served by Express (services/react-pages.js) from this file.
import { Slot } from '../../lib/slot.js';
import { Scanner } from '../../components/reverse-attendance.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>{"Attendance Scanner · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/mobile-sidebars.css?v=20261207bar3" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261207ui1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/pages/reverse-attendance.css?v=20261207ui5" />
      <script src="/assets/js/shared.js?v=20261207confirm1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261207ui1" defer></script>
      <script src="/assets/js/attendance-qr-style.js?v=20261120qr2" defer></script>
      <script defer src="/assets/js/pwa-register.js?v=20261207ui3"></script>
      <Slot name="BUNDLE:bottom-bar" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container container reverse-attendance-page" data-reverse-attendance="scanner" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
    </>
  );
}

// React logic: renders into <main data-react-root> (client/components/reverse-attendance.jsx).
export function App() {
  return <Scanner />;
}
