// The page at /500.html, served by Express (services/react-pages.js) from this file.
import { asset, AppIcons } from '../components/page-head.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#f8fafc" />
      <title>{"Something went wrong | MIU Activities"}</title>
      <link rel="stylesheet" href={asset('/assets/css/pages/error-page.css')} />
      <link rel="stylesheet" href={asset('/assets/css/dark.css')} />
      <script defer src={asset('/assets/js/pwa-register.js')}></script>
      <link rel="stylesheet" href={asset('/assets/css/modal-controls.css')} />
      <link rel="stylesheet" href={asset('/assets/css/redesign.css')} />
      <AppIcons />
      <script src={asset('/assets/js/inline-actions.js')} defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <main className="error-card" aria-labelledby="error-title">
        <div className="error-brand">
          <span className="error-logo">
            <img src="https://res.cloudinary.com/dksecydgj/image/upload/f_auto,q_auto/v1796119905/miu-activities/static/pics/logo-svg.png" alt="Misr International University" />
          </span>
          <span><small>CLUBS PORTAL</small></span>
        </div>
        {' '}
        <div className="error-code" aria-label="Error 500">500</div>
        {' '}
        <h1 id="error-title">Something went wrong</h1>
        {' '}
        <p className="error-detail">We couldn’t complete this request. Please try again in a moment.</p>
        {' '}
        <p className="error-help">
          Your saved work is safe. If you were submitting a form, check its status before sending it again.
        </p>
        {' '}
        <div className="error-actions">
          <a className="home-action" href="/">Go to home</a>
          <button className="back-action" type="button" data-action="history-back">Go back</button>
          <button className="retry-action" type="button" data-action="reload">Try again</button>
        </div>
        {' '}
        <p className="error-reference">If this keeps happening, contact MIU support and mention error 500.</p>
      </main>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
