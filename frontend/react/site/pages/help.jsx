// Source of public/pages/help.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <meta name="description" content="Help using the MIU Student Clubs website and ways to get support." />
      <title>{"Help & Contact · MIU Activities"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/help.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div className="page-shell">
        <div id="site-header"></div>
        {' '}
        <main className="app-container help-page">
          <header className="help-hero">
            <p className="help-eyebrow">MIU STUDENT CLUBS</p>
            {' '}
            <h1>How can we help?</h1>
            {' '}
            <p>
              Find your way around club applications, events, and your account. If you need help from a club, use its official university contact channel.
            </p>
            {' '}
            <a className="primary-btn help-hero-button" href="/#clubGrid">
              Explore clubs
              {' '}
              <span aria-hidden="true">→</span>
            </a>
          </header>
          {' '}
          <section className="help-section" aria-labelledby="quick-links-title">
            <div className="help-section-heading">
              <span className="help-kicker">QUICK LINKS</span>
              {' '}
              <h2 id="quick-links-title">Go straight to what you need</h2>
            </div>
            {' '}
            <div className="help-link-grid">
              <a className="help-link-card" href="/#clubGrid">
                <span className="help-link-icon" aria-hidden="true">01</span>
                <span>
                  <strong>Find a club</strong>
                  <small>Browse clubs and application details.</small>
                </span>
                <span className="help-arrow" aria-hidden="true">↗</span>
              </a>
              {' '}
              <a className="help-link-card" href="/pages/applicant-login.html">
                <span className="help-link-icon" aria-hidden="true">02</span>
                <span>
                  <strong>My Forms</strong>
                  <small>Access or update an application.</small>
                </span>
                <span className="help-arrow" aria-hidden="true">↗</span>
              </a>
              {' '}
              <a className="help-link-card" href="/pages/events.html">
                <span className="help-link-icon" aria-hidden="true">03</span>
                <span>
                  <strong>Events</strong>
                  <small>See club events and registration details.</small>
                </span>
                <span className="help-arrow" aria-hidden="true">↗</span>
              </a>
              {' '}
              <a className="help-link-card" href="/pages/forgot-password.html">
                <span className="help-link-icon" aria-hidden="true">04</span>
                <span>
                  <strong>Reset a password</strong>
                  <small>Request a password recovery email.</small>
                </span>
                <span className="help-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
          {' '}
          <div className="help-lower-grid">
            <section className="help-faq help-panel" aria-labelledby="faq-title">
              <div className="help-section-heading">
                <span className="help-kicker">COMMON QUESTIONS</span>
                {' '}
                <h2 id="faq-title">Frequently asked</h2>
              </div>
              {' '}
              <details>
                <summary>{"Where do I find a club's application requirements?"}</summary>
                {' '}
                <p>
                  Open the club from the
                  {' '}
                  <a href="/#clubGrid">clubs page</a>
                  . The club details show its current status, requirements, and application form when applications are available.
                </p>
              </details>
              {' '}
              <details>
                <summary>How do I check or edit an application I already submitted?</summary>
                {' '}
                <p>
                  Go to
                  {' '}
                  <a href="/pages/applicant-login.html">My Forms</a>
                  {' '}
                  and use the access details provided when you applied. Available actions depend on that application.
                </p>
              </details>
              {' '}
              <details>
                <summary>I did not receive a password recovery email. What should I do?</summary>
                {' '}
                <p>
                  {"Check that you entered the email linked to the account and look in your spam folder. Password recovery depends on the site's email service being available. If it still does not arrive, contact your club through its official university channel."}
                </p>
              </details>
              {' '}
              <details>
                <summary>Where can I ask about an event or my attendance?</summary>
                {' '}
                <p>
                  Check the event information on the
                  {' '}
                  <a href="/pages/events.html">events page</a>
                  . For event-specific questions or an attendance correction, contact the organizing club through its official university channel.
                </p>
              </details>
            </section>
            {' '}
            <aside className="help-contact help-panel" aria-labelledby="contact-title">
              <span className="help-contact-mark" aria-hidden="true">?</span>
              {' '}
              <span className="help-kicker">NEED MORE HELP?</span>
              {' '}
              <h2 id="contact-title">Contact the right team</h2>
              {' '}
              <p>
                For questions about a club, application, or event, contact that club through its official university channel. For account access, include the email address on your account, but never send your password.
              </p>
              {' '}
              <div className="help-contact-note">
                <strong>Website support contact</strong>
                <span>
                  A dedicated support email, phone number, and contact form are not configured on this website.
                </span>
              </div>
              {' '}
              <a className="help-policy-link" href="/pages/privacy-policy.html">
                Read the Privacy Policy
                {' '}
                <span aria-hidden="true">→</span>
              </a>
            </aside>
          </div>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
