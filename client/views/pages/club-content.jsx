// The page at /pages/club-content.html, served by Express (services/react-pages.js) from this file.
import { ContentStudio } from '../../components/content-studio.jsx';
import { YearPlanPanel } from '../../components/year-plan.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261207confirm1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <title>{"Club Content Studio · MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/club-content.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261207hidden1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207dt11" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207origin1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>. The studio hub lists every content type.
const MODULE_CARDS = [
  ['event-form', 'Upcoming Event', 'Submit a club event for review. Goes to the Events page and upcoming sections.', <><rect x="3" y="4" width="18" height="17" rx="2"></rect><path d="M8 2v4M16 2v4M3 10h18"></path></>],
  ['feed-form', 'Latest Feed', 'Share a club update on your club feed. Appears in the club view and home feed.', <><rect x="3" y="3" width="18" height="18" rx="2"></rect><rect x="7" y="7" width="5" height="5" rx="1"></rect><path d="M15 8h2M15 11h2M7 16h10"></path></>],
  ['sponsor-form', 'Upcoming Sponsor', 'Request sponsorship for your club. Appears in the upcoming section once approved.', <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"></polygon>],
  ['booth-form', 'Booth Opening Soon', 'Reserve a booth for your club. Appears in the upcoming section once approved.', <><path d="M3 10h18l-2-6H5l-2 6Z"></path><path d="M4 10v10h16V10M9 20v-6h6v6"></path></>]
];
const LINKS = [['event-form', 'Events'], ['feed-form', 'Feed'], ['sponsor-form', 'Sponsors'], ['booth-form', 'Booths']];

export function App() {
  return (
    <ContentStudio pageTitle="Content Studio" label="CLUB CONTENT" listTitle="Your content" summary panels={role => <>
      <div className={'panel' + (role === 'head' ? ' hidden' : '')}>
        <h2>Create content</h2>
        {' '}
        <p className="meta u-gap-below">
          Each module assigns its own content type automatically — no need to choose a type.
        </p>
        {' '}
        <div className="module-cards">
          {MODULE_CARDS.map(([file, title, text, icon]) => (
            <a key={file} className="module-card" href={`/pages/${file}.html`}>
              <svg className="module-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
              {' '}
              <strong>{title}</strong>
              {' '}
              <span>{text}</span>
            </a>
          ))}
        </div>
        {' '}
        <div className={'module-nav' + (role === 'head' ? ' hidden' : '')} aria-label="Content modules">
          {LINKS.map(([file, text]) => <a key={file} href={`/pages/${file}.html`}>{text}</a>)}
        </div>
      </div>
      {' '}
      <YearPlanPanel enabled={role === 'president'} />
    </>} />
  );
}
