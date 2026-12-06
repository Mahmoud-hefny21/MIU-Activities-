// The page at /dashboards/dean-dashboard.html, served by Express (services/react-pages.js) from this file.
import { AttendanceApprovals } from '../../components/attendance-approvals.jsx';
import { CommitteeAttendance } from '../../components/committee-attendance.jsx';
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
      <title>{"Dean Dashboard · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/speaker-requests.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/dean-dashboard.css?v=20261202cards1" />
      <script src="/assets/js/student-feedback.js?v=20261119checkin1" defer></script>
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
        <h1 className="visually-hidden">Dean dashboard</h1>
        {' '}
        <aside className="committee-sidebar" data-unread-scope="dean" aria-label="Dean dashboard navigation">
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
          {' '}
          <a className="committee-sidebar-link" href="/pages/report-downloads.html?type=reports">
            Download all event reports
          </a>
          {' '}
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
          <button id="studentFeedbackNav" className="committee-sidebar-link" type="button" data-dashboard-panel="studentFeedbackPanel" data-unread-section="studentFeedback">
            Student feedback
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="studentFeedback" hidden></span>
          </button>
          {' '}
          <h3>REQUESTS</h3>
          <button id="openEntryPermitStatusBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" data-status-mode="entry_permits" data-entry-permit-overview="" type="button">
            Entry permits
          </button>
          <button id="openStatusOverviewBtn" className="committee-sidebar-link" data-dashboard-panel="statusOverviewDialog" type="button">
            All requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="allRequests" hidden></span>
          </button>
          {' '}
          <h3>SPEAKERS</h3>
          <button className="committee-sidebar-link" type="button" data-dashboard-panel="deanSpeakerInviteSection">
            Create speaker link
          </button>
          <button className="committee-sidebar-link" type="button" data-dashboard-panel="speakerReviewPanel">
            External speaker requests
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
            <span className="committee-label">DEAN DASHBOARD</span>
            <h2>Overview</h2>
            <p>Final request decisions and attendance reviews.</p>
            {' '}
            <div className="committee-overview-stats overview-grid-4">
              <button className="overview-stat-card" type="button" data-dashboard-panel="pendingRequestsSection">
                <span>Requests awaiting decision</span>
                <strong data-overview-count="requests">—</strong>
                <small>Open final review queue</small>
              </button>
              <button className="overview-stat-card" type="button" data-entry-permit-overview="">
                <span>Entry permits</span>
                <strong data-entry-permit-count="">—</strong>
                <small>View permit status (Dean is view-only)</small>
              </button>
              <button className="overview-stat-card" type="button" id="overviewAttendanceBtn">
                <span>Event attendance</span>
                <strong data-overview-count="eventAttendance">—</strong>
                <small>View check-in records</small>
              </button>
              <button className="overview-stat-card" type="button" id="overviewReviewsBtn">
                <span>Attendance reviews</span>
                <strong data-overview-count="attendanceApprovals">—</strong>
                <small>Review SSO approvals</small>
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
          {' '}
          <section id="deanSpeakerInviteSection" className="committee-inline-panel speaker-dashboard-panel" hidden aria-labelledby="deanSpeakerInviteTitle">
            <div id="deanSpeakerInvitePanel" className="speaker-panel">
              <span className="committee-label">SPEAKER INVITATIONS</span>
              <h2 id="deanSpeakerInviteTitle">Create a speaker form link</h2>
              {' '}
              <p className="speaker-help">
                Choose MIU or the hosting club, then share its permanent link or QR code with the speaker.
              </p>
              {' '}
              <div className="speaker-form-actions speaker-invite-setup-actions">
                <label className="speaker-invite-club-select">
                  Hosting organization
                  <select id="deanSpeakerInviteClub" required><option value="">Choose a club</option></select>
                </label>
                {' '}
                <button id="deanGenerateSpeakerInvite" className="primary-btn" type="button">
                  Generate link and QR
                </button>
              </div>
              {' '}
              <p id="deanSpeakerInviteMessage" className="speaker-message" role="status" aria-live="polite"></p>
              {' '}
              <div id="deanSpeakerInviteResult" className="speaker-invite-result" hidden>
                <label>
                  Permanent speaker form link
                  <input id="deanSpeakerInviteUrl" type="url" readOnly />
                </label>
                {' '}
                <div className="speaker-form-actions">
                  <button id="deanCopySpeakerInvite" className="secondary-btn" type="button">Copy link</button>
                  <button id="deanDownloadSpeakerInviteQr" className="secondary-btn" type="button">Download QR</button>
                  <button id="deanRotateSpeakerInvite" className="secondary-btn" type="button">
                    Revoke and create a new link
                  </button>
                </div>
                {' '}
                <div id="deanSpeakerInviteQr" className="speaker-invite-qr" aria-label="QR code for speaker form link"></div>
              </div>
            </div>
          </section>
          {' '}
          <section id="speakerReviewPanel" className="committee-inline-panel speaker-dashboard-panel" hidden aria-labelledby="speakerReviewTitle">
            <div className="speaker-panel">
              <span className="committee-label">FINAL REVIEW</span>
              <h2 id="speakerReviewTitle">External speaker requests</h2>
              {' '}
              <p id="speakerReviewMessage" className="speaker-message" role="status" aria-live="polite">
                Checking reviewer access…
              </p>
              {' '}
              <div id="speakerReviewTools" className="speaker-review-tools" hidden>
                <label>
                  Search requests
                  <input id="speakerReviewSearch" type="search" autoComplete="off" placeholder="Name, email, topic, or company" />
                </label>
                {' '}
                <label>
                  Filter by status
                  <select id="speakerReviewFilter">
                    <option value="all">All statuses</option>
                    <option value="pending_club">Pending club</option>
                    <option value="pending_dean">Pending Dean</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="changes_requested">Changes requested</option>
                  </select>
                </label>
                {' '}
                <button id="speakerReviewExport" className="secondary-btn" type="button" disabled>Export Excel</button>
              </div>
              {' '}
              <div id="speakerReviewList" className="speaker-request-list" aria-live="polite"></div>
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
            <button id="reopenRequestBtn" className="reopen-review" type="button" hidden>Restart Review</button>
            <button id="returnToPrBtn" className="return-review" type="button" hidden>Send back to PR</button>
            <button id="returnToEnglishBtn" className="return-review" type="button" hidden>
              Send back to English
            </button>
            <button id="returnToSecurityBtn" className="return-review" type="button" hidden>
              Send back to Security Office
            </button>
            <button id="deleteRequestBtn" className="delete-request" type="button" hidden>Delete</button>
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
      <dialog id="reviewHistoryDialog" className="review-history-dialog" aria-labelledby="reviewHistoryTitle">
        <div className="review-history-inner">
          <div className="request-dialog-head review-history-head">
            <div>
              <div className="committee-label">FULL REVIEW AUDIT</div>
              <h2 id="reviewHistoryTitle">Review All Edits</h2>
            </div>
            <button type="button" id="closeReviewHistoryXBtn" className="request-dialog-close" aria-label="Close review history" data-close-dialog="reviewHistoryDialog">
              ×
            </button>
          </div>
          {' '}
          <div id="reviewHistoryList" className="review-history-list" aria-live="polite"></div>
          {' '}
          <section id="historyReturnPanel" className="history-return-panel" hidden>
            <h3 id="historyReturnTitle">Return event to committee</h3>
            {' '}
            <p id="historyReturnHelp">
              Add a comment explaining why the event is being returned. The club will be notified.
            </p>
            {' '}
            <textarea id="historyReturnComment" maxLength="2000" placeholder="Explain what needs to be reviewed" />
            {' '}
            <div className="dialog-actions">
              <button type="button" id="cancelHistoryReturnBtn">Cancel</button>
              <button type="button" id="submitHistoryReturnBtn" className="return-review">Send back</button>
            </div>
          </section>
        </div>
      </dialog>
      {' '}
      <dialog id="attendanceReviewDialog" className="attendance-review-dialog" aria-labelledby="attendanceReviewTitle">
        <section className="attendance-review-panel">
          <header>
            <div>
              <span className="committee-label">ATTENDANCE WORKFLOW</span>
              <h2 id="attendanceReviewTitle">Pending attendance reviews</h2>
              <p>Review SSO-approved attendance records for final approval.</p>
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
      <script src="/assets/js/speaker-review.js?v=20261202save1" defer></script>
      <script src="/assets/js/committee-sidebar.js?v=20261013lighter1" defer></script>
      <script src="/assets/js/layout.js?v=20261206spa1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261202perf2" defer></script>
    </>
  );
}

// Request review and attendance panels are React (client/components); the sidebar, overview and dialog
// frames stay server-rendered for committee-sidebar.js and the page's other scripts.
export function App() {
  return <><CommitteeReview /><AttendanceApprovals /><CommitteeAttendance /></>;
}
