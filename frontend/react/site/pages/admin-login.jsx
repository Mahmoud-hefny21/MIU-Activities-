// Source of public/pages/admin-login.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="robots" content="noindex,nofollow" />
      <title>{"Admin sign in | MIU Activities"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/google-signin-button.js?v=20261201pill2" defer></script>
      <script src="/assets/js/pages/admin-login.js?v=20261201pill2" defer></script>
      <script src="/assets/js/pwa-register.js" defer></script>
      <link rel="stylesheet" href="/assets/css/pages/applicant-login.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/admin-login.css?v=20261202undo1" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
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
        <main className="app-container">
          <section id="adminLoginView" className="view active">
            <div className="login-wrap admin-signin">
              <img className="club-login-miu-logo" src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp" width="1940" height="800" alt="MIU logo" />
              {' '}
              <h1 id="adminLoginTitle">Admin access</h1>
              {' '}
              <p id="adminLoginMessage" className="sub">Sign in with your admin account to manage the website.</p>
              {' '}
              <form id="adminLoginForm">
                <div className="field-group">
                  <label htmlFor="adminEmailInput">Email</label>
                  {' '}
                  <input id="adminEmailInput" name="email" type="email" autoComplete="username" maxLength="254" placeholder="e.g. name@miuegypt.edu.eg" required />
                </div>
                {' '}
                <div className="field-group">
                  <label htmlFor="adminPasswordInput">Password</label>
                  {' '}
                  <input id="adminPasswordInput" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
                </div>
                {' '}
                <div id="adminConfirmRow" className="field-group hidden">
                  <label htmlFor="adminConfirmInput">Confirm password</label>
                  {' '}
                  <input id="adminConfirmInput" name="confirmPassword" type="password" autoComplete="new-password" />
                </div>
                {' '}
                <button id="adminLoginSubmit" className="primary-btn" type="submit">Unlock dashboard</button>
              </form>
              {' '}
              <p id="adminLoginForgotWrap">
                <a className="text-button" href="/pages/forgot-password.html">Forgot Password?</a>
              </p>
              {' '}
              <div className="admin-google-signin">
                <div className="login-divider" aria-hidden="true"><span>OR</span></div>
                {' '}
                <div id="adminGoogleButton" className="miu-google-button"></div>
                {' '}
                <p id="adminGoogleFeedback" className="admin-feedback" aria-live="polite"></p>
              </div>
              {' '}
              <p id="adminLoginFeedback" className="admin-feedback" aria-live="polite"></p>
              {' '}
              <p className="login-foot">
                Back to homepage?
                {' '}
                <a className="login-foot-link" href="/">Click here</a>
              </p>
            </div>
          </section>
        </main>
      </div>
      <div id="site-footer"></div>
    </>
  );
}
