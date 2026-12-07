// "Attendance approvals" panel of the PR, SSO and Dean dashboards (React port of attendance-approval-workflow.js):
// complete check-in lists waiting for this reviewer, approved, rejected or noted as a whole.
// The panel (#attendanceReviewDialog: title, Refresh, close, message line) stays server-rendered because
// the dashboard sidebar component turns it into an inline panel; React draws the cards into [data-attendance-review-list].
import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ClubAvatar } from './committee-attendance.jsx';
import { whenReady } from '../when-ready.js';

const FRESH_MS = 25_000;
const $ = selector => document.querySelector(selector);
const attendees = count => `${count} attendee${count === 1 ? '' : 's'}`;
const longDate = value => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', hour12: true });
};
const reviewKeys = data => (Array.isArray(data.reviews) ? data.reviews : []).map(review => {
  const latest = review.records?.reduce((value, person) => Math.max(value, new Date(person.attendedAt || 0).getTime() || 0), 0) || 0;
  return `${data.stage}:${review.clubId}:${review.itemType}:${review.eventRequestId}:${review.attendanceAudience || 'members'}:${latest}`;
});
async function request(url, options = {}) {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Could not load attendance reviews.');
  return data;
}

function people(records) {
  const list = document.createElement('div');
  list.className = 'attendance-review-people';
  if (!records.length) list.textContent = 'No attendees recorded.';
  records.forEach(person => {
    const row = document.createElement('div');
    row.className = 'attendance-review-person';
    const line = (tag, text) => { const node = document.createElement(tag); node.textContent = text; return node; };
    const membership = person.membershipStatus === 'member' ? `Member · ${(person.memberClubNames || []).join(', ') || 'club membership'}` : 'Non-member';
    row.append(line('strong', person.name || 'Student'), line('small', person.email || 'No email'), line('small', window.MiuUI.attendanceEventRoleLabel(person)),
      ...(person.membershipStatus ? [line('small', membership)] : []), line('small', person.note ? `Note: ${person.note}` : 'No note'), line('small', `Checked in: ${longDate(person.attendedAt)}`));
    list.append(row);
  });
  return list;
}

function ReviewCard({ review, stage, decide }) {
  const [busy, setBusy] = useState(false);
  const noteRef = useRef(null);
  const title = review.eventTitle || 'Untitled activity';
  const act = action => decide(review, action, noteRef.current, setBusy);
  return (
    <article className="attendance-review-card">
      <div className="attendance-review-heading">
        <ClubAvatar className="attendance-review-club-avatar" image={review.clubImage} name={review.clubName || 'C'} alt={`${review.clubName || 'Club'} logo`} />
        <div className="attendance-review-heading-copy">
          <h3>{`${review.itemType === 'booth' ? 'Booth' : 'Event'} · ${title}`}</h3>
          <p className="attendance-review-meta">{[review.clubName, review.attendanceAudience === 'all_students' ? 'Open student attendance' : 'Club member attendance', review.eventDate, window.formatSiteTime(review.eventTime), attendees(review.records.length)].filter(Boolean).join(' · ')}</p>
          {stage === 'pending_pr' && <span className="attendance-review-processing">Processing · PR review</span>}
        </div>
      </div>
      <div className="attendance-review-notes">
        {(review.notes || []).map((entry, index) => (
          <p key={index}>{`${(window.MiuUI?.plainWords(entry.role || 'Reviewer') || 'Reviewer').toUpperCase()} ${entry.action === 'rejected' ? 'rejected with note' : entry.action === 'approved' ? 'approval note' : 'note'}: ${entry.text}`}</p>
        ))}
      </div>
      <button type="button" className="attendance-review-sheet" aria-haspopup="dialog" onClick={() => window.MiuUI.openListDialog('Attendance sheet', title, people(review.records))}>{`View attendance sheet · ${attendees(review.records.length)}`}</button>
      <div className="attendance-review-card-actions">
        <textarea ref={noteRef} className="attendance-review-note-field" maxLength={500} rows={2} placeholder="Add a note, or explain why you are rejecting this list" aria-label={`Note for ${review.eventTitle || 'this activity'}`}></textarea>
        <button type="button" className="attendance-review-approve" disabled={busy} onClick={() => act('approve')}>Approve all and forward</button>
        <button type="button" className="attendance-review-reject" disabled={busy} onClick={() => act('reject')}>Reject</button>
        <button type="button" className="attendance-review-note" disabled={busy} onClick={() => act('note')}>Save note</button>
      </div>
    </article>
  );
}

export function AttendanceApprovals() {
  const list = $('[data-attendance-review-list]');
  const dialog = document.getElementById('attendanceReviewDialog');
  const message = $('[data-attendance-review-message]');
  const [shown, setShown] = useState(null); // { reviews, stage, key }: each load redraws the cards
  const s = useRef({ loading: false, authorized: false, cached: null, loadedAt: 0, loads: 0 }).current;
  const say = (text, error) => { message.textContent = text; if (error !== undefined) message.classList.toggle('is-error', error); };

  async function loadReviews() {
    if (!dialog.open || s.loading) return;
    s.loading = true;
    window.dashboardSync?.report('attendanceApprovals', 'loading');
    try {
      const data = s.cached && Date.now() - s.loadedAt < FRESH_MS ? s.cached : await request('/api/committee/attendance-reviews');
      s.cached = data; s.loadedAt = Date.now();
      if (!Array.isArray(data.reviews)) throw new Error('Unexpected attendance reviews response.');
      setShown({ reviews: data.reviews, stage: data.stage, key: ++s.loads });
      window.dashboardUnread?.update('attendanceApprovals', reviewKeys(data));
      window.dashboardSync?.report('attendanceApprovals', 'success');
      say('', false);
    } catch (error) {
      window.dashboardSync?.report('attendanceApprovals', 'error', error.message);
      say(error.message, true);
    } finally { s.loading = false; }
  }
  async function decide(review, action, noteField, setBusy) {
    const note = noteField.value.trim();
    if (['note', 'reject'].includes(action) && !note) {
      say(action === 'reject' ? 'Add a short reason before rejecting this attendance list.' : 'Write a note before saving it.', true);
      noteField.focus();
      return;
    }
    setBusy(true);
    say(action === 'approve' ? 'Approving the full attendance list…' : action === 'reject' ? 'Rejecting the full attendance list…' : 'Saving your note…', false);
    const part = value => encodeURIComponent(String(value));
    try {
      const data = await request(`/api/committee/attendance-reviews/${part(review.clubId)}/${part(review.itemType)}/${part(review.eventRequestId)}/approve?audience=${part(review.attendanceAudience || 'members')}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...(note ? { note } : {}) })
      });
      if (data?.action !== action || !Number.isSafeInteger(data.recordsUpdated) || data.recordsUpdated < 1
        || (action === 'approve' && !['sso', 'dean', 'complete'].includes(data.nextStage))) {
        throw new Error('Could not confirm the attendance review was saved.');
      }
      s.cached = null; s.loadedAt = 0;
      const confirmation = action === 'note' ? `Note saved for all ${data.recordsUpdated} attendance record(s).`
        : action === 'reject' ? `Rejected ${data.recordsUpdated} attendance record(s) for this activity.`
          : data.nextStage === 'complete' ? `Final approval saved for ${data.recordsUpdated} attendance record(s).`
            : `Approved all ${data.recordsUpdated} attendance record(s). Sent to ${data.nextStage.toUpperCase()} for review.`;
      if (note) noteField.value = '';
      await loadReviews();
      say(confirmation);
    } catch (error) { setBusy(false); say(error.message, true); }
  }
  async function refreshBadge() {
    if (!s.authorized) { window.dashboardSync?.report('attendanceApprovals', 'error', 'sign in required'); return; }
    window.dashboardSync?.report('attendanceApprovals', 'loading');
    try {
      const data = await request('/api/committee/attendance-reviews');
      if (!Array.isArray(data.reviews)) throw new Error('Unexpected attendance reviews response.');
      s.cached = data; s.loadedAt = Date.now();
      window.dashboardUnread?.update('attendanceApprovals', reviewKeys(data));
      window.dashboardSync?.report('attendanceApprovals', 'success');
    } catch (error) { window.dashboardSync?.report('attendanceApprovals', 'error', error.message); }
  }

  useEffect(() => {
    const openButton = document.getElementById('openAttendanceReviewBtn');
    const refresh = $('[data-refresh-attendance-reviews]');
    const close = $('[data-close-attendance-reviews]');
    const overview = document.getElementById('overviewReviewsBtn');
    const onOpen = () => {
      window.dashboardUnread?.activate('attendanceApprovals');
      window.dashboardPanels?.show('attendanceReviewDialog');
      if (s.authorized) loadReviews();
      else say('Sign in with an authorized PR, SSO, or Dean account to review attendance.', true);
    };
    const onRefresh = () => { s.cached = null; s.loadedAt = 0; loadReviews(); };
    const onDashboardRefresh = () => { s.cached = null; s.loadedAt = 0; if (dialog?.open) loadReviews(); else refreshBadge(); };
    const onOverview = () => openButton.click();
    const onClose = () => window.dashboardPanels?.showOverview();
    const onVisible = () => { if (document.visibilityState === 'visible' && s.authorized && !dialog.open) refreshBadge(); };
    openButton.addEventListener('click', onOpen);
    refresh?.addEventListener('click', onRefresh);
    overview?.addEventListener('click', onOverview);
    close?.addEventListener('click', onClose);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('dashboard:refresh', onDashboardRefresh);
    let timer = 0;
    whenReady(() => request('/api/club-auth/session', { siteStartupNonBlocking: true }).then(session => {
      s.authorized = Boolean(session.authenticated && ['pr', 'sso', 'dean'].includes(session.club?.role));
      if (s.authorized && window.siteStartup?.afterStartup) window.siteStartup.afterStartup(refreshBadge); else refreshBadge();
      timer = window.setInterval(() => { if (document.visibilityState === 'visible' && !dialog.open) refreshBadge(); }, 30000);
    }).catch(error => {
      window.dashboardSync?.report('attendanceApprovals', 'error', error.message);
      say(error.message, true);
    }));
    return () => {
      openButton.removeEventListener('click', onOpen);
      refresh?.removeEventListener('click', onRefresh);
      overview?.removeEventListener('click', onOverview);
      close?.removeEventListener('click', onClose);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('dashboard:refresh', onDashboardRefresh);
      window.clearInterval(timer);
    };
  }, []);

  if (!list || !shown) return null;
  return createPortal(
    shown.reviews.length
      ? <Fragment key={shown.key}>{shown.reviews.map((review, index) => <ReviewCard key={index} review={review} stage={shown.stage} decide={decide} />)}</Fragment>
      : <p className="attendance-review-message">There are no attendance activities waiting for your approval.</p>,
    list
  );
}
