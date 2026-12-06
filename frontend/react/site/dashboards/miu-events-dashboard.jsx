// Source of public/dashboards/miu-events-dashboard.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "miu-events-dashboard-page staff-dashboard" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#101827" />
      <title>{"MIU Events Dashboard · MIU Activities"}</title>
      <link rel="manifest" href="/manifest.webmanifest" />
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/miu-events-dashboard.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/story-share-card.css?v=20261202sharemenu" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/public-live-data.js?v=20261201dedupe1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/install-welcome.js?v=20261014promptqueue1" defer></script>
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1" defer></script>
      <script src="/assets/js/pwa-register.js?v=20261130update1" defer></script>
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
        <aside className="committee-sidebar" data-unread-scope="miu_events" aria-label="MIU Events dashboard navigation">
          <h2>MIU EVENTS</h2>
          {' '}
          <a className="committee-sidebar-link is-active" href="#miuEventsOverview" data-dashboard-panel="miuEventsOverview">
            Overview
          </a>
          {' '}
          <h3>EVENT MANAGEMENT</h3>
          {' '}
          <a className="committee-sidebar-link" href="#miuEventsPanel" data-dashboard-panel="miuEventsPanel">
            {"MIU events & posts"}
          </a>
          {' '}
          <a className="committee-sidebar-link" href="#miuEventRegistrationsPanel" data-dashboard-panel="miuEventRegistrationsPanel">
            Registrations
          </a>
          {' '}
          <h3>DOWNLOADS</h3>
          {' '}
          <a className="committee-sidebar-link" href="/pages/miu-attendance.html">Take MIU event attendance</a>
        </aside>
        {' '}
        <section id="committee-overview" className="committee-card miu-events-dashboard-content">
          <header className="committee-top miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <span className="committee-label admin-eyebrow">MIU EVENTS OPERATIONS</span>
              <h1 className="miu-ref-hero-title">MIU Events Dashboard</h1>
              <p className="miu-ref-hero-sub">
                Publish university updates, manage MIU events, open event attendance and download MIU event reports.
              </p>
            </div>
            <div className="top-actions"><a className="secondary-btn" href="/">Home</a></div>
          </header>
          {' '}
          <section id="miuEventsOverview" className="committee-overview-panel">
            <h2>Overview</h2>
            <p>Publish MIU events and announcements. They appear in MIU Hub and on Home.</p>
            {' '}
            <div className="committee-overview-stats overview-grid-4">
              <button className="overview-stat-card" type="button" data-dashboard-panel="miuEventsPanel">
                <span>Published updates</span>
                <strong id="miuEventsCount">—</strong>
                <small>All events and announcements</small>
              </button>
              <button className="overview-stat-card" type="button" data-dashboard-panel="miuEventsPanel">
                <span>Upcoming events</span>
                <strong id="miuUpcomingCount">—</strong>
                <small>Shown on Home and Calendar</small>
              </button>
              <button className="overview-stat-card" type="button" data-dashboard-panel="miuEventsPanel">
                <span>Announcements</span>
                <strong id="miuAnnouncementCount">—</strong>
                <small>Listed in MIU Hub</small>
              </button>
              <button className="overview-stat-card" type="button" data-dashboard-panel="miuEventsPanel">
                <span>Faculty posts</span>
                <strong id="miuFacultyCount">—</strong>
                <small>Published as a faculty</small>
              </button>
            </div>
            {' '}
            <p className="miu-events-overview-actions">
              <a className="secondary-btn" href="/pages/miu-hub.html">Open MIU Hub</a>
            </p>
          </section>
          {' '}
          <section id="miuEventsPanel" className="committee-overview-panel" hidden>
            <header className="miu-events-section-heading">
              <div>
                <span className="committee-label">MIU POSTS</span>
                <h2>Manage MIU events and posts</h2>
                <p>
                  Published updates appear in MIU Hub. Upcoming events also appear on Home and in the Calendar.
                </p>
              </div>
            </header>
            {' '}
            <p id="miuReadOnlyNotice" className="miu-read-only-notice" hidden>
              You can view official MIU content here. Only MIU Events accounts can publish, edit or remove it.
            </p>
            {' '}
            <div className="miu-events-management-grid">
              <form id="universityPostForm" className="university-publisher-form">
                <h3 id="universityPostFormTitle">New university update</h3>
                {' '}
                <div className="form-row miu-publish-row">
                  <label htmlFor="universityPostType">
                    Post type
                    <select id="universityPostType" name="type">
                      <option value="event">Event</option>
                      <option value="announcement">Announcement</option>
                    </select>
                  </label>
                  {' '}
                  <label htmlFor="universityPublishedAs">
                    Published as
                    <select id="universityPublishedAs" name="publishedAs">
                      <option value="miu">MIU — Misr International University</option>
                    </select>
                    <small id="universityPublishedAsHint">Students see this name and logo on the post.</small>
                  </label>
                </div>
                {' '}
                <label htmlFor="universityPostTitle">
                  Title
                  <input id="universityPostTitle" name="title" required maxLength="140" placeholder="e.g. University welcome event" />
                </label>
                {' '}
                <label htmlFor="universityPostDescription">
                  Details
                  <textarea id="universityPostDescription" name="description" required maxLength="2000" placeholder="Write the information students need to know" />
                </label>
                {' '}
                <label>
                  Student response
                  <select id="universityInteraction">
                    <option value="none">No response</option>
                    <option value="poll">Poll — choose one option</option>
                    <option value="evaluation">Evaluation — rate from 1 to 5</option>
                  </select>
                </label>
                {' '}
                <label id="universityQuestionField" hidden>
                  Poll or evaluation question
                  <input id="universityQuestion" maxLength="300" />
                </label>
                {' '}
                <label id="universityOptionsField" hidden>
                  Poll options (one per line, 2–20 options)
                  <textarea id="universityOptions" />
                </label>
                {' '}
                <p className="publisher-help">
                  Students can update their response. Results are visible only to admin and PR.
                </p>
                {' '}
                <div className="form-row" id="universityEventFields">
                  <label htmlFor="universityPostDate">
                    Event date (optional)
                    <input id="universityPostDate" name="date" type="date" />
                  </label>
                  {' '}
                  <label htmlFor="universityPostTime">
                    Time (optional)
                    <input id="universityPostTime" name="time" type="time" />
                  </label>
                  {' '}
                  <label htmlFor="universityPostLocation">
                    Location
                    <input id="universityPostLocation" name="location" maxLength="160" placeholder="Building or venue" />
                  </label>
                  {' '}
                  <label htmlFor="universityPostRegistration">
                    Event registration
                    <select id="universityPostRegistration" name="registrationEnabled">
                      <option value="false">No registration</option>
                      <option value="true">Allow students to register</option>
                    </select>
                  </label>
                  {' '}
                  <label id="universityAudienceField" htmlFor="universityPostAudience">
                    Who can register and check in?
                    <select id="universityPostAudience" name="attendanceAudience" defaultValue="">
                      <option value="" disabled>Choose the event audience</option>
                      <option value="all_students">All university students, including non-members</option>
                      <option value="members">Current members of any MIU club</option>
                    </select>
                    <small>Member-only MIU events accept students with active membership in at least one club.</small>
                  </label>
                  {' '}
                  <label id="universityAttendanceField" htmlFor="universityPostAttendance" hidden>
                    Attendance tracking
                    <select id="universityPostAttendance" name="attendanceEnabled">
                      <option value="false">Attendance will not be recorded</option>
                      <option value="true">Attendance will be recorded</option>
                    </select>
                  </label>
                </div>
                {' '}
                <fieldset className="university-image-choice">
                  <legend>Image shown with the post</legend>
                  <label>
                    <input type="radio" name="imageChoice" defaultValue="logo" defaultChecked />
                    {' '}
                    MIU logo
                  </label>
                  <label>
                    <input type="radio" name="imageChoice" defaultValue="custom" />
                    {' '}
                    Upload my image
                  </label>
                </fieldset>
                {' '}
                <label id="universityImageField" htmlFor="universityPostImage" hidden>
                  Upload image
                  <input id="universityPostImage" type="file" accept="image/png,image/jpeg,image/webp" />
                </label>
                {' '}
                <button id="publishUniversityPostBtn" className="primary-btn" type="submit">Publish to website</button>
                {' '}
                <p id="universityPostMessage" className="message" role="status" aria-live="polite"></p>
              </form>
              {' '}
              <aside className="university-publisher-preview">
                <img id="universityPostPreview" alt="Post image preview" hidden />
                <div className="miu-publisher-chip">
                  <img id="universityPublisherLogo" src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png" alt="" />
                  <strong id="universityPublisherName">Misr International University</strong>
                </div>
                <p>
                  Published updates appear in MIU Hub. Upcoming events also appear on Home and in the Calendar.
                </p>
              </aside>
            </div>
            {' '}
            <section className="miu-post-records">
              <h3>Published MIU updates</h3>
              <p id="universityPostListMessage" className="message" role="status" aria-live="polite">
                Loading updates
              </p>
              <div id="universityPostRecords" data-collapse-after="4" className="records"></div>
            </section>
            {' '}
            <section className="story-share-panel miu-story-panel" data-story-share="miu" hidden></section>
          </section>
          {' '}
          <section id="miuEventRegistrationsPanel" className="committee-overview-panel" hidden>
            <header className="miu-events-section-heading">
              <div>
                <span className="committee-label">MIU EVENT REGISTRATIONS</span>
                <h2>Registrations</h2>
                <p>View students registered for each MIU event.</p>
              </div>
              <div className="miu-events-section-actions">
                <button id="refreshMiuRegistrationsBtn" className="secondary-btn" type="button">
                  Refresh registrations
                </button>
              </div>
            </header>
            {' '}
            <p id="miuRegistrationsMessage" className="message" role="status" aria-live="polite">
              Loading registrations
            </p>
            {' '}
            <div id="miuRegistrationsList" className="records"></div>
          </section>
        </section>
      </main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/committee-sidebar.js?v=20261013lighter1" defer></script>
      <script src="/assets/js/pages/report-downloads.js?v=20261122empty1" defer></script>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/miu-events-dashboard.js?v=20261203norefresh1" defer></script>
      <script src="/assets/js/story-share-card.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/story-layout-editor.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/story-share-panel.js?v=20261202sharemenu" defer></script>
    </>
  );
}
