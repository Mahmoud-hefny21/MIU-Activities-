// The page at /speaker-intake.html, served by Express (services/react-pages.js) from this file.
import { Slot } from '../lib/slot.js';
import { useEffect, useRef, useState } from 'react';
import { FloatingBack } from '../components/floating-back.jsx';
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
      <link rel="stylesheet" href="/assets/css/mobile-sidebars.css?v=20261207bar3" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207dt11" />
      <Slot name="BUNDLE:bottom-bar" />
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
      <main className="app-container speaker-page speaker-intake-page" data-react-root></main>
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
      <script defer src="/assets/js/theme.js?v=20261202logo4"></script>
    </>
  );
}


const MIME = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
const ALLOWED_TYPES = new Set([...Object.values(MIME), 'application/octet-stream']);

async function requestJson(url, options = {}) {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed. Please try again.');
  return data;
}

// The chosen CV as a data URL with a MIME type that matches its extension.
export function readAttachment(file) {
  const extension = file.name.toLowerCase().match(/\.(pdf|doc|docx|ppt|pptx)$/)?.[1];
  if (!extension) throw new Error('Choose a PDF, DOC, DOCX, PPT, or PPTX file.');
  if (!file.size || file.size > 5 * 1024 * 1024) throw new Error('The attachment must be no larger than 5 MB.');
  if (file.type && !ALLOWED_TYPES.has(file.type)) throw new Error('The selected file type does not match an accepted document format.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^;]+;/, `data:${MIME[extension]};`));
    reader.onerror = () => reject(new Error('Could not read this attachment. Try again.'));
    reader.readAsDataURL(file);
  });
}

const messageClass = ({ text, error }) => 'speaker-message' + (error ? ' is-error' : text ? ' is-success' : '');
const Optional = ({ children, note = '(optional)' }) => (
  <span className="speaker-label-text">{children} <span className="speaker-optional">{note}</span></span>
);

// React logic: renders into <main data-react-root>.
export function App() {
  const token = new URLSearchParams(location.search).get('t') || '';
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const [invite, setInvite] = useState(null);
  const [pageMessage, setPageMessage] = useState({ text: 'Loading this speaker form…', error: false });
  const [formMessage, setFormMessage] = useState({ text: '', error: false });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      setPageMessage({ text: 'This speaker invitation link is invalid. Ask the club for a new link.', error: true });
      return;
    }
    requestJson(`/api/public/speaker-invites/${encodeURIComponent(token)}`)
      .then(setInvite)
      .catch(error => setPageMessage({ text: error.message, error: true }));
  }, [token]);

  async function submit(event) {
    event.preventDefault();
    const form = formRef.current;
    if (busy || sent || !form.reportValidity()) return;
    setBusy(true);
    setFormMessage({ text: 'Submitting your response…', error: false });
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const file = fileRef.current.files[0];
      if (file) {
        payload.materialFileData = await readAttachment(file);
        payload.materialName = file.name;
      }
      const result = await requestJson(`/api/public/speaker-invites/${encodeURIComponent(token)}/submit`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (result.saved !== true) throw new Error('Could not confirm your response was submitted.');
      form.reset();
      setSent(true);
      setFormMessage({ text: result.message || 'Thank you for your interest! Your response has been submitted successfully.', error: false });
    } catch (error) {
      setFormMessage({ text: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <FloatingBack />
      <section className="committee-card speaker-shell">
        <header className="committee-top">
          <div>
            <span className="committee-label">MIU ACTIVITIES · SPEAKER INVITATION</span>
            <h1>University Speaker Request Form</h1>
            <p id="speakerInviteClubName" className="speaker-request-meta">{invite ? `Hosting club: ${invite.clubName}` : ''}</p>
            <p>We would love to invite you to speak at our university event! Please fill out this short form to help us coordinate with you.</p>
          </div>
        </header>
        <p id="speakerInvitePageMessage" className={messageClass(pageMessage)} role="status" aria-live="polite" hidden={!!invite}>{pageMessage.text}</p>
        <section id="speakerInviteFormPanel" className="speaker-panel" hidden={!invite}>
          <form id="publicSpeakerForm" ref={formRef} onSubmit={submit} aria-busy={busy || undefined}>
            <p className="speaker-form-guidance">Please complete all fields unless they are marked optional.</p>
            <label>Full Name<input name="fullName" minLength="2" maxLength="160" autoComplete="name" required /></label>
            <label>{'Job Title & Company'}<input name="jobTitleCompany" minLength="2" maxLength="300" autoComplete="organization-title" required /></label>
            <label>Email Address<input name="email" type="email" maxLength="254" autoComplete="email" required /></label>
            <label><Optional>LinkedIn Profile</Optional><input name="linkedinProfile" type="url" maxLength="500" autoComplete="url" placeholder="https://www.linkedin.com/in/..." /></label>
            <label>Proposed Talk Topic<input name="proposedTopic" minLength="3" maxLength="300" required /></label>
            <label><Optional>Short Bio</Optional><textarea name="shortBio" maxLength="2000" rows="3" /></label>
            <label>Preferred Session Format
              <select name="sessionFormat" required defaultValue="">
                <option value="">Choose a format</option>
                <option>On-campus</option>
                <option>Online</option>
                <option>Either</option>
              </select>
            </label>
            <label>Availability<input name="availability" minLength="3" maxLength="500" required placeholder="Dates, days, or time ranges that work for you" /></label>
            <label className="speaker-field-wide"><Optional>Special Requirements</Optional><textarea name="specialRequirements" maxLength="1500" rows="3" placeholder="Accessibility, equipment, or other requirements" /></label>
            <label className="speaker-field-wide speaker-attachment-field">
              <Optional note="(optional; PDF, DOC, DOCX, PPT, or PPTX up to 5 MB)">CV or other material to share</Optional>
              <input id="publicSpeakerCv" ref={fileRef} type="file" disabled={sent} accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" />
            </label>
            <p id="publicSpeakerFormMessage" className={messageClass(formMessage)} role="status" aria-live="polite">{formMessage.text}</p>
            <button id="publicSpeakerSubmit" className="primary-btn" type="submit" disabled={busy} hidden={sent}>{busy ? 'Submitting…' : 'Send proposal'}</button>
          </form>
        </section>
      </section>
    </>
  );
}
