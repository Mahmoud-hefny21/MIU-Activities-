// Source of public/pages/applicant-login.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <title>{"Sign in · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="preconnect" href="https://accounts.google.com" crossOrigin="" />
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
      <link rel="stylesheet" href="/assets/css/pages/applicant-login.css?v=20261202undo1" />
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
        <main className="app-container">
          <div className="login-wrap">
            <img className="club-login-miu-logo" src="https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp" width="1940" height="800" alt="MIU logo" />
            {' '}
            <h1 id="loginTitle">Sign In</h1>
            {' '}
            <p className="sub">Sign in with your university Google account using the button below.</p>
            {' '}
            <form id="studentLoginForm">
              <div className="field-group">
                <label htmlFor="uniId">Email</label>
                {' '}
                <input id="uniId" name="email" type="email" placeholder="name@miuegypt.edu.eg" autoComplete="username" autoCapitalize="none" spellCheck="false" required />
              </div>
              {' '}
              <div className="field-group">
                <label htmlFor="uniPassword">Password</label>
                {' '}
                <input id="uniPassword" name="password" type="password" placeholder="••••••••" autoComplete="current-password" required />
              </div>
              {' '}
              <button className="primary-btn" type="submit" id="loginSubmitBtn">Sign In</button>
            </form>
            {' '}
            <p className="login-foot u-end-note"><a href="/pages/forgot-password.html">Forgot password?</a></p>
            {' '}
            <p id="loginFeedback" className="admin-feedback" aria-live="polite"></p>
            {' '}
            <div id="googleLoginArea">
              <div className="login-divider">OR</div>
              {' '}
              <p id="googleLoginHint" className="login-foot" hidden></p>
              {' '}
              <div id="googleLoginButton" className="miu-google-button"></div>
              {' '}
              <button id="googleUnavailableButton" className="google-btn" type="button" hidden>
                {' '}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"></path>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"></path>
                  <path fill="#FBBC05" d="M5.27 14.29C5.02 13.57 4.89 12.8 4.89 12s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"></path>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"></path>
                </svg>
                {' '}
                Sign in with Google
                {' '}
              </button>
              {' '}
              <p id="googleLoginFeedback" className="admin-feedback" aria-live="polite"></p>
            </div>
          </div>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/google-signin-button.js?v=20261201pill2"></script>
      <script src="/assets/js/pages/applicant-login.js?v=20261203staffroute1"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
