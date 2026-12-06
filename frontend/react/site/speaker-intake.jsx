// Source of public/speaker-intake.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{"Speaker proposal · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/speaker-requests.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      {/* Same 5-button bottom bar as the rest of the site on phones and tablets. */}
      <link rel="stylesheet" href="/assets/css/mobile-sidebars.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <script src="/assets/js/bottom-bar.js?v=20261201menu7" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <header className="topbar-nav speaker-public-header">
        <div className="topbar-container speaker-public-header-inner">
          <div className="speaker-public-brand" aria-label="Misr International University Clubs">
            <img className="brand-logo" src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png" alt="Misr International University logo" />
            {' '}
            <span className="speaker-public-brand-copy">University Speaker Request</span>
          </div>
          {' '}
          <div className="nav-right" aria-label="Display settings"></div>
        </div>
      </header>
      {' '}
      <main className="app-container speaker-page speaker-intake-page">
        <section className="committee-card speaker-shell">
          <header className="committee-top">
            <div>
              <span className="committee-label">MIU ACTIVITIES · SPEAKER INVITATION</span>
              <h1>University Speaker Request Form</h1>
              <p id="speakerInviteClubName" className="speaker-request-meta"></p>
              <p>
                We would love to invite you to speak at our university event! Please fill out this short form to help us coordinate with you.
              </p>
            </div>
          </header>
          {' '}
          <p id="speakerInvitePageMessage" className="speaker-message" role="status" aria-live="polite">
            Loading this speaker form…
          </p>
          {' '}
          <section id="speakerInviteFormPanel" className="speaker-panel" hidden>
            <form id="publicSpeakerForm">
              <p className="speaker-form-guidance">Please complete all fields unless they are marked optional.</p>
              {' '}
              <label>
                Full Name
                <input name="fullName" minLength="2" maxLength="160" autoComplete="name" required />
              </label>
              {' '}
              <label>
                {"Job Title & Company"}
                <input name="jobTitleCompany" minLength="2" maxLength="300" autoComplete="organization-title" required />
              </label>
              {' '}
              <label>
                Email Address
                <input name="email" type="email" maxLength="254" autoComplete="email" required />
              </label>
              {' '}
              <label>
                <span className="speaker-label-text">
                  LinkedIn Profile
                  {' '}
                  <span className="speaker-optional">(optional)</span>
                </span>
                <input name="linkedinProfile" type="url" maxLength="500" autoComplete="url" placeholder="https://www.linkedin.com/in/..." />
              </label>
              {' '}
              <label>
                Proposed Talk Topic
                <input name="proposedTopic" minLength="3" maxLength="300" required />
              </label>
              {' '}
              <label>
                <span className="speaker-label-text">
                  Short Bio
                  {' '}
                  <span className="speaker-optional">(optional)</span>
                </span>
                <textarea name="shortBio" maxLength="2000" rows="3" />
              </label>
              {' '}
              <label>
                Preferred Session Format
                <select name="sessionFormat" required>
                  <option value="">Choose a format</option>
                  <option>On-campus</option>
                  <option>Online</option>
                  <option>Either</option>
                </select>
              </label>
              {' '}
              <label>
                Availability
                <input name="availability" minLength="3" maxLength="500" required placeholder="Dates, days, or time ranges that work for you" />
              </label>
              {' '}
              <label className="speaker-field-wide">
                <span className="speaker-label-text">
                  Special Requirements
                  {' '}
                  <span className="speaker-optional">(optional)</span>
                </span>
                <textarea name="specialRequirements" maxLength="1500" rows="3" placeholder="Accessibility, equipment, or other requirements" />
              </label>
              {' '}
              <label className="speaker-field-wide speaker-attachment-field">
                <span className="speaker-label-text">
                  CV or other material to share
                  {' '}
                  <span className="speaker-optional">(optional; PDF, DOC, DOCX, PPT, or PPTX up to 5 MB)</span>
                </span>
                <input id="publicSpeakerCv" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" />
              </label>
              {' '}
              <p id="publicSpeakerFormMessage" className="speaker-message" role="status" aria-live="polite"></p>
              {' '}
              <button id="publicSpeakerSubmit" className="primary-btn" type="submit">Send proposal</button>
            </form>
          </section>
        </section>
      </main>
      {' '}
      <footer className="speaker-public-footer">
        <div className="speaker-public-footer-inner">
          <div className="speaker-public-footer-brand">
            <span className="speaker-public-footer-logo">
              <img src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png" alt="" />
            </span>
            {' '}
            <span className="speaker-public-footer-brand-copy"><strong>Misr International University</strong></span>
          </div>
          {' '}
          <div className="speaker-public-footer-bottom">
            <p className="speaker-public-copyright">© 2026 Misr International University. All rights reserved.</p>
            {' '}
            <p className="speaker-public-credit">
              {"Designed & developed by"}
              {' '}
              <a href="https://www.linkedin.com/in/mahmoud-hefny-1264763b0" target="_blank" rel="noopener noreferrer">
                Mahmoud Hefny
              </a>
              {' '}
              <span aria-hidden="true">{"&"}</span>
              {' '}
              <a href="https://www.linkedin.com/in/rozan-tarek/" target="_blank" rel="noopener noreferrer">
                Rozan Tarek
              </a>
            </p>
          </div>
        </div>
      </footer>
      <script src="/assets/js/speaker-intake.js?v=2"></script>
      <script defer src="/assets/js/theme.js?v=20261202logo4"></script>
      <script defer src="/assets/js/page-back.js?v=20261119back3"></script>
    </>
  );
}
