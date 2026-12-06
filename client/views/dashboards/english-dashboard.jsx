// The page at /dashboards/english-dashboard.html, served by Express (services/react-pages.js) from this file.
import { Slot } from '../../lib/slot.js';
import { CommitteeReview } from '../../components/committee-review.jsx';
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "staff-dashboard" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <title>{"English Dashboard · MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/english-dashboard.css?v=20261202cards1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="stylesheet" href="/assets/css/pages/club-dashboard-ref.css?v=20261202staffhero3" />
      <link rel="stylesheet" href="/assets/css/sidebar-clean.css?v=20261202undo1" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container committee-dashboard-layout">
        <h1 className="visually-hidden">English department dashboard</h1>
        {' '}
        <aside className="committee-sidebar" data-unread-scope="english" aria-label="English Department dashboard navigation">
          <h2>DASHBOARD</h2>
          <a className="committee-sidebar-link is-active" href="#committeeOverviewPanel" data-dashboard-panel="committeeOverviewPanel">
            Overview
          </a>
          <a className="committee-sidebar-link" href="#pendingRequestsSection" data-dashboard-panel="pendingRequestsSection">
            Pending requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="requests" hidden></span>
          </a>
          {' '}
          <h3>REVIEWS</h3>
          <button id="openStatusOverviewBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" type="button">
            All requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="allRequests" hidden></span>
          </button>
          <button id="openRestartOverviewBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" type="button">
            Restart review
          </button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/post-event-reports.html">Post-event reports</a>
        </aside>
        {' '}
        <section id="committee-overview" className="committee-card">
          <div className="committee-top miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <div className="committee-label admin-eyebrow">APPROVALS COMMITTEE</div>
              {' '}
              <h2 id="committeeTitle" className="miu-ref-hero-title">Committee dashboard</h2>
            </div>
            {' '}
            <div className="top-actions">
              <a className="secondary-btn" href="/?explore=clubs">Home</a>
              {' '}
              <a className="secondary-btn" href="/">Back</a>
            </div>
          </div>
          {' '}
          <p id="sessionMessage"></p>
          {' '}
          <section id="committeeOverviewPanel" className="committee-overview-panel">
            <span className="committee-label">ENGLISH DEPARTMENT</span>
            <h2>Overview</h2>
            <p>Requests ready for English Department review.</p>
            <div className="committee-overview-stats overview-grid-2">
              <button className="overview-stat-card" type="button" data-dashboard-panel="pendingRequestsSection">
                <span>Requests to review</span>
                <strong data-overview-count="requests">—</strong>
                <small>Open English review queue</small>
              </button>
              <button className="overview-stat-card" type="button" id="overviewRestartsBtn">
                <span>Restart review</span>
                <strong data-overview-count="allRequests">—</strong>
                <small>Requests returned for review</small>
              </button>
            </div>
          </section>
          {' '}
          <section id="pendingRequestsSection" className="committee-requests-section" hidden>
            <h2>Pending requests</h2>
            <p id="hintText"></p>
            <div id="requestsList"></div>
          </section>
        </section>
      </main>
      {' '}
      <dialog id="requestDialog" className="request-dialog" aria-labelledby="detailTitle">
        <div className="request-dialog-inner">
          <div className="request-dialog-close-rail">
            <button type="button" id="detailsCancelBtn" className="request-dialog-close" aria-label="Close request details">
              ×
            </button>
          </div>
          {' '}
          <div className="request-details-hero">
            <div id="requestDetailImageWrap" className="request-detail-image-wrap" hidden>
              <img id="requestDetailImage" className="request-detail-image" alt="Club request image" />
            </div>
            {' '}
            <div className="request-dialog-head request-details-head">
              <div>
                <div className="committee-label">REQUEST DETAILS</div>
                <h2 id="detailTitle"></h2>
              </div>
            </div>
          </div>
          {' '}
          <div id="requestDetails" className="detail-grid"></div>
          {' '}
          <div className="dialog-actions">
            <button id="dialogApproveBtn" className="approve" data-dialog-action="approve">Accept</button>
            <button id="dialogRejectBtn" className="reject" data-dialog-action="reject">Reject</button>
            <button id="requestChangesBtn" className="changes" data-dialog-action="request_edit" hidden>
              Request Edit
            </button>
            <button id="reopenRequestBtn" className="reopen-review" type="button" hidden>Restart Review</button>
          </div>
        </div>
      </dialog>
      {' '}
      <dialog id="attachmentPreviewDialog" className="attachment-preview-dialog" aria-label="Attachment preview">
        <div className="attachment-preview-panel">
          <button type="button" className="attachment-preview-close" aria-label="Close attachment preview" data-close-dialog="">
            ×
          </button>
          <img id="attachmentPreviewImage" alt="Request attachment" />
        </div>
      </dialog>
      {' '}
      <dialog id="statusOverviewDialog" className="status-overview-dialog" aria-labelledby="statusOverviewTitle">
        <div className="status-overview-inner">
          <div className="request-dialog-head">
            <div>
              <div className="committee-label">REQUEST TRACKING</div>
              <h2 id="statusOverviewTitle">All Requests</h2>
            </div>
            <button type="button" id="closeStatusOverviewBtn" className="request-dialog-close" aria-label="Close request status">
              ×
            </button>
          </div>
          {' '}
          <div id="statusOverviewList" className="status-overview-list" aria-live="polite"></div>
        </div>
      </dialog>
      <div data-react-root hidden></div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/committee-sidebar.js?v=20261013lighter1"></script>
      <script src="/assets/js/layout.js?v=20261206react1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261207attention1" defer></script>
      <Slot name="BUNDLE:staff-overview-card" />
    </>
  );
}

// Request review and attendance panels are React (client/components); the sidebar, overview and dialog
// frames stay server-rendered for committee-sidebar.js and the page's other scripts.
export function App() {
  return <><CommitteeReview /></>;
}
