// The page at /dashboards/sso-dashboard.html, served by Express (services/react-pages.js) from this file.
import { Slot } from '../../lib/slot.js';
import { AttendanceApprovals } from '../../components/attendance-approvals.jsx';
import { CommitteeAttendance } from '../../components/committee-attendance.jsx';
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
      <meta name="robots" content="noindex, nofollow, noarchive" />
      <title>{"Student Support Office · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/sso-dashboard.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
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
      <main className="sso-page committee-dashboard-layout">
        <aside className="committee-sidebar" data-unread-scope="sso" aria-label="SSO dashboard navigation">
          <h2>DASHBOARD</h2>
          <a className="committee-sidebar-link is-active" href="#ssoOverviewPanel" data-dashboard-panel="ssoOverviewPanel">
            Overview
          </a>
          {' '}
          <h3>ATTENDANCE</h3>
          <button id="openAttendanceReviewBtn" className="committee-sidebar-link" data-dashboard-panel="attendanceReviewDialog" type="button">
            Attendance approvals
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="attendanceApprovals" hidden></span>
          </button>
          <button id="openCommitteeAttendanceBtn" className="committee-sidebar-link" data-dashboard-panel="committeeAttendanceDialog" type="button">
            All attendance history
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="eventAttendance" hidden></span>
          </button>
        </aside>
        {' '}
        <div className="sso-content">
          <section id="ssoOverviewPanel" className="sso-hero committee-overview-panel">
            <div>
              <span className="committee-label">STUDENT SUPPORT OFFICE</span>
              <h1>Overview</h1>
              <p>Complete event attendance lists approved by PR and waiting for SSO review.</p>
              <div className="committee-overview-stats overview-grid-1">
                <button className="overview-stat-card" type="button" id="overviewReviewsBtn">
                  <span>Pending SSO reviews</span>
                  <strong data-overview-count="attendanceApprovals">—</strong>
                  <small>Open attendance approval queue</small>
                </button>
              </div>
            </div>
            {' '}
            <div className="top-actions">
              <a className="secondary-btn" href="/?explore=clubs">Home</a>
              <a className="secondary-btn" href="/">Back</a>
            </div>
          </section>
        </div>
      </main>
      {' '}
      <dialog id="attendanceReviewDialog" className="attendance-review-dialog" aria-labelledby="attendanceReviewTitle">
        <section className="attendance-review-panel">
          <header>
            <div>
              <span className="committee-label">PR APPROVED</span>
              <h2 id="attendanceReviewTitle">Pending SSO review</h2>
              <p>
                PR-approved check-in lists are grouped by event. Approve the full list to send it to the Dean.
              </p>
            </div>
            <div className="attendance-review-actions">
              <button className="secondary-btn" type="button" data-refresh-attendance-reviews="">Refresh</button>
              <button className="calendar-close-btn" type="button" data-close-attendance-reviews="" aria-label="Close attendance reviews">
                ×
              </button>
            </div>
          </header>
          <p data-attendance-review-message="" role="status" aria-live="polite"></p>
          <div data-attendance-review-list=""></div>
        </section>
      </dialog>
      {' '}
      <section id="committeeAttendanceDialog" className="committee-attendance-dialog committee-inline-panel" aria-labelledby="committeeAttendanceTitle" hidden>
        <div className="committee-attendance-inner">
          <header className="committee-attendance-header">
            <div>
              <span className="admin-eyebrow">EVENT ATTENDANCE</span>
              <h2 id="committeeAttendanceTitle">Attendance by event</h2>
              <p>Review check-ins grouped by event or booth after the club ends attendance.</p>
            </div>
          </header>
          {' '}
          <div className="committee-attendance-toolbar">
            <label className="committee-attendance-search">
              Search events, clubs, or attendees
              <input id="committeeAttendanceSearch" type="search" placeholder="Search by event, club, name, or email" />
            </label>
            <button id="refreshCommitteeAttendanceBtn" className="secondary-btn" type="button">Refresh</button>
          </div>
          {' '}
          <p id="committeeAttendanceFeedback" className="admin-feedback" role="status" aria-live="polite"></p>
          {' '}
          <div id="committeeAttendanceRecords" className="committee-attendance-records" aria-live="polite"></div>
        </div>
      </section>
      <div data-react-root hidden></div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/committee-sidebar.js?v=20261013lighter1"></script>
      <script src="/assets/js/layout.js?v=20261206react1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261207attention1" defer></script>
      <Slot name="BUNDLE:staff-overview-card" />
    </>
  );
}

// The attendance panels are React (client/components); the sidebar, overview and panel frames stay
// server-rendered for committee-sidebar.js, report-dashboard-panels.js and staff-dashboard-polish.js.
export function App() {
  return <><AttendanceApprovals /><CommitteeAttendance /></>;
}
