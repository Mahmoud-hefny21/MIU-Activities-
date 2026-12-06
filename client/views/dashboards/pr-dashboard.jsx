// The page at /dashboards/pr-dashboard.html, served by Express (services/react-pages.js) from this file.
import { Slot } from '../../lib/slot.js';
import { AttendanceApprovals } from '../../components/attendance-approvals.jsx';
import { CommitteeAttendance } from '../../components/committee-attendance.jsx';
import { CommitteeReview } from '../../components/committee-review.jsx';
import { MemberDirectory } from '../../components/member-directory.jsx';
import { PrStudentAttendance } from '../../components/student-attendance.jsx';
import { FeedbackReview } from '../../components/student-feedback.jsx';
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
      <title>{"PR Dashboard · MIU Activities"}</title>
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
      <link rel="stylesheet" href="/assets/css/pages/pr-dashboard.css?v=20261202cards1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1" defer></script>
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
        <h1 className="visually-hidden">PR dashboard</h1>
        {' '}
        <aside className="committee-sidebar" data-unread-scope="pr" aria-label="PR dashboard navigation">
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
          <h3>CLUB OPERATIONS</h3>
          <button id="prMemberDirectoryBtn" className="committee-sidebar-link" type="button" data-dashboard-panel="memberDirectoryDialog" data-open-member-directory="pr" hidden>
            Club members
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="clubMembers" hidden></span>
          </button>
          <button id="openCommitteeAttendanceBtn" className="committee-sidebar-link" data-dashboard-panel="committeeAttendanceDialog" type="button">
            Event attendance
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="eventAttendance" hidden></span>
          </button>
          <button id="openAttendanceReviewBtn" className="committee-sidebar-link" data-dashboard-panel="attendanceReviewDialog" type="button">
            Attendance approvals
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="attendanceApprovals" hidden></span>
          </button>
          <button id="studentAttendanceNav" className="committee-sidebar-link" type="button" data-dashboard-panel="studentAttendancePanel">
            Student attendance
          </button>
          <button id="studentFeedbackNav" className="committee-sidebar-link" type="button" data-dashboard-panel="studentFeedbackPanel" data-unread-section="studentFeedback">
            Student feedback
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="studentFeedback" hidden></span>
          </button>
          {' '}
          <h3>REQUESTS</h3>
          <button id="openEntryPermitStatusBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" data-status-mode="entry_permits" data-entry-permit-overview="" type="button">
            Entry permits
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="entryPermits" hidden></span>
          </button>
          <button id="openStatusOverviewBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" type="button">
            All requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="allRequests" hidden></span>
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
            <span className="committee-label">PR DEPARTMENT</span>
            <h2>Overview</h2>
            <p>Your pending club requests and attendance reviews.</p>
            {' '}
            <div className="committee-overview-stats overview-grid-4">
              <button className="overview-stat-card" type="button" data-dashboard-panel="pendingRequestsSection">
                <span>Pending requests</span>
                <strong data-overview-count="requests">—</strong>
                <small>Open review queue</small>
              </button>
              <button className="overview-stat-card" type="button" data-entry-permit-overview="">
                <span>Entry permits</span>
                <strong data-entry-permit-count="">—</strong>
                <small>Track permit reviews</small>
              </button>
              <button className="overview-stat-card" type="button" id="overviewAttendanceBtn">
                <span>Event attendance</span>
                <strong data-overview-count="eventAttendance">—</strong>
                <small>View check-in records</small>
              </button>
              <button className="overview-stat-card" type="button" id="overviewReviewsBtn">
                <span>Attendance reviews</span>
                <strong data-overview-count="attendanceApprovals">—</strong>
                <small>Approve complete events</small>
              </button>
              <button className="overview-stat-card" type="button" data-dashboard-panel="studentAttendancePanel">
                <span>Students who attended</span>
                <strong data-sa-overview="students">—</strong>
                <small>Events per student</small>
              </button>
              <button className="overview-stat-card" type="button" data-dashboard-panel="studentAttendancePanel">
                <span>Events attended</span>
                <strong data-sa-overview="checkIns">—</strong>
                <small>Confirmed check-ins</small>
              </button>
            </div>
          </section>
          {' '}
          <section id="pendingRequestsSection" className="committee-requests-section" hidden>
            <h2>Pending requests</h2>
            <p id="hintText"></p>
            <div id="requestsList"></div>
          </section>
          {' '}
          <section id="studentAttendancePanel" className="committee-inline-panel" hidden aria-labelledby="studentAttendanceTitle">
            <header className="student-feedback-inline-header">
              <div>
                <span className="committee-label">STUDENT ATTENDANCE</span>
                <h2 id="studentAttendanceTitle">Events each student attended</h2>
                <p>Confirmed check-ins only, by MIU account. Download it as Excel.</p>
              </div>
            </header>
            <div id="studentAttendanceHost"></div>
          </section>
          {' '}
          <section id="studentFeedbackPanel" className="committee-inline-panel student-feedback-inline-panel" hidden aria-labelledby="studentFeedbackTitle">
            <header className="student-feedback-inline-header">
              <div>
                <span className="committee-label">STUDENT FEEDBACK</span>
                <h2 id="studentFeedbackTitle">{"Club ratings & MIU results"}</h2>
                <p>Review student ratings, polls, and evaluations.</p>
              </div>
              <button id="refreshStudentFeedbackBtn" className="secondary-btn" type="button">Refresh results</button>
            </header>
            <div id="studentFeedbackResults" className="feedback-results student-feedback-results" aria-live="polite">
              Loading feedback…
            </div>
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
            <button id="reopenRequestBtn" className="reopen-review" type="button" hidden>Restart PR Review</button>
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
              <div className="committee-label">TRACKING</div>
              <h2 id="statusOverviewTitle">All Requests Status</h2>
            </div>
            <button type="button" id="closeStatusOverviewBtn" className="request-dialog-close" aria-label="Close request status">
              ×
            </button>
          </div>
          {' '}
          <div id="statusOverviewList" className="status-overview-list" aria-live="polite"></div>
        </div>
      </dialog>
      {' '}
      <dialog id="memberDirectoryDialog" className="member-directory-dialog" aria-labelledby="memberDirectoryTitle">
        <div className="member-directory-inner">
          <header className="member-directory-header">
            <div>
              <span className="admin-eyebrow">PR DASHBOARD</span>
              {' '}
              <h2 id="memberDirectoryTitle">Club member directory</h2>
              {' '}
              <p id="memberDirectoryDescription">Choose a club to view its named member profiles.</p>
            </div>
            {' '}
            <button className="request-dialog-close" type="button" data-close-member-directory="" aria-label="Close member directory">
              ×
            </button>
          </header>
          {' '}
          <label className="member-directory-filter">
            Choose a club
            {' '}
            <select id="memberDirectoryClubSelect"><option value="">Choose a club</option></select>
            {' '}
          </label>
          {' '}
          <a className="secondary-btn member-directory-download" href="/api/committee/club-members.xlsx" download="" title="One sheet per club, plus a summary and an all-members sheet">
            {"Download all clubs' members (Excel)"}
          </a>
          {' '}
          <div id="memberDirectoryList" className="member-directory-list" aria-live="polite"></div>
        </div>
      </dialog>
      {' '}
      <dialog id="attendanceReviewDialog" className="attendance-review-dialog" aria-labelledby="attendanceReviewTitle">
        <section className="attendance-review-panel">
          <header>
            <div>
              <span className="committee-label">ATTENDANCE WORKFLOW</span>
              <h2 id="attendanceReviewTitle">Attendance processing</h2>
              <p>
                When a president or committee head ends attendance, the complete check-in list appears here for PR review.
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
      <dialog id="committeeAttendanceDialog" className="committee-attendance-dialog" aria-labelledby="committeeAttendanceTitle">
        <div className="committee-attendance-inner">
          <header className="committee-attendance-header">
            <div>
              <span className="admin-eyebrow">EVENT ATTENDANCE</span>
              <h2 id="committeeAttendanceTitle">Attendance by event</h2>
              <p>Review check-ins grouped by event or booth. Approvals open after the activity day ends.</p>
            </div>
          </header>
          {' '}
          <label className="committee-attendance-search">
            Search events, clubs, or attendees
            <input id="committeeAttendanceSearch" type="search" placeholder="Search by event, club, name, or email" />
          </label>
          {' '}
          <p id="committeeAttendanceFeedback" className="admin-feedback" role="status" aria-live="polite"></p>
          {' '}
          <div id="committeeAttendanceRecords" className="committee-attendance-records" aria-live="polite"></div>
        </div>
      </dialog>
      <div data-react-root hidden></div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/committee-sidebar.js?v=20261013lighter1" defer></script>
      <script src="/assets/js/layout.js?v=20261206react1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261207attention1" defer></script>
      <Slot name="BUNDLE:staff-overview-card" />
    </>
  );
}

// Request review and attendance panels are React (client/components); the sidebar, overview and dialog
// frames stay server-rendered for committee-sidebar.js and the page's other scripts.
export function App() {
  return <><CommitteeReview /><AttendanceApprovals /><CommitteeAttendance /><PrStudentAttendance /><MemberDirectory /><FeedbackReview /></>;
}
