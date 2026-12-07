// The page at /attendance.html, served by Express (services/react-pages.js) from this file.
import { useEffect, useMemo, useRef, useState } from 'react';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261207confirm1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <meta name="referrer" content="no-referrer" />
      <title>{"Event attendance · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/attendance.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261207hidden1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207dt11" />
    </>
  );
}

export function Body() {
  return (
    <>
      <main className="club-login-panel attendance-checkin" data-react-root></main>
      <script src="/assets/js/layout.js?v=20261207origin1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>. A student opens this from an event QR code:
// it shows the event, signs them in first if needed, then records their attendance.
const LOGO = 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp';

export function App() {
  const { token, qrCode } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return { token: params.get('token') || '', qrCode: params.get('code') || '' };
  }, []);
  const validToken = /^[A-Za-z0-9_-]{40,60}$/.test(token);
  const api = useMemo(() => window.MiuUI.createJsonClient({
    defaults: { cache: 'no-store' },
    fallbackMessage: 'Could not confirm attendance.', tolerateInvalidJson: true, includeStatus: true
  }), []);
  const [title, setTitle] = useState(validToken ? 'Confirm your attendance' : 'QR code unavailable');
  const [details, setDetails] = useState(validToken ? 'Loading attendance details...' : 'This attendance link is invalid. Ask the club for a current QR code.');
  const [account, setAccount] = useState('');
  const [signInHref, setSignInHref] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ text: '', error: false });
  const formRef = useRef(null);

  useEffect(() => {
    if (!validToken) return undefined;
    let timer;
    let active = true;
    const scanUrl = new URL(`/api/attendance/${encodeURIComponent(token)}`, window.location.origin);
    if (qrCode) scanUrl.searchParams.set('code', qrCode);
    api(scanUrl.toString()).then(async event => {
      if (!active) return;
      setDetails([event.itemType === 'booth' ? 'Booth' : 'Event', event.eventTitle, event.clubName, event.eventDate, window.formatSiteTime(event.eventTime)].filter(Boolean).join(' · '));
      const session = await api('/api/student-auth/session');
      if (!active) return;
      setAccount(`Signed in as ${session.name} (${session.email})`);
      setFormOpen(true);
    }).catch(error => {
      if (!active) return;
      if (error.status === 401) {
        setTitle('Sign in required');
        const href = `/pages/applicant-login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
        setSignInHref(href);
        // Attendance uses the signed-in account's name, MIU ID and email, so go straight to sign-in and come back here.
        setDetails('Taking you to sign in with your MIU account…');
        timer = setTimeout(() => window.location.assign(href), 900);
        return;
      }
      setTitle('Attendance unavailable');
      setDetails(error.message);
    });
    return () => { active = false; clearTimeout(timer); };
  }, [api, token, qrCode, validToken]);

  async function submit(event) {
    event.preventDefault();
    setFeedback({ text: 'Saving attendance…', error: false });
    setBusy(true);
    try {
      const result = await api(`/api/attendance/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: new FormData(formRef.current).get('note') })
      });
      if (result?.savedToDatabase !== true) throw new Error('Could not confirm your attendance was recorded.');
      setFeedback({ text: result.message, error: false });
      setFormOpen(false);
    } catch (error) {
      setFeedback({ text: error.message, error: true });
      setBusy(false);
    }
  }

  return (
    <>
      <img className="club-login-miu-logo" src={LOGO} width="1940" height="800" alt="MIU logo" />{' '}
      <span className="admin-eyebrow">EVENT CHECK-IN</span>{' '}
      <h1 id="attendanceTitle">{title}</h1>{' '}
      <p id="attendanceEventDetails">{details}</p>{' '}
      <p id="attendanceAccountDetails" className={account ? '' : 'hidden'}>{account}</p>{' '}
      <a id="attendanceSignInLink" className={'primary-btn' + (signInHref ? '' : ' hidden')} href={signInHref || '/pages/applicant-login.html'}>Sign in to check in</a>{' '}
      <form id="attendanceCheckinForm" className={formOpen ? '' : 'hidden'} ref={formRef} onSubmit={submit}>
        <label>
          Note (optional)
          <textarea name="note" maxLength="500" placeholder="Add a note if needed" />
        </label>{' '}
        <button id="attendanceSubmitButton" className="primary-btn" type="submit" disabled={busy}>Attend</button>
      </form>{' '}
      <p id="attendanceCheckinFeedback" className={'admin-feedback' + (feedback.error ? ' is-error' : '')} role="status" aria-live="polite">{feedback.text}</p>
    </>
  );
}
