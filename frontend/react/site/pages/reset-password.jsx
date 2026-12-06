// Source of public/pages/reset-password.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <meta name="referrer" content="no-referrer" />
      <title>{"Reset Password · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/password-recovery.css?v=20261202undo1" />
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
          <section className="recovery-wrap" aria-labelledby="resetTitle">
            <span className="admin-eyebrow">ACCOUNT RECOVERY</span>
            {' '}
            <h1 id="resetTitle">Reset Password</h1>
            {' '}
            <p id="resetIntro">Choose a new password for your account.</p>
            {' '}
            <form id="resetPasswordForm" noValidate>
              <div className="field-group">
                <label htmlFor="newPassword">New Password</label>
                {' '}
                <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength="12" maxLength="200" required />
              </div>
              {' '}
              <div className="field-group">
                <label htmlFor="confirmNewPassword">Confirm New Password</label>
                {' '}
                <input id="confirmNewPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength="12" maxLength="200" required />
              </div>
              {' '}
              <div className="recovery-actions">
                <button className="primary-btn" id="resetPasswordBtn" type="submit">Reset Password</button>
              </div>
            </form>
            {' '}
            <p id="resetPasswordFeedback" className="admin-feedback recovery-feedback" aria-live="polite"></p>
            {' '}
            <a className="text-button recovery-back" href="/pages/forgot-password.html">
              Request a new reset link
            </a>
            {' '}
            <a id="resetBackToLogin" className="text-button recovery-back hidden" href="/club-login">
              Sign in with your new password
            </a>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/pages/reset-password.js?v=1"></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
