// The page at /dashboards/supervisor-dashboard.html, served by Express (services/react-pages.js) from this file.
import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FeedMedia } from '../../components/public-content.jsx';
export const htmlProps = { "lang": "en" };
export const bodyProps = { "className": "staff-dashboard" };

export function Head() {
  return (
    <>
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Faculty Advisor Dashboard · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/supervisor-dashboard.css?v=20261202btn2" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261206spa1" defer></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/event-reports.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/pages/speaker-requests.css?v=20261202undo1" />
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
        <aside className="committee-sidebar" data-unread-scope="supervisor" aria-label="Faculty Advisor Dashboard navigation">
          <h2>DASHBOARD</h2>
          {' '}
          <button className="committee-sidebar-link is-active" data-panel="overview" aria-current="page">
            Overview
          </button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/report-downloads.html?type=reports">
            Download all event reports
          </a>
          {' '}
          <h3>CLUB</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="events">Events</button>
          {' '}
          <button className="committee-sidebar-link" data-panel="registrations">Registrations</button>
          {' '}
          <h3>REQUESTS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="requests" data-unread-section="requests">
            Club requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="requests" hidden></span>
          </button>
          {' '}
          <h3>SPEAKERS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="speakerInvite">Create speaker link</button>
          {' '}
          <button className="committee-sidebar-link" data-panel="speakers" data-unread-section="speakerRequests">
            External speaker requests
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="speakerRequests" hidden></span>
          </button>
          {' '}
          <h3>REPORTS</h3>
          {' '}
          <button className="committee-sidebar-link" data-panel="reports">Activity reports</button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/report-downloads.html?type=attendance">
            Download attendance
          </a>
          {' '}
          <button className="committee-sidebar-link" data-panel="miuAttendance" data-unread-section="miuAttendance">
            MIU event attendance
            {' '}
            <span className="sidebar-unread-badge" data-unread-badge="miuAttendance" hidden></span>
          </button>
          {' '}
          <a className="committee-sidebar-link" href="/pages/post-event-reports.html">Post-event reports</a>
        </aside>
        {' '}
        <section className="committee-card supervisor-main" aria-labelledby="supervisorTitle">
          <div className="committee-top miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <span className="committee-label admin-eyebrow">FACULTY ADVISING</span>
              <h1 id="supervisorTitle" className="miu-ref-hero-title">Faculty Advisor Dashboard</h1>
              <p id="facultyAdvisorProfile" className="miu-ref-hero-sub" hidden></p>
            </div>
            {' '}
            <button className="secondary-btn" id="supervisorRefresh" type="button">Refresh</button>
          </div>
          {' '}
          <p id="supervisorFeedback" role="status" aria-live="polite">Loading assigned clubs…</p>
          {' '}
          <div id="deanSpeakerInvitePanel" className="speaker-panel" hidden></div>
          {' '}
          <div id="supervisorContent" aria-busy="true"></div>
        </section>
      </main>
      {' '}
      <dialog id="supervisorRequestDialog" className="request-dialog supervisor-request-dialog" aria-labelledby="supervisorRequestDetailTitle"></dialog>
      <div data-react-root hidden></div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/report-dashboard-panels.js?v=20261206site1" defer></script>
      <script src="/assets/js/committee-sidebar.js?v=20261018unreadcards1" defer></script>
      <script src="/assets/js/staff-dashboard-polish.js?v=20261202perf2" defer></script>
    </>
  );
}

// ---- React App (port of supervisor-dashboard.js + supervisor-speaker-invitations.js) ----
// "Island" page: the sidebar, hero, feedback line and #supervisorContent stay server-rendered, so
// committee-sidebar.js, report-dashboard-panels.js and staff-dashboard-polish.js keep working; React
// draws the panel content, the speaker-invitation panel and the request dialog through portals.
// Each time the old script re-rendered (content.innerHTML = …) the panel remounts (`shown.key`),
// so inputs and status lines reset exactly as before.
const FRESH_MS = 25_000;
const LOGO = 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png';
const TYPES = { event: 'Event', booth: 'Booth', feed: 'Feed post', entry_permit: 'Entry permit', year_plan: 'Year plan' };
const str = value => String(value ?? '');
const plain = value => (window.MiuUI?.plainWords || (text => String(text || '').replaceAll('_', ' ')))(value);
const el = id => document.getElementById(id);
const json = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const workflowOf = item => (item.workflowRevision ? { revision: item.workflowRevision, actions: item.workflowActions, editableFields: item.workflowEditableFields } : null);
const submitter = event => event.nativeEvent.submitter?.value;
const checkedFields = form => [...form.querySelectorAll('input[name="fields"]:checked')].map(input => input.value);
const Empty = ({ children }) => <p className="supervisor-muted">{children}</p>;

function WorkflowFields({ workflow }) {
  if (!workflow?.revision || !workflow.actions?.includes('request_changes') || !workflow.editableFields?.length) return null;
  return (
    <fieldset className="supervisor-workflow-fields"><legend>Fields to correct</legend>
      {workflow.editableFields.map(field => <label key={field.id}><input type="checkbox" name="fields" value={field.id} />{' ' + str(field.label)}</label>)}
    </fieldset>
  );
}
function DecisionButtons({ workflow, disabled }) {
  const actions = workflow?.revision ? workflow.actions : ['approve', 'request_edit', 'reject'];
  return actions.map(action => {
    const value = action === 'request_changes' ? 'request_edit' : action;
    const label = action === 'approve' ? 'Approve and forward' : action === 'reject' ? 'Reject' : 'Request changes';
    return <button key={action} className={action === 'approve' ? 'approve' : action === 'reject' ? 'reject' : 'changes'} name="action" value={value} disabled={disabled}>{label}</button>;
  });
}

function ReviewForm({ type, id, ctl }) {
  const previous = ctl.data().reviews.find(item => item.targetType === type && item.targetId === String(id));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function save(event) {
    event.preventDefault();
    const clubId = ctl.data().club.id, form = event.currentTarget;
    setBusy(true); setStatus('Saving…');
    try {
      const saved = await ctl.api(`/api/supervisor/clubs/${clubId}/reviews/${type}/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: form.elements.note.value }) });
      const current = ctl.data();
      if (current?.club.id === clubId) { current.reviews = current.reviews.filter(item => !(item.targetType === saved.targetType && item.targetId === saved.targetId)); current.reviews.push(saved); }
      setStatus('Supervision note saved.');
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  return (
    <form data-review-type={type} data-review-id={str(id)} onSubmit={save}>
      <label>My review note{' '}<textarea required maxLength="2000" name="note" defaultValue={previous?.note || ''}></textarea></label>
      {' '}
      <button className="primary-btn" type="submit" disabled={busy}>Save supervision note</button><span role="status" aria-live="polite">{status}</span>
    </form>
  );
}

const DetailsButton = ({ id, ctl }) => (
  <button className="view-details" type="button" data-request-details={str(id)} onClick={() => ctl.openDetails(ctl.data()?.requests.find(request => String(request.id) === String(id)))}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg><span>View Details</span>
  </button>
);

function DecisionForm({ type, id, status: itemStatus, workflow, ctl }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  if (itemStatus !== 'pending_supervisor') return <div className="req-actions supervisor-request-actions"><DetailsButton id={id} ctl={ctl} /></div>;
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget, action = submitter(event), comment = form.elements.comment.value.trim();
    // A club request's card has no field list: "Request changes" continues in its details dialog.
    // (Speaker cards list their fields inline, so they submit here; the old code looked speakers up
    // among club requests and could open the wrong request.)
    if (action === 'request_edit' && workflow?.revision && type === 'content') {
      if (!comment) { setStatus('Provide feedback before requesting changes.'); form.elements.comment.focus(); return; }
      const item = ctl.data()?.requests.find(request => String(request.id) === String(id));
      if (!item) { setStatus('This request is no longer available. Refresh and try again.'); return; }
      ctl.openDetails(item, comment);
      return;
    }
    const fields = checkedFields(form);
    if (action !== 'approve' && !comment) { setStatus('Provide feedback before rejecting or requesting changes.'); form.elements.comment.focus(); return; }
    if (action === 'request_edit' && workflow?.revision && !fields.length) { setStatus('Select at least one field to correct.'); return; }
    setBusy(true);
    const clubId = ctl.data().club.id, managed = Boolean(workflow?.revision);
    const path = managed ? `/api/workflow/requests/${type}/${encodeURIComponent(id)}/decision` : `/api/supervisor/clubs/${clubId}/decisions/${type}/${id}`;
    try {
      await ctl.api(path, json({ action: managed && action === 'request_edit' ? 'request_changes' : action, comment, ...(managed ? { revision: Number(workflow.revision), fields } : {}) }));
      if (ctl.data()?.club.id === clubId) await ctl.loadClub();
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  return (
    <form className="req-actions supervisor-request-actions" data-decision-type={type} data-decision-id={str(id)} data-workflow-revision={workflow?.revision ? str(workflow.revision) : undefined} onSubmit={submit}>
      <input type="text" name="comment" maxLength="2000" aria-label="Review feedback" placeholder="Comment for changes or rejection" />
      {type === 'speaker' && <WorkflowFields workflow={workflow} />}
      <DecisionButtons workflow={workflow} disabled={busy} /><DetailsButton id={id} ctl={ctl} /><span role="status" aria-live="polite">{status}</span>
    </form>
  );
}

// Approve / reject one attendance sheet: a club's (Activity reports) or an MIU event's.
function AttendanceDecision({ path, miu = false, audience, dataProps, label, placeholder, ctl }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget, action = submitter(event), comment = form.elements.comment.value.trim();
    if (miu ? action === 'reject' && !comment : action !== 'approve' && !comment) {
      setStatus(miu ? 'Add a reason before rejecting.' : 'Provide feedback before rejecting or requesting changes.'); form.elements.comment.focus(); return;
    }
    setBusy(true);
    if (miu) {
      try { await ctl.api(path(), json({ action, comment, attendanceAudience: audience })); await ctl.reloadMiuAttendance(); }
      catch (error) { setStatus(error.message); setBusy(false); }
      return;
    }
    const clubId = ctl.data().club.id;
    try { await ctl.api(path(clubId), json({ action, comment })); if (ctl.data()?.club.id === clubId) await ctl.loadClub(); }
    catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  return (
    <form {...dataProps} onSubmit={submit}>
      <label>{label}<textarea name="comment" maxLength="500" placeholder={placeholder}></textarea></label>
      <div className="supervisor-decision-actions"><button className="primary-btn" name="action" value="approve" disabled={busy}>Approve and send to PR</button><button className="secondary-btn" name="action" value="reject" disabled={busy}>Reject</button></div>
      <span role="status" aria-live="polite">{status}</span>
    </form>
  );
}

const SheetButton = ({ index, onClick }) => <button type="button" className="attendance-review-sheet" data-supervisor-sheet={index} aria-haspopup="dialog" onClick={onClick}>View attendance sheet</button>;
function openSheet(item, miu) {
  const escape = window.MiuUI.escapeHtml;
  const people = item.records || item.people || [];
  const list = document.createElement('div');
  list.className = 'attendance-review-people';
  list.innerHTML = people.map(person => {
    // "Member · clubs" (the old script showed a broken character here instead of the dot).
    const membership = person.membershipStatus === 'member'
      ? 'Member · ' + (person.memberClubNames || []).join(', ')
      : person.membershipStatus === 'non_member' || miu ? 'Non-member' : 'Club member';
    return `<div class="attendance-review-person"><strong>${escape(person.name)}</strong><small>${escape(person.email)}</small><small>${escape(window.MiuUI.attendanceEventRoleLabel(person))}</small><small>${escape(membership)}</small></div>`;
  }).join('') || '<p class="supervisor-muted">No attendees recorded.</p>';
  window.MiuUI.openListDialog('Attendance sheet', item.eventTitle || item.title || '', list);
}

function Registrations({ club, ctl }) {
  const [state, setState] = useState({ message: 'Loading registrations…', error: false, events: null });
  useEffect(() => {
    let live = true;
    ctl.api(`/api/supervisor/clubs/${encodeURIComponent(String(club.id))}/registrations`).then(result => {
      if (!live) return;
      const events = Array.isArray(result.events) ? result.events : [];
      const total = events.reduce((sum, event) => sum + (event.registrations?.length || 0), 0);
      setState({ message: `${events.length} event${events.length === 1 ? '' : 's'} · ${total} registration${total === 1 ? '' : 's'}.`, error: false, events });
      ctl.feedback('');
    }, error => { if (live) setState({ message: error.message || 'Could not load event registrations.', error: true, events: null }); });
    return () => { live = false; };
  }, []);
  const time = value => window.formatSiteTime?.(value) || value;
  return (
    <>
      <h2>Event registrations</h2><p className="supervisor-muted">{`Students registered for ${str(club.name)} events.`}</p>
      <p className={'supervisor-muted' + (state.error ? ' is-error' : '')} data-registration-message="" role="status" aria-live="polite">{state.message}</p>
      <div className="club-registrations-list" data-registration-list="">
        {state.events && (state.events.length ? state.events.map((event, index) => (
          <article key={index} className="club-registration-event">
            <header><div><h4>{str(event.title)}</h4><p>{[event.date, event.time ? time(event.time) : '', event.location].filter(Boolean).map(str).join(' · ') || 'Date and location not set'}</p></div><strong>{event.registrations?.length || 0}</strong></header>
            {event.registrations?.length
              ? <ul>{event.registrations.map((person, at) => <li key={at}><div><strong>{str(person.name)}</strong><a href={`mailto:${str(person.email)}`}>{str(person.email)}</a></div><time>{person.registeredAt ? str(window.formatSiteTime?.(person.registeredAt) || new Date(person.registeredAt).toLocaleString()) : ''}</time></li>)}</ul>
              : <p className="club-registration-empty">No one has registered yet.</p>}
          </article>
        )) : <Empty>No club events are available yet.</Empty>)}
      </div>
    </>
  );
}

function ClubRequest({ item, ctl }) {
  const type = TYPES[item.type] || plain(item.type);
  return (
    <article className="supervisor-record req-card supervisor-request-card">
      <img src={item.clubImage || LOGO} alt={`${item.clubName || 'Club'} logo`} loading="lazy" />
      <div className="req-summary supervisor-request-heading"><strong>{item.title || 'Untitled request'}</strong><div className="req-meta">{[item.clubName, type, item.date].filter(Boolean).map(str).join(' · ')}</div><span className="badge-status">{plain(item.status)}</span></div>
      {item.clubNotice && <details className="supervisor-request-notice"><summary title="Open the full review update">Review update</summary><p>{window.MiuUI.facultyAdvisorText(item.clubNotice)}</p></details>}
      <DecisionForm type="content" id={item.id} status={item.status} workflow={workflowOf(item)} ctl={ctl} />
    </article>
  );
}

function Speaker({ item, ctl }) {
  const [downloading, setDownloading] = useState(-1);
  async function download(index) {
    setDownloading(index);
    try {
      const result = await ctl.api(`/api/speaker-requests/${item.id}/cv?attachmentIndex=${index}`);
      const url = new URL(result.url); if (url.protocol !== 'https:') throw new Error('Invalid attachment URL.');
      window.location.assign(url.href);
    } catch (error) { ctl.feedback(error.message); }
    finally { setDownloading(-1); }
  }
  const line = (label, value) => <p><strong>{label}</strong>{' ' + str(value)}</p>;
  return (
    <article className="supervisor-record">
      <h3>{str(item.speakerName)}</h3><span className="supervisor-status">{plain(item.status)}</span><p>{str(item.jobTitleCompany || item.professionalDetails)}</p>
      {line('Talk topic:', item.proposedTopic)}{line('Selection reason:', item.speakerSelectionReason || item.eventPurpose)}{line('Student benefit:', item.expectedStudentBenefit)}
      {item.speakerEmail && line('Email:', item.speakerEmail)}{line('LinkedIn:', item.linkedinProfile)}{line('Session format:', item.sessionFormat)}{line('Availability:', item.availability)}
      {line('Short bio:', item.shortBio)}{line('Special requirements:', item.specialRequirements)}{line('Club feedback:', item.clubReviewerComment)}{line('Reviewer feedback:', item.reviewerComment)}
      {(item.attachments || []).map((file, index) => <button key={index} className="secondary-btn" type="button" data-attachment={str(item.id)} data-index={index} disabled={downloading === index} onClick={() => download(index)}>{`Download ${str(file.name)}`}</button>)}
      <DecisionForm type="speaker" id={item.id} status={item.status} workflow={workflowOf(item)} ctl={ctl} />
      <ReviewForm type="speaker" id={item.id} ctl={ctl} />
    </article>
  );
}

function PanelContent({ panel, ctl }) {
  if (panel === 'miuAttendance') {
    const reviews = ctl.miuReviews();
    return (
      <>
        <h2>MIU event attendance</h2>
        {reviews.length ? reviews.map((review, index) => {
          const audience = review.attendanceAudience === 'members' ? 'members' : 'all_students';
          return (
            <article key={index} className="supervisor-record">
              <h3>{str(review.eventTitle)}</h3><p>{`${str(review.eventDate)} · ${review.records.length} verified check-ins`}</p><SheetButton index={index} onClick={() => openSheet(review, true)} />
              <AttendanceDecision miu audience={audience} label="Review note" placeholder="Required if rejecting" ctl={ctl}
                dataProps={{ 'data-miu-attendance-id': review.eventRequestId, 'data-miu-attendance-audience': audience }}
                path={() => `/api/supervisor/miu-attendance/${encodeURIComponent(review.eventRequestId)}/decision`} />
            </article>
          );
        }) : <Empty>No MIU event attendance is waiting for your review.</Empty>}
      </>
    );
  }
  const data = ctl.data();
  if (!data) return null;
  const { club, requests, speakers, attendance } = data;
  if (panel === 'overview') {
    const stat = (id, label, count, note) => <button className="overview-stat-card" type="button" data-panel={id} onClick={() => { ctl.selectPanel(id); if (id === 'requests') void ctl.loadClub(true); }}><span>{label}</span><strong>{count}</strong><small>{note}</small></button>;
    return (
      <>
        <h2>Club overview</h2><p>{str(club.description)}</p><p className="supervisor-status">{plain(club.status)}</p>
        {' '}
        <div className="supervisor-summary">
          {stat('events', 'Events', club.events.length, 'Open club events')}
          {stat('requests', 'Pending club requests', requests.filter(item => item.status === 'pending_supervisor').length, 'Review club submissions')}
          {stat('speakers', 'Speaker requests', speakers.filter(item => item.status === 'pending_supervisor').length, 'Review speaker proposals')}
          {stat('reports', 'Check-ins', attendance.reduce((sum, item) => sum + item.count, 0), 'Open activity reports')}
        </div>
        {' '}
        <p className="supervisor-muted">Review your clubs and approve their new requests.</p>
      </>
    );
  }
  if (panel === 'events') {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const groups = { Upcoming: [], Past: [], 'Date not confirmed': [] };
    club.events.forEach(event => {
      const date = event.date ? new Date(event.date) : new Date(NaN);
      groups[Number.isNaN(date.getTime()) ? 'Date not confirmed' : date >= today ? 'Upcoming' : 'Past'].push(event);
    });
    return Object.entries(groups).map(([title, events]) => (
      <Fragment key={title}>
        <h2>{`${title} events`}</h2>
        {events.length ? events.map((event, index) => (
          <article key={index} className="supervisor-record"><h3>{str(event.title)}</h3><small>{`${str(event.date)} ${str(event.time)} · ${str(event.location)}`}</small><p>{str(event.description)}</p><a className="secondary-btn" href={`/pages/event.html?club=${club.id}&event=${event.index}`}>View event</a></article>
        )) : <Empty>No events in this category.</Empty>}
      </Fragment>
    ));
  }
  if (panel === 'registrations') return <Registrations club={club} ctl={ctl} />;
  if (panel === 'requests') {
    const pending = requests.filter(item => item.status === 'pending_supervisor');
    return <><h2>{`Club requests awaiting review (${pending.length})`}</h2>{pending.length ? pending.map(item => <ClubRequest key={item.id} item={item} ctl={ctl} />) : <Empty>No requests are currently awaiting your review.</Empty>}</>;
  }
  if (panel === 'speakers') return <><h2>External speaker requests</h2>{speakers.length ? speakers.map(item => <Speaker key={item.id} item={item} ctl={ctl} />) : <Empty>No speaker requests have been submitted.</Empty>}</>;
  return (
    <>
      <h2>Activity reports</h2><p className="supervisor-muted">Attendance for your clubs’ events.</p>
      {attendance.length ? attendance.map((item, index) => {
        const { approvalStatus, itemType, attendanceAudience, eventRequestId } = item._id;
        const audience = attendanceAudience === 'all_students' ? 'all_students' : 'members';
        return (
          <article key={index} className="supervisor-record">
            <h3>{str(item.title)}</h3><span className="supervisor-status">{plain(approvalStatus)}</span>
            <p>{`${str(item.date)} · ${plain(itemType)} · ${attendanceAudience === 'all_students' ? 'Open student attendance' : 'Club member attendance'} · ${item.count} check-ins`}</p>
            <SheetButton index={index} onClick={() => openSheet(item, false)} />
            {approvalStatus === 'pending_supervisor' && (
              <AttendanceDecision label="Review feedback" ctl={ctl} dataProps={{ 'data-attendance-type': itemType, 'data-attendance-id': eventRequestId, 'data-attendance-audience': audience }}
                path={clubId => `/api/supervisor/clubs/${clubId}/attendance/${itemType}/${eventRequestId}/decision?audience=${encodeURIComponent(audience)}`} />
            )}
          </article>
        );
      }) : <Empty>No attendance reports are available.</Empty>}
    </>
  );
}

function Detail({ label, value, wide = false }) {
  return <section className={`detail-item supervisor-request-detail-item${wide ? ' detail-wide' : ''}`}><h3>{label}</h3><p>{value || 'Not provided'}</p></section>;
}
// Rows in the old order; [label, value, wide].
function RequestDetails({ item }) {
  const rows = [['Club', item.clubName], ['Type', TYPES[item.type] || item.type], ['Status', plain(item.status)]];
  if (item.type === 'booth') rows.push(['Booth name', item.boothName || item.title], ['Purpose', item.boothPurpose, true], ['Description', item.boothDescription || item.description, true], ['Preferred location', item.boothLocation || item.location], ['Size', item.boothSize], ['Required equipment', item.boothEquipment, true], ['Setup date', item.boothSetupDate], ['Opening date', item.boothOpenDate || item.date], ['Closing date', item.boothCloseDate], ['Contact person', item.boothContact], ['Additional notes', item.boothNotes, true]);
  else if (item.type === 'sponsor') rows.push(['Sponsor name', item.sponsorName || item.title], ['Company', item.sponsorCompany], ['Contact person', item.sponsorContact], ['Email', item.sponsorEmail], ['Phone', item.sponsorPhone], ['Sponsorship type', item.sponsorType], ['Amount / value', item.sponsorAmount], ['Benefits', item.sponsorBenefits, true], ['Description', item.sponsorDescription || item.description, true], ['Additional notes', item.sponsorNotes, true]);
  else rows.push(['Date', item.date], ['Time', window.formatSiteTime?.(item.time) || item.time], ['Location', item.location], ['Budget', item.budget], ['Description', item.description, true]);
  const other = item.type !== 'booth' && item.type !== 'sponsor';
  const permits = other && item.type === 'entry_permit' && Array.isArray(item.permitItems) && item.permitItems.length > 0;
  const after = [];
  if (other && item.type === 'event') {
    after.push(['Student registration', item.registrationEnabled === true ? 'Open' : item.registrationEnabled === false ? 'Not enabled' : 'Not specified'], ['Attendance tracking', item.attendanceEnabled === true ? 'Enabled' : 'Not enabled']);
    if (item.registrationEnabled || item.attendanceEnabled) after.push(['Attendance audience', item.attendanceAudience === 'members' ? 'Club members only' : item.attendanceAudience === 'all_students' ? 'All university students' : 'Not specified']);
  }
  if (other && item.type === 'feed') after.push(['Post title', item.title]);
  if (item.clubNotice) after.push(['Latest club update', window.MiuUI.facultyAdvisorText(item.clubNotice), true]);
  const show = ([label, value, wide], index) => <Detail key={index} label={label} value={value} wide={wide} />;
  return (
    <>
      {rows.map(show)}
      {permits && <section className="detail-item detail-wide supervisor-request-detail-item"><h3>People and items requested</h3><ul>{item.permitItems.map((permit, index) => <li key={index}>{`${permit.quantity || ''} · ${permit.number || ''} · ${permit.details || ''}`}</li>)}</ul></section>}
      {after.map(show)}
      {item.type === 'feed' && item.image && <section className="detail-item detail-wide supervisor-request-detail-item"><h3>Attachment</h3><FeedMedia source={item.image} title={item.title} className="feed-review-media" /></section>}
    </>
  );
}

const HISTORY_ROLES = { club: 'Club', supervisor: 'Faculty Advisor', pr: 'PR Committee', english: 'English Committee', security: 'Security Office', dean: 'Dean', system: 'Workflow' };
const HISTORY_ACTIONS = { submitted: 'Submitted', resubmitted: 'Resubmitted', approve: 'Approved', reject: 'Rejected', request_edit: 'Requested changes', comment: 'Comment', deleted: 'Deleted', returned_to_pr: 'Returned to PR', returned_to_english: 'Returned to English', returned_to_security: 'Returned to Security' };
function RequestHistory({ item }) {
  const events = Array.isArray(item.workflowHistory) ? [...item.workflowHistory] : [];
  if (!events.length && item.submittedAt) {
    events.push({ role: 'club', action: 'submitted', fromStatus: 'draft', toStatus: item.status, createdAt: item.submittedAt });
    for (const comment of item.commentHistory || []) events.push({ role: comment.role, action: 'comment', comment: comment.text, createdAt: comment.createdAt });
    if (item.updatedAt && item.updatedAt !== item.submittedAt) events.push({ role: 'system', action: `Current status: ${item.status}`, toStatus: item.status, createdAt: item.updatedAt });
  }
  events.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  if (!events.length) return <p className="supervisor-history-empty">No review history is recorded for this request yet.</p>;
  return (
    <div className="supervisor-history-timeline">
      {events.map((entry, index) => {
        const role = HISTORY_ROLES[entry.role] || entry.role || 'Workflow';
        const action = HISTORY_ACTIONS[entry.action] || plain(entry.action || 'Workflow');
        const moment = entry.createdAt ? new Date(entry.createdAt) : null;
        const valid = moment && !Number.isNaN(moment.getTime());
        const actor = entry.actorEmail || (entry.role === 'club' ? 'Club account (legacy record)' : `${role} (legacy record)`);
        return (
          <article key={index} className="supervisor-history-entry">
            <h4>{`${role} · ${action}`}</h4>
            {(entry.fromStatus || entry.toStatus) && <p><strong>Status:</strong>{` ${entry.fromStatus ? plain(entry.fromStatus) : '—'} → ${entry.toStatus ? plain(entry.toStatus) : '—'}`}</p>}
            {entry.comment && <p><strong>Comment:</strong>{' ' + entry.comment}</p>}
            <p><strong>User:</strong>{' ' + actor}</p>
            <p><strong>Date:</strong>{` ${valid ? moment.toLocaleDateString('en-GB') : 'Not recorded'} · `}<strong>Time:</strong>{' ' + (valid ? (window.formatSiteTime?.(moment) || moment.toLocaleTimeString()) : 'Not recorded')}</p>
          </article>
        );
      })}
    </div>
  );
}

function DialogActions({ item, comment, ctl }) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const formRef = useRef(null);
  const workflow = workflowOf(item);
  useEffect(() => {
    // "Request changes" from a card: carry its comment over and go to the field list.
    if (comment === null || !formRef.current) return;
    formRef.current.elements.comment.value = comment;
    formRef.current.querySelector('input[name="fields"]')?.focus();
  }, []);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget, action = submitter(event), text = form.elements.comment.value.trim(), fields = checkedFields(form);
    if (action !== 'approve' && !text) { setStatus('Provide feedback before rejecting or requesting changes.'); form.elements.comment.focus(); return; }
    if (action === 'request_edit' && workflow && !fields.length) { setStatus('Select at least one field to correct.'); return; }
    setBusy(true);
    const clubId = ctl.data().club.id, managed = Boolean(workflow);
    try {
      await ctl.api(managed ? `/api/workflow/requests/content/${encodeURIComponent(item.id)}/decision` : `/api/supervisor/clubs/${clubId}/decisions/content/${encodeURIComponent(item.id)}`,
        json({ action: managed && action === 'request_edit' ? 'request_changes' : action, comment: text, ...(managed ? { revision: Number(workflow.revision), fields } : {}) }));
      el('supervisorRequestDialog').close();
      if (ctl.data()?.club.id === clubId) await ctl.loadClub();
    } catch (error) { setStatus(error.message); setBusy(false); }
  }
  return (
    <>
      <section className="supervisor-details-review">
        <button className="secondary-btn" type="button" data-toggle-review-history="" aria-expanded={String(historyOpen)} onClick={() => setHistoryOpen(open => !open)}>{historyOpen ? 'Hide Review History' : 'Review All Edits'}</button>
        <div className="detail-grid supervisor-history-panel" data-review-history-panel="" hidden={!historyOpen}>
          <section className="detail-item detail-wide"><h3>Review history</h3><RequestHistory item={item} /></section>
          <section className="detail-item detail-wide"><h3>My review note</h3><ReviewForm type="content" id={item.id} ctl={ctl} /></section>
        </div>
      </section>
      {item.status === 'pending_supervisor' && (
        <form ref={formRef} className="supervisor-dialog-review" data-modal-decision-id={str(item.id)} data-workflow-revision={workflow ? str(workflow.revision) : undefined} onSubmit={submit}>
          <section className="detail-item detail-wide"><h3>Review comment</h3><textarea name="comment" maxLength="2000" placeholder="Optional for approval; required for requesting changes or rejection"></textarea></section>
          <WorkflowFields workflow={workflow} />
          <div className="dialog-actions"><DecisionButtons workflow={workflow} disabled={busy} /></div>
          <span role="status" aria-live="polite">{status}</span>
        </form>
      )}
    </>
  );
}

function RequestDialog({ open, ctl }) {
  useEffect(() => { const dialog = el('supervisorRequestDialog'); if (open && !dialog.open) dialog.showModal(); }, [open]);
  const item = open?.item;
  return (
    <div className="request-dialog-inner">
      <div className="request-dialog-close-rail">
        <button type="button" className="request-dialog-close" data-close-supervisor-request="" aria-label="Close request details" onClick={() => el('supervisorRequestDialog').close()}>
          ×
        </button>
      </div>
      {' '}
      <div className="request-details-hero">
        <div className="request-detail-image-wrap">
          <img id="supervisorRequestDetailImage" className="request-detail-image" alt={item ? `${item.clubName || 'Club'} logo` : 'Club logo'} src={item ? item.clubImage || LOGO : undefined} />
        </div>
        {' '}
        <div className="request-dialog-head request-details-head">
          <div>
            <div className="committee-label">REQUEST DETAILS</div>
            <h2 id="supervisorRequestDetailTitle">{item ? item.title || 'Untitled request' : ''}</h2>
          </div>
        </div>
      </div>
      {' '}
      <div id="supervisorRequestDetails" className="detail-grid supervisor-request-detail-grid">{item && <RequestDetails key={open.key} item={item} />}</div>
      {' '}
      <div id="supervisorRequestDialogActions">{item && <DialogActions key={open.key} item={item} comment={open.comment} ctl={ctl} />}</div>
    </div>
  );
}

function SpeakerInvitations({ api }) {
  const [clubs, setClubs] = useState(null);
  const [message, setMessage] = useState({ text: '', error: false });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState('');
  const selectRef = useRef(null), urlRef = useRef(null), qrRef = useRef(null);
  const say = (text, error = false) => setMessage({ text, error });
  useEffect(() => { api('/api/supervisor/speaker-invites/clubs').then(setClubs, error => say(error.message, true)); }, []);
  async function create(rotate) {
    const select = selectRef.current, clubId = Number(select.value);
    if (select.value === '' || !Number.isSafeInteger(clubId) || clubId < 0) { say('Choose MIU or a hosting club first.', true); select.focus(); return; }
    setBusy(rotate ? 'rotate' : 'generate');
    say(rotate ? 'Creating a new permanent link…' : 'Preparing the permanent link…');
    try {
      const invite = await api('/api/supervisor/speaker-invites', json({ clubId, rotate }));
      const fullUrl = new URL(invite.url, location.origin).href;
      urlRef.current.value = fullUrl;
      const qr = qrRef.current; qr.replaceChildren();
      try {
        await window.ensureQRCode();
        new window.QRCode(qr, { text: fullUrl, width: 180, height: 180, correctLevel: window.QRCode.CorrectLevel.M });
      } catch {
        const note = document.createElement('p'); note.className = 'speaker-help';
        note.textContent = 'QR generation is unavailable in this browser. Copy and share the link above.'; qr.append(note);
      }
      setReady(true);
      say(invite.reused ? 'The existing permanent link is ready.' : 'Permanent link created. It stays the same unless you revoke it.', false);
    } catch (error) { say(error.message, true); }
    finally { setBusy(''); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(urlRef.current.value); say('Permanent link copied.', false); }
    catch { urlRef.current.focus(); urlRef.current.select(); say('Select and copy the link above.', true); }
  }
  function downloadQr() {
    const canvas = qrRef.current.querySelector('canvas'), picture = qrRef.current.querySelector('img');
    const dataUrl = canvas?.toDataURL('image/png') || picture?.src;
    if (!dataUrl || !dataUrl.startsWith('data:image/')) return say('Generate the QR code before downloading it.', true);
    const link = document.createElement('a'); link.href = dataUrl; link.download = 'miu-speaker-invitation-qr.png'; link.click();
  }
  return (
    <>
      <span className="committee-label">SPEAKER INVITATIONS</span>
      <h2 id="deanSpeakerInviteTitle">Create a speaker form link</h2>
      {' '}
      <p className="speaker-help">
        Choose MIU or the hosting club, then share its permanent link or QR code with the speaker.
      </p>
      {' '}
      <div className="speaker-form-actions">
        <label className="speaker-invite-club-select">
          Hosting organization
          <select id="deanSpeakerInviteClub" required ref={selectRef} onChange={() => { setReady(false); say(''); }}>
            <option value="">{clubs ? 'Choose MIU or a club' : 'Choose a club'}</option>
            {clubs?.map(club => <option key={club.id} value={String(club.id)}>{club.name}</option>)}
          </select>
        </label>
        {' '}
        <button id="deanGenerateSpeakerInvite" className="primary-btn" type="button" disabled={busy === 'generate'} onClick={() => create(false)}>
          Generate link and QR
        </button>
      </div>
      {' '}
      <p id="deanSpeakerInviteMessage" className={'speaker-message' + (message.error ? ' is-error' : message.text ? ' is-success' : '')} role="status" aria-live="polite">{message.text}</p>
      {' '}
      <div id="deanSpeakerInviteResult" className="speaker-invite-result" hidden={!ready}>
        <label>
          Permanent speaker form link
          <input id="deanSpeakerInviteUrl" type="url" readOnly ref={urlRef} />
        </label>
        {' '}
        <div className="speaker-form-actions">
          <button id="deanCopySpeakerInvite" className="secondary-btn" type="button" onClick={copy}>Copy link</button>
          <button id="deanDownloadSpeakerInviteQr" className="secondary-btn" type="button" onClick={downloadQr}>Download QR</button>
          <button id="deanRotateSpeakerInvite" className="secondary-btn" type="button" disabled={busy === 'rotate'} onClick={() => create(true)}>
            Revoke and create a new link
          </button>
        </div>
        {' '}
        <div id="deanSpeakerInviteQr" className="speaker-invite-qr" aria-label="QR code for speaker form link" ref={qrRef}></div>
      </div>
    </>
  );
}

export function App() {
  const [shown, setShown] = useState(null); // { panel, key }: what #supervisorContent shows (null = empty)
  const [dialog, setDialog] = useState(null); // { item, comment, key }
  const s = useRef(null);
  if (!s.current) s.current = {
    api: window.MiuUI.createJsonClient({ defaults: { credentials: 'same-origin', cache: 'no-store' }, fallbackMessage: 'Could not load Faculty Advisor data.', tolerateInvalidJson: false, includeStatus: false }),
    url: new URL(window.location.href), clubId: null, data: null, miuReviews: [], panel: 'overview',
    revision: 0, clubLoadedAt: 0, miuLoadedAt: 0, key: 0, dialogs: 0
  };
  const st = s.current;
  const content = () => el('supervisorContent');
  const feedback = text => { el('supervisorFeedback').textContent = text; };
  const busy = value => content().setAttribute('aria-busy', String(value));
  const refreshButton = disabled => { el('supervisorRefresh').disabled = disabled; };
  const show = panel => setShown({ panel, key: ++st.key });
  const panelsVisible = () => { el('deanSpeakerInvitePanel').hidden = st.panel !== 'speakerInvite'; content().hidden = st.panel === 'speakerInvite'; };

  function render() {
    panelsVisible();
    if (st.panel === 'speakerInvite') { feedback(''); return; }
    // MIU attendance has its own data (the old code drew Activity reports here when a club load finished).
    if (st.panel === 'miuAttendance') { show('miuAttendance'); return; }
    const data = st.data;
    if (!data) return;
    const waiting = list => list.filter(item => item.status === 'pending_supervisor').map(item => `${data.club.id}:${item.id}:${item.updatedAt || item.status}`);
    window.dashboardUnread?.update('requests', waiting(data.requests));
    window.dashboardUnread?.update('speakerRequests', waiting(data.speakers));
    el('supervisorTitle').textContent = `${data.club.name} · Faculty Advisor Dashboard`;
    show(st.panel);
  }
  async function loadMiuAttendance(force = false, quiet = false) {
    if (!force && st.miuLoadedAt && Date.now() - st.miuLoadedAt < FRESH_MS) {
      if (st.panel === 'miuAttendance') show('miuAttendance');
      if (!quiet) { busy(false); feedback(''); }
      return;
    }
    const hadData = st.miuLoadedAt > 0;
    if (!quiet) { busy(true); feedback(hadData ? 'Refreshing attendance in the background...' : 'Loading MIU event attendance...'); }
    try {
      const result = await st.api('/api/supervisor/miu-attendance'); st.miuReviews = result.reviews || []; st.miuLoadedAt = Date.now();
      window.dashboardUnread?.update('miuAttendance', st.miuReviews.map(item => `${item.eventRequestId}:${item.attendanceAudience}:${item.eventDate}`));
      if (st.panel === 'miuAttendance') show('miuAttendance');
      if (!quiet) feedback('');
    } catch (error) { if (!quiet) feedback(hadData ? `Showing the last loaded attendance. ${error.message}` : error.message); }
    finally { if (!quiet) busy(false); }
  }
  async function loadClub(force = true) {
    const sameClub = st.data && st.data.club.id === st.clubId;
    if (!force && sameClub && st.clubLoadedAt && Date.now() - st.clubLoadedAt < FRESH_MS) { render(); return; }
    const current = ++st.revision;
    const hadData = Boolean(sameClub);
    if (!hadData) { st.data = null; st.clubLoadedAt = 0; setShown(null); }
    busy(true);
    feedback(hadData ? 'Refreshing club information in the background...' : 'Loading club information...'); refreshButton(true);
    try {
      const result = await st.api(`/api/supervisor/clubs/${encodeURIComponent(st.clubId)}`);
      if (current !== st.revision) return;
      st.data = result; st.clubLoadedAt = Date.now(); render(); feedback('');
    } catch (error) { if (current === st.revision) feedback(hadData ? `Showing the last loaded club information. ${error.message}` : error.message); }
    finally { if (current === st.revision) { busy(false); refreshButton(false); } }
  }
  async function initialize() {
    refreshButton(true);
    try {
      const requestedClub = st.url.searchParams.get('club');
      const result = await st.api('/api/supervisor/clubs' + (requestedClub === null ? '' : '?' + new URLSearchParams({ club: requestedClub })));
      const profile = el('facultyAdvisorProfile');
      if (profile && result.profile) {
        const { name, email, phone } = result.profile;
        profile.textContent = [name, email, phone].filter(Boolean).join(' · ');
        profile.hidden = !profile.textContent;
      }
      if (!result.clubs.length) { feedback('No club dashboard is available for this account.'); busy(false); return; }
      st.clubId = result.clubs[0].id;
      st.url.searchParams.set('club', st.clubId);
      if (window.location.href !== st.url.href) {
        window.history.replaceState(window.history.state, '', st.url);
        void window.refreshHeaderAccountState?.();
      }
      await loadClub(); void loadMiuAttendance(false, true);
    } catch (error) { feedback(error.message); busy(false); }
    finally { refreshButton(false); }
  }
  function selectPanel(next) {
    st.panel = next;
    panelsVisible();
    document.querySelectorAll('[data-panel]').forEach(item => {
      const active = item.dataset.panel === next;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    });
    const unreadSection = ({ requests: 'requests', speakers: 'speakerRequests', miuAttendance: 'miuAttendance' })[next];
    if (unreadSection) window.dashboardUnread?.activate(unreadSection);
    if (next === 'speakerInvite') render();
    else if (next === 'miuAttendance') void loadMiuAttendance();
    else if (Date.now() - st.clubLoadedAt >= FRESH_MS) void loadClub(false);
    else render();
  }
  const ctl = {
    api: st.api, data: () => st.data, miuReviews: () => st.miuReviews, feedback, loadClub, selectPanel,
    reloadMiuAttendance: () => { st.miuLoadedAt = 0; return loadMiuAttendance(true); },
    openDetails: (item, comment = null) => { if (item) setDialog({ item, comment, key: ++st.dialogs }); }
  };

  useEffect(() => {
    const buttons = [...document.querySelectorAll('.committee-sidebar [data-panel]')];
    const onClick = event => selectPanel(event.currentTarget.dataset.panel);
    buttons.forEach(button => button.addEventListener('click', onClick));
    const refresh = el('supervisorRefresh');
    const onRefresh = () => {
      if (st.panel === 'miuAttendance') return loadMiuAttendance(true);
      if (st.panel === 'registrations' && st.data) { render(); return; }
      return st.clubId === null ? initialize() : loadClub(true);
    };
    refresh.addEventListener('click', onRefresh);
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (st.panel === 'miuAttendance') void loadMiuAttendance(); else void loadClub(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    const startup = initialize(); window.siteStartup?.track(startup);
    return () => {
      buttons.forEach(button => button.removeEventListener('click', onClick));
      refresh.removeEventListener('click', onRefresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return (
    <>
      {createPortal(shown && <PanelContent key={shown.key} panel={shown.panel} ctl={ctl} />, content())}
      {createPortal(<SpeakerInvitations api={st.api} />, el('deanSpeakerInvitePanel'))}
      {createPortal(<RequestDialog open={dialog} ctl={ctl} />, el('supervisorRequestDialog'))}
    </>
  );
}
