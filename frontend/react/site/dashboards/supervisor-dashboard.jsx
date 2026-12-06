// Source of public/dashboards/supervisor-dashboard.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "staff-dashboard" };

export function Head() {
  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Faculty Advisor Dashboard · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/supervisor-dashboard.css?v=20261202btn2" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/supervisor-dashboard.js?v=20261203advisorClub1" defer></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/pages/speaker-requests.css?v=20261202undo1" />
      <script src="/assets/js/supervisor-speaker-invitations.js?v=20261017miuinvites1" defer></script>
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
        <aside className="committee-sidebar" data-unread-scope="supervisor" aria-label="Faculty Advisor Dashboard navigation">
          <h2>DASHBOARD</h2>
          {' '}
          <button className="committee-sidebar-link is-active" data-panel="overview" aria-current="page">
            Overview
          </button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/report-downloads.html?type=reports">
            Download all event reports
          </a>
          {' '}
          <h3>CLUB</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="events">Events</button>
          {' '}
          <button className="committee-sidebar-link" data-panel="registrations">Registrations</button>
          {' '}
          <h3>REQUESTS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="requests" data-unread-section="requests">
            Club requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="requests" hidden></span>
          </button>
          {' '}
          <h3>SPEAKERS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="speakerInvite">Create speaker link</button>
          {' '}
          <button className="committee-sidebar-link" data-panel="speakers" data-unread-section="speakerRequests">
            External speaker requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="speakerRequests" hidden></span>
          </button>
          {' '}
          <h3>REPORTS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="reports">Activity reports</button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/report-downloads.html?type=attendance">
            Download attendance
          </a>
          {' '}
          <button className="committee-sidebar-link" data-panel="miuAttendance" data-unread-section="miuAttendance">
            MIU event attendance
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="miuAttendance" hidden></span>
          </button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/post-event-reports.html">Post-event reports</a>
        </aside>
        {' '}
        <section className="committee-card supervisor-main" aria-labelledby="supervisorTitle">
          <div className="committee-top miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <span className="committee-label admin-eyebrow">FACULTY ADVISING</span>
              <h1 id="supervisorTitle" className="miu-ref-hero-title">Faculty Advisor Dashboard</h1>
              <p id="facultyAdvisorProfile" className="miu-ref-hero-sub" hidden></p>
            </div>
            {' '}
            <button className="secondary-btn" id="supervisorRefresh" type="button">Refresh</button>
          </div>
          {' '}
          <p id="supervisorFeedback" role="status" aria-live="polite">Loading assigned clubs…</p>
          {' '}
          <div id="deanSpeakerInvitePanel" className="speaker-panel" hidden>
            <span className="committee-label">SPEAKER INVITATIONS</span>
            <h2 id="deanSpeakerInviteTitle">Create a speaker form link</h2>
            {' '}
            <p className="speaker-help">
              Choose MIU or the hosting club, then share its permanent link or QR code with the speaker.
            </p>
            {' '}
            <div className="speaker-form-actions">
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
          {' '}
          <div id="supervisorContent" aria-busy="true"></div>
        </section>
      </main>
      {' '}
      <dialog id="supervisorRequestDialog" className="request-dialog supervisor-request-dialog" aria-labelledby="supervisorRequestDetailTitle">
        <div className="request-dialog-inner">
          <div className="request-dialog-close-rail">
            <button type="button" className="request-dialog-close" data-close-supervisor-request="" aria-label="Close request details">
              ×
            </button>
          </div>
          {' '}
          <div className="request-details-hero">
            <div className="request-detail-image-wrap">
              <img id="supervisorRequestDetailImage" className="request-detail-image" alt="Club logo" />
            </div>
            {' '}
            <div className="request-dialog-head request-details-head">
              <div>
                <div className="committee-label">REQUEST DETAILS</div>
                <h2 id="supervisorRequestDetailTitle"></h2>
              </div>
            </div>
          </div>
          {' '}
          <div id="supervisorRequestDetails" className="detail-grid supervisor-request-detail-grid"></div>
          {' '}
          <div id="supervisorRequestDialogActions"></div>
        </div>
      </dialog>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/pages/report-downloads.js?v=20261122empty1" defer></script>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/committee-sidebar.js?v=20261018unreadcards1" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261202perf2" defer></script>
    </>
  );
}
