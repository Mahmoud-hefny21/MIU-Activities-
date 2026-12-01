function renderHeadDashboard() {
  const clubApplications = state.applications;

  const total = clubApplications.length;
  const accepted = clubApplications.filter((app) => app.status === 'accepted').length;
  const rejected = clubApplications.filter((app) => app.status === 'rejected').length;
  const needsReview = clubApplications.filter((app) => app.status === 'pending' && !app.interviewed).length;

  statTotal.textContent = total;
  statAccepted.textContent = accepted;
  statRejected.textContent = rejected;
  const needsReviewStat = document.getElementById('statNeedsReview');
  if (needsReviewStat) needsReviewStat.textContent = needsReview;
  needsReviewStat?.closest('.stat-box')?.classList.toggle('has-items', Number(needsReview) > 0);

  // "Today", "3 days ago" or a date, so presidents see how fresh each application is.
  function recentApplicantTime(value) {
    const date = new Date(value || '');
    if (Number.isNaN(date.getTime())) return '';
    const days = Math.floor((Date.now() - date.getTime()) / 86400000);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  const recentSection = document.getElementById('presidentRecentApplicants');
  const recentList = document.getElementById('presidentRecentApplicantsList');
  if (recentSection && recentList) {
    const recent = [...clubApplications]
      .sort((left, right) => (new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0)) || Number(right.id) - Number(left.id))
      .slice(0, 3);
    recentList.innerHTML = recent.length ? recent.map((app) => {
      const status = app.status === 'pending' && app.interviewed ? 'Interviewed · pending' : app.status;
      const when = recentApplicantTime(app.createdAt);
      return `<article class="president-recent-applicant"><div><strong>${escapeHtml(app.studentName || 'Applicant')}</strong><span>${escapeHtml([app.committee || state.clubAccount?.committee || 'Unassigned committee', app.major, when].filter(Boolean).join(' · '))}</span></div><span class="badge ${escapeHtml(app.status)}${app.interviewed && app.status === 'pending' ? ' processing' : ''}">${escapeHtml(status)}</span><button class="secondary-btn" type="button" data-overview-review="${Number(app.id)}">Review</button></article>`;
    }).join('') : '<p class="president-recent-empty">No applicants yet. New submissions will appear here.</p>';
    recentList.querySelectorAll('[data-overview-review]').forEach((button) => {
      button.addEventListener('click', () => openReviewModal(Number(button.dataset.overviewReview)));
    });
  }

  clubDashboardName.textContent = state.clubAccount?.name || 'Club dashboard';

  const search = String(document.getElementById('applicantSearchFilter')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('applicantStatusFilter')?.value || 'all';
  const committeeFilter = document.getElementById('applicantCommitteeFilter');
  if (committeeFilter) {
    const selectedCommittee = committeeFilter.value || 'all';
    const committees = [...new Set(clubApplications.map((app) => String(app.committee || '').trim()).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right));
    committeeFilter.replaceChildren(new Option('All committees', 'all'));
    committees.forEach((committee) => committeeFilter.add(new Option(committee, committee)));
    if (committees.includes(selectedCommittee)) committeeFilter.value = selectedCommittee;
  }
  const selectedCommittee = committeeFilter?.value || 'all';
  const visibleApplications = clubApplications.filter((app) => {
    const searchable = [app.studentName, app.email, app.universityId, app.major, app.phone].join(' ').toLowerCase();
    const matchesSearch = !search || searchable.includes(search);
    const matchesCommittee = selectedCommittee === 'all' || app.committee === selectedCommittee;
    const matchesStatus = statusFilter === 'all'
      || (statusFilter === 'pending' && app.status === 'pending' && !app.interviewed)
      || (statusFilter === 'processing' && app.status === 'pending' && app.interviewed)
      || (['accepted', 'rejected', 'removed'].includes(statusFilter) && app.status === statusFilter);
    return matchesSearch && matchesCommittee && matchesStatus;
  });
  const resultsCount = document.getElementById('applicantResultsCount');
  if (resultsCount) resultsCount.textContent = `${visibleApplications.length} of ${clubApplications.length} applicants`;

  if (['president', 'vice_president'].includes(state.clubAccount?.role)) renderHeadInterviewOverview(clubApplications);
  if (state.clubAccount?.role === 'head') {
    renderHeadInterviewOverview(clubApplications);
    renderHeadApplicantRows(visibleApplications, Boolean(search) || statusFilter !== 'all');
    return;
  }

  applicationsList.innerHTML = visibleApplications.length ? visibleApplications
    .map(
      (app) => `
        <article class="application-card head-applicant-card">
          <header class="head-applicant-header">
            <div class="head-applicant-identity">
              <h4>${escapeHtml(app.studentName || 'Applicant')}</h4>
              <p>${escapeHtml([app.committee || state.clubAccount?.committee, app.major].filter(Boolean).join(' · ') || 'Club applicant')}</p>
            </div>
            <span class="badge ${escapeHtml(app.status)}${app.status === 'pending' && app.interviewed ? ' processing' : ''}">${app.status === 'pending' && app.interviewed ? 'Interviewed · pending' : escapeHtml(app.status)}</span>
          </header>
          <div class="head-applicant-details">
            <div><span>MIU ID</span><strong>${escapeHtml((window.MiuStudentFields?.displayMiuId(app.universityId, app.email) ?? app.universityId) || 'Not provided')}</strong></div>
            <div><span>Email</span><strong>${escapeHtml(app.email || 'Not provided')}</strong></div>
            <div><span>Phone</span><strong>${escapeHtml(app.phone || 'Not provided')}</strong></div>
            <div><span>Interview slot</span><strong>${escapeHtml(app.slot || 'Not selected')}</strong></div>
          </div>
          <div class="card-actions head-applicant-actions">
            <button class="preview-btn${app.interviewed ? ' is-preview' : ' is-interview'}" data-action="preview" data-id="${Number(app.id)}">${app.interviewed ? 'Preview' : 'Interview Now'}</button>
            <button class="delete-btn" data-action="delete" data-id="${Number(app.id)}">Delete</button>
          </div>
        </article>
      `
    )
    .join('')
    : '<p class="application-filter-empty">No applicants match these filters.</p>';

  applicationsList.querySelectorAll('[data-action="preview"]').forEach((button) => {
    button.addEventListener('click', () => openReviewModal(Number(button.dataset.id)));
  });

  applicationsList.querySelectorAll('[data-action="delete"]').forEach((button) => {
    button.addEventListener('click', () => deleteApplication(Number(button.dataset.id)));
  });
}

// ---------- Committee head: interview dashboard ----------
// Status words used on the head's applicant rows and stat tiles.
const headStatus = app => app.status === 'pending' ? (app.interviewed ? ['Interviewed', 'interviewed'] : ['Pending', 'pending'])
  : [{ accepted: 'Accepted', rejected: 'Rejected', removed: 'Removed' }[app.status] || app.status, app.status];

// Interview slots read like "Saturday 1:00 PM - 1:10 PM": the next date that weekday and time falls on.
function nextSlotDate(slot) {
  const match = /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\s+(\d{1,2}):(\d{2})\s*(am|pm)/i.exec(String(slot || '').trim());
  if (!match) return null;
  const day = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(match[1].toLowerCase());
  let hours = Number(match[2]) % 12 + (match[4].toLowerCase() === 'pm' ? 12 : 0);
  const date = new Date(); date.setHours(hours, Number(match[3]), 0, 0);
  date.setDate(date.getDate() + ((day - date.getDay() + 7) % 7));
  if (date < new Date(Date.now() - 15 * 60000)) date.setDate(date.getDate() + 7);
  return { date, day: match[1][0].toUpperCase() + match[1].slice(1).toLowerCase(), time: `${match[2]}:${match[3]} ${match[4].toUpperCase()}` };
}

function upcomingInterviews(applications) {
  return applications.filter(app => app.status === 'pending' && !app.interviewed)
    .map(app => ({ app, slot: nextSlotDate(app.slot) })).filter(item => item.slot)
    .sort((left, right) => left.slot.date - right.slot.date);
}

function renderInterviewRows(list, upcoming, onSelect) {
  const committee = state.clubAccount?.committee || '';
  const today = new Date().toDateString();
  list.innerHTML = upcoming.length ? upcoming.map(({ app, slot }) => `
    <button type="button" class="head-next-item" data-head-interview="${Number(app.id)}">
      <span class="head-next-time">${escapeHtml(slot.time)}</span>
      <span class="head-next-copy"><strong>${escapeHtml(app.studentName || 'Candidate Interview')}</strong><span>${escapeHtml([slot.day, (app.committee || committee) && `${app.committee || committee} Committee`].filter(Boolean).join(' · '))}</span></span>
      <span class="head-next-pill">${slot.date.toDateString() === today ? 'Today' : 'Upcoming'}</span>
    </button>`).join('')
    : '<p class="head-empty">No interviews scheduled yet. Applicants choose an interview time when they apply.</p>';
  list.querySelectorAll('[data-head-interview]').forEach(button => button.addEventListener('click', () => onSelect(Number(button.dataset.headInterview))));
}

function renderHeadInterviewOverview(applications) {
  const count = test => applications.filter(test).length;
  const accepted = count(app => app.status === 'accepted');
  const decided = accepted + count(app => app.status === 'rejected');
  const values = {
    headStatTotal: applications.length, headStatAccepted: accepted,
    headStatInterviewed: count(app => app.status === 'pending' && app.interviewed),
    headStatPending: count(app => app.status === 'pending' && !app.interviewed)
  };
  Object.entries(values).forEach(([id, value]) => { const node = document.getElementById(id); if (node) node.textContent = value; });
  // Completion: applicants who already have a decision (accepted or not accepted).
  const percent = applications.length ? Math.round(100 * decided / applications.length) : 0;
  const completion = document.getElementById('headCompletionValue');
  if (completion) completion.textContent = `${percent}%`;
  const bar = document.getElementById('headCompletionBar');
  if (bar) { bar.setAttribute('aria-valuenow', String(percent)); bar.firstElementChild?.style.setProperty('--head-completion', `${percent}%`); }

  const list = document.getElementById('headNextInterviewsList');
  if (list) renderInterviewRows(list, upcomingInterviews(applications).slice(0, 3), openReviewModal);
}

let headApplicantsExpanded = false;
function renderHeadApplicantRows(applications, filtered) {
  const limit = headApplicantsExpanded || filtered ? applications.length : 5;
  const shown = applications.slice(0, limit);
  const viewAll = document.getElementById('headApplicantsViewAll');
  if (viewAll) { viewAll.hidden = applications.length <= 5 || filtered; viewAll.firstChild.textContent = headApplicantsExpanded ? 'Show less ' : 'View All '; }
  const avatar = app => /^https:\/\//i.test(app.photo || '')
    ? `<img src="${escapeHtml((window.miuImage || String)(app.photo, 96))}" alt="" loading="lazy" decoding="async">`
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  applicationsList.innerHTML = shown.length ? shown.map(app => {
    const [label, tone] = headStatus(app);
    const name = app.studentName || 'Applicant';
    return `<article class="head-applicant-row">
      <button type="button" class="head-applicant-open" data-action="preview" data-id="${Number(app.id)}" aria-label="${escapeHtml(app.interviewed ? `Preview ${name}’s interview` : `Interview ${name}`)}">
        <span class="head-applicant-avatar">${avatar(app)}</span>
        <span class="head-applicant-text"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(app.major || app.committee || 'Applicant')}</span></span>
      </button>
      <span class="head-status-pill is-${escapeHtml(tone)}">${escapeHtml(label)}</span>
      <details class="head-applicant-menu">
        <summary aria-label="More actions for ${escapeHtml(name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg></summary>
        <div><button type="button" data-action="preview" data-id="${Number(app.id)}">${app.interviewed ? 'Preview interview' : 'Interview now'}</button><button type="button" class="is-danger" data-action="delete" data-id="${Number(app.id)}">Delete</button></div>
      </details>
    </article>`;
  }).join('') : '<p class="application-filter-empty">No applicants match these filters.</p>';
  applicationsList.querySelectorAll('[data-action="preview"]').forEach(button => button.addEventListener('click', () => openReviewModal(Number(button.dataset.id))));
  applicationsList.querySelectorAll('[data-action="delete"]').forEach(button => button.addEventListener('click', () => deleteApplication(Number(button.dataset.id))));
}
document.getElementById('headApplicantsViewAll')?.addEventListener('click', () => { headApplicantsExpanded = !headApplicantsExpanded; renderHeadDashboard(); });
document.getElementById('headViewScheduleBtn')?.addEventListener('click', () => {
  const list = document.createElement('div');
  list.className = 'head-next-list';
  renderInterviewRows(list, upcomingInterviews(state.applications), appId => {
    dialog.close();
    openReviewModal(appId);
  });
  const dialog = window.MiuUI.openListDialog('Interview schedule', state.clubAccount?.name || '', list);
});

document.getElementById('applicantSearchFilter')?.addEventListener('input', renderHeadDashboard);
document.getElementById('applicantStatusFilter')?.addEventListener('change', renderHeadDashboard);
document.getElementById('applicantCommitteeFilter')?.addEventListener('change', renderHeadDashboard);

async function deleteApplication(appId) {
  const response = await fetch(`/api/applications/${appId}`, { method: 'DELETE' });
  if (!response.ok) {
    window.alert('Could not delete this application.');
    return;
  }

  await loadApplications();
}

async function openReviewModal(appId) {
  const app = state.applications.find((item) => item.id === appId);
  if (!app) return;

  state.selectedApplication = app;
  reviewModal.dataset.reviewMode = app.interviewed ? 'preview' : 'interview';
  reviewModal.querySelector('.modal-header h3').textContent = app.interviewed ? 'Interview Preview' : 'Applicant Interview';
  if (state.pendingInterviewPhotoPreview) URL.revokeObjectURL(state.pendingInterviewPhotoPreview);
  state.pendingInterviewPhotoPreview = '';
  state.pendingInterviewPhoto = '';
  document.getElementById('modalPhoto').value = '';
  modalName.textContent = app.studentName;
  modalEmail.textContent = app.email;
  modalAge.value = (window.MiuStudentFields?.displayAge(app.age) ?? app.age) || '';
  modalMotivation.value = app.motivation || '';
  modalNotes.value = app.notes || '';
  modalRating.value = String(app.rating || 4);
  document.getElementById('modalInterviewFeedback').textContent = '';
  photoName.textContent = app.photo ? 'Uploaded' : 'No file chosen';
  modalApplicantPhoto.classList.toggle('hidden', !app.photo);
  modalApplicantAvatar.classList.toggle('hidden', Boolean(app.photo));
  if (app.photo) modalApplicantPhoto.src = app.photo;
  const answers = Array.isArray(app.answers) ? app.answers.filter((answer) => answer.value) : [];
  modalCustomAnswers.innerHTML = answers.map((answer) => `
    <div class="review-answer">
      <strong>${escapeHtml(answer.label)}</strong>
      <p>${escapeHtml(answer.value)}</p>
    </div>
  `).join('');
  modalCustomAnswers.classList.toggle('hidden', answers.length === 0);

  const reviewButton = document.getElementById('saveReviewBtn');
  reviewButton.disabled = true;
  state.reviewInterviewSections = [];
  document.getElementById('modalInterviewQuestions').replaceChildren();
  document.getElementById('modalInterviewFeedback').textContent = 'Loading interview questions...';
  reviewModal.classList.remove('hidden');
  try {
    const response = await fetch('/api/club/interview-form', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not load interview questions.');
    if (state.selectedApplication?.id !== appId) return;
    state.reviewInterviewSections = result.sections || [];
    renderInterviewReviewQuestions(app);
    document.getElementById('modalInterviewFeedback').textContent = '';
    reviewButton.disabled = false;
  } catch (error) {
    document.getElementById('modalInterviewFeedback').textContent = error.message + ' Close and reopen this interview to retry.';
    return;
  }

  reviewModal.querySelector('.modal-card').scrollTop = 0;
  reviewModal.classList.remove('hidden');
}

function getInterviewScope() {
  return state.clubAccount?.role === 'head' ? state.clubAccount.committee : '__president__';
}

function renderInterviewReviewQuestions(app) {
  const container = document.getElementById('modalInterviewQuestions');
  const evaluation = (app.interviewEvaluations || []).find((item) => item.scope === getInterviewScope());
  const previousAnswers = new Map((evaluation?.answers || []).map((answer) => [answer.key, answer.value]));

  container.innerHTML = (state.reviewInterviewSections || []).map((section) => `
    <section class="modal-interview-section">
      <h4>${escapeHtml(section.title)}</h4>
      <div class="form-row modal-interview-question-grid">
      ${section.questions.map((question) => {
        const value = previousAnswers.get(question.key) || '';
        const required = question.required ? 'required' : '';
        let control;
        if (question.type === 'select') {
          control = `<select data-interview-answer="${escapeHtml(question.key)}" ${required}>
            <option value="">Choose an answer</option>
            ${question.options.map((option) => `<option value="${escapeHtml(option)}" ${value === option ? 'selected' : ''}>${escapeHtml(option)}</option>`).join('')}
          </select>`;
        } else if (question.type === 'textarea') {
          control = `<textarea data-interview-answer="${escapeHtml(question.key)}" rows="3" ${required}>${escapeHtml(value)}</textarea>`;
        } else {
          control = `<input type="text" data-interview-answer="${escapeHtml(question.key)}" value="${escapeHtml(value)}" ${required} />`;
        }
        return `<div class="modal-field"><label>${escapeHtml(question.label)}${question.required ? ' *' : ''}</label>${control}</div>`;
      }).join('')}
      </div>
    </section>
  `).join('');
  const saved = evaluation?.answers || [];
  const history = evaluation?.history || [];
  if (saved.length || history.length) {
    const answersHtml = answers => answers.map(answer => '<div class="review-answer"><strong>' + escapeHtml(answer.label) + '</strong><p>' + escapeHtml(answer.value || 'No answer') + '</p></div>').join('');
    container.innerHTML += '<details class="modal-interview-section"><summary>Previously saved interview answers</summary>' + answersHtml(saved)
      + history.map((entry, index) => '<details><summary>Earlier save ' + (index + 1) + '</summary>' + answersHtml(entry.answers || []) + '</details>').join('') + '</details>';
  }
  container.classList.toggle('hidden', !container.innerHTML.trim());
}

function collectInterviewReviewAnswers() {
  const answers = [];
  for (const section of (state.reviewInterviewSections || [])) {
    for (const question of section.questions) {
      const input = document.querySelector(`#modalInterviewQuestions [data-interview-answer="${CSS.escape(question.key)}"]`);
      const value = input?.value.trim() || '';
      if (question.required && !value) {
        document.getElementById('modalInterviewFeedback').textContent = `Answer “${question.label}” before saving.`;
        input?.focus();
        return null;
      }
      answers.push({ key: question.key, label: question.label, value });
    }
  }
  document.getElementById('modalInterviewFeedback').textContent = '';
  return answers;
}

async function loadCommitteeHeads() {
  const [response] = await Promise.all([
    fetch('/api/club/heads'),
    loadCommitteeAvailability()
  ]);
  if (!response.ok) throw new Error('Could not load committee heads.');
  const heads = await response.json();
  window.dashboardUnread?.update('committeeHeads', heads.map((head) => `${head.committee}:${head.email}`));
  document.getElementById('committeeHeadCount').textContent = `${heads.length} ${heads.length === 1 ? 'head' : 'heads'}`;
  committeeHeadList.replaceChildren();
  if (!heads.length) {
    const empty = document.createElement('p');
    empty.className = 'committee-head-empty';
    empty.textContent = 'No committee heads have been added yet.';
    committeeHeadList.append(empty);
    return;
  }
  for (const head of heads) {
    const row = document.createElement('div');
    row.className = 'committee-head-row';
    const details = document.createElement('div');
    details.className = 'committee-head-details';
    const committee = document.createElement('strong');
    committee.textContent = `${head.committee} Head`;
    const email = document.createElement('span');
    email.textContent = head.email;
    details.append(committee, email);
    const actions = document.createElement('div');
    actions.className = 'committee-head-actions';
    const editButton = document.createElement('button');
    editButton.className = 'secondary-btn';
    editButton.type = 'button';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => editCommitteeHead(head, row));
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => deleteCommitteeHead(head));
    actions.append(editButton, deleteButton);
    row.append(details, actions);
    committeeHeadList.append(row);
  }
}

async function loadCommitteeAvailability() {
  const list = document.getElementById('presidentCommitteeAvailability');
  const feedback = document.getElementById('committeeAvailabilityFeedback');
  if (!list || !feedback) return;
  list.replaceChildren();
  feedback.textContent = 'Loading committee availability…';
  feedback.classList.remove('is-error');
  try {
    const response = await fetch('/api/club/committee-availability', { cache: 'no-store' });
    const committees = await response.json();
    if (!response.ok) throw new Error(committees.message || 'Could not load committee availability.');
    if (!committees.length) {
      const empty = document.createElement('p');
      empty.className = 'committee-head-empty';
      empty.textContent = 'Create a committee head to add a committee to the application form.';
      list.append(empty);
    }
    committees.forEach(({ committee, status }) => {
      const row = document.createElement('label');
      row.className = 'committee-availability-row';
      const name = document.createElement('strong');
      name.textContent = committee;
      const select = document.createElement('select');
      select.dataset.committee = committee;
      [['open', 'Open'], ['full', 'Full'], ['closed', 'Closed']].forEach(([value, label]) => {
        select.add(new Option(label, value, false, value === status));
      });
      row.append(name, select);
      list.append(row);
    });
    feedback.textContent = '';
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add('is-error');
  }
}

document.getElementById('saveCommitteeAvailabilityBtn')?.addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const feedback = document.getElementById('committeeAvailabilityFeedback');
  button.disabled = true;
  feedback.textContent = '';
  feedback.classList.remove('is-error');
  try {
    const committees = [...document.querySelectorAll('#presidentCommitteeAvailability select[data-committee]')]
      .map((select) => ({ committee: select.dataset.committee, status: select.value }));
    const response = await fetch('/api/club/committee-availability', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ committees })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not save committee availability.');
    feedback.textContent = 'Committee availability saved.';
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add('is-error');
  } finally {
    button.disabled = false;
  }
});

let clubMembersLoadedAt = 0;
let clubMembersRequestPending = false;
let directMemberInterviewSections = [];
let directMemberInterviewLoaded = false;
let directMemberInterviewRequestPending = false;

function renderDirectMemberInterviewQuestions() {
  const container = document.getElementById('directMemberInterviewQuestions');
  if (!container) return;
  const questions = directMemberInterviewSections.flatMap(section => section.questions || []);
  if (!questions.length) {
    container.innerHTML = '<p class="member-interview-empty">No interview questions are configured for this club yet.</p>';
    return;
  }
  container.innerHTML = directMemberInterviewSections.map(section => `
    <section class="modal-interview-section">
      <h4>${escapeHtml(section.title)}</h4>
      <div class="form-row modal-interview-question-grid">
        ${(section.questions || []).map(question => {
          const required = question.required ? 'required' : '';
          const control = question.type === 'select'
            ? `<select data-direct-member-interview-answer="${escapeHtml(question.key)}" ${required}><option value="">Choose an answer</option>${(question.options || []).map(option => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}</select>`
            : question.type === 'textarea'
              ? `<textarea data-direct-member-interview-answer="${escapeHtml(question.key)}" rows="3" maxlength="2000" ${required}></textarea>`
              : `<input type="text" data-direct-member-interview-answer="${escapeHtml(question.key)}" maxlength="2000" ${required} />`;
          return `<div class="modal-field"><label>${escapeHtml(question.label)}${question.required ? ' *' : ''}</label>${control}</div>`;
        }).join('')}
      </div>
    </section>`).join('');
}

async function loadDirectMemberInterviewQuestions() {
  if (directMemberInterviewLoaded || directMemberInterviewRequestPending) return;
  directMemberInterviewRequestPending = true;
  const submitButton = document.querySelector('#clubMemberForm button[type="submit"]');
  if (submitButton) submitButton.disabled = true;
  const container = document.getElementById('directMemberInterviewQuestions');
  if (container) container.textContent = 'Loading interview questions…';
  try {
    const response = await fetch('/api/club/interview-form', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not load interview questions.');
    directMemberInterviewSections = Array.isArray(result.sections) ? result.sections : [];
    directMemberInterviewLoaded = true;
    renderDirectMemberInterviewQuestions();
  } catch (error) {
    if (container) {
      container.replaceChildren();
      const message = document.createElement('p');
      message.className = 'member-interview-empty is-error';
      message.textContent = error.message;
      container.append(message);
    }
  } finally {
    directMemberInterviewRequestPending = false;
    if (submitButton) submitButton.disabled = !directMemberInterviewLoaded;
  }
}

const normalizeMemberSearch = (text) => String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
// Every typed word must appear somewhere in the member's name, email, ID, committee, position, major or phone.
function applyMemberSearch() {
  const input = document.getElementById('memberSearchInput');
  const status = document.getElementById('memberSearchStatus');
  const clear = document.getElementById('memberSearchClear');
  const cards = [...document.querySelectorAll('#clubMemberList .member-roster-card')];
  if (!input || !status) return;
  const terms = normalizeMemberSearch(input.value).split(' ').filter(Boolean);
  let shown = 0;
  cards.forEach((card) => {
    const match = terms.every((term) => (card.dataset.memberSearch || '').includes(term));
    card.hidden = !match;
    if (match) shown++;
  });
  if (clear) clear.hidden = !input.value;
  status.hidden = !terms.length;
  status.classList.toggle('is-empty', Boolean(terms.length) && shown === 0);
  status.textContent = !terms.length ? ''
    : shown ? `${shown} of ${cards.length} member${cards.length === 1 ? '' : 's'} match`
      : `No members match “${input.value.trim()}”. Try a name, email or committee.`;
}
const memberSearchInput = document.getElementById('memberSearchInput');
if (memberSearchInput) {
  const fullHint = memberSearchInput.placeholder;
  const narrow = window.matchMedia('(max-width: 700px)');
  const fitHint = () => { memberSearchInput.placeholder = narrow.matches ? 'Search members' : fullHint; };
  narrow.addEventListener('change', fitHint);
  fitHint();
}
memberSearchInput?.addEventListener('input', applyMemberSearch);
memberSearchInput?.addEventListener('keydown', (event) => {
  // Esc clears the search first; a second Esc closes the window as usual.
  if (event.key !== 'Escape' || !memberSearchInput.value) return;
  event.preventDefault();
  event.stopPropagation();
  memberSearchInput.value = '';
  applyMemberSearch();
});
document.getElementById('memberSearchClear')?.addEventListener('click', () => {
  memberSearchInput.value = '';
  applyMemberSearch();
  memberSearchInput.focus();
});

async function loadClubMembers(force = false) {
  if (clubMembersRequestPending) return;
  if (!force && clubMembersLoadedAt && Date.now() - clubMembersLoadedAt < 25_000) return;
  clubMembersRequestPending = true;
  const list = document.getElementById('clubMemberList');
  const count = document.getElementById('memberRosterCount');
  const committeeSelect = document.getElementById('clubMemberCommittee');
  if (!list || !count || !committeeSelect) { clubMembersRequestPending = false; return; }
  list.replaceChildren();
  count.textContent = 'Loading members…';
  try {
    const response = await fetch('/api/club/members');
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not load club members.');
    const members = Array.isArray(data.members) ? data.members : [];
    window.dashboardUnread?.update('clubMembers', members.map((member) => `${member.createdAt || `${member.name}:${member.committee}:${member.position}`}`));
    const committees = Array.isArray(data.committees) ? data.committees : [];
    // The club's committees and badge names, offered when adding a member or editing a badge.
    clubMemberOptions = { committees, badges: Array.isArray(data.badges) ? data.badges : ['Member'], canManage: data.canManage === true };
    const badgeList = document.getElementById('clubBadgeOptions');
    if (badgeList) badgeList.replaceChildren(...clubMemberOptions.badges.map(name => new Option(name)));
    const importButton = document.getElementById('importMembersExcelBtn');
    if (importButton) importButton.hidden = !clubMemberOptions.canManage;
    count.textContent = state.clubAccount?.role === 'head'
      ? `${members.length} members in ${data.committee || state.clubAccount.committee}`
      : `${members.length} listed · ${Number(data.totalCount) || 0} total club members`;
    const selectedCommittee = committeeSelect.value;
    committeeSelect.replaceChildren(new Option('Choose a committee', ''));
    committees.forEach((committee) => committeeSelect.add(new Option(committee, committee)));
    if (committees.includes(selectedCommittee)) committeeSelect.value = selectedCommittee;
    document.getElementById('showMemberFormBtn').disabled = committees.length === 0;
    const excelButton = document.getElementById('downloadMembersExcelBtn');
    if (excelButton) excelButton.hidden = state.clubAccount?.role !== 'president';
    if (!committees.length && state.clubAccount?.role !== 'head') {
      const noCommittees = document.createElement('p');
      noCommittees.className = 'member-roster-empty';
      noCommittees.textContent = 'No members yet. Add a member with their MIU email.';
      list.append(noCommittees);
    } else if (!members.length) {
      const empty = document.createElement('p');
      empty.className = 'member-roster-empty';
      empty.textContent = state.clubAccount?.role === 'head'
        ? `No accepted applicants or listed members are available for ${data.committee || state.clubAccount.committee} yet.`
        : `The club profile tracks ${Number(data.totalCount) || 0} members, but does not have individual names yet. Add a member to start the named roster.`;
      list.append(empty);
    }
    const memberSearch = document.getElementById('memberSearch');
    if (memberSearch) memberSearch.hidden = members.length === 0;
    members.forEach((member) => {
      const card = document.createElement('article');
      card.className = 'member-roster-card';
      card.dataset.memberSearch = normalizeMemberSearch([member.name, member.email, member.universityId, member.committee,
        member.position, member.major, member.phone].filter(Boolean).join(' '));
      const details = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = member.name;
      const meta = document.createElement('p');
      meta.textContent = `${member.committee} · ${member.position}`;
      const type = document.createElement('span');
      type.className = 'member-type-pill';
      type.textContent = member.source === 'accepted-application'
        ? 'Accepted applicant'
        : member.memberType === 'senior' ? 'Senior member' : 'New member';
      details.append(name, meta);
      const interviewAnswers = Array.isArray(member.interviewAnswers) ? member.interviewAnswers : [];
      if (member.universityId || member.major || member.phone || member.age || member.motivation || interviewAnswers.length || member.interviewNotes || member.interviewRating) {
        const disclosure = document.createElement('details');
        disclosure.className = 'member-intake-details';
        const summary = document.createElement('summary');
        summary.textContent = 'Student and interview details';
        disclosure.append(summary);
        const profile = document.createElement('p');
        profile.textContent = [member.universityId && `MIU ID: ${window.MiuStudentFields?.displayMiuId(member.universityId, member.email) ?? member.universityId}`, member.major && `Major: ${member.major}`, member.phone && `Phone: ${member.phone}`, member.age && `Age: ${member.age}`].filter(Boolean).join(' · ');
        if (profile.textContent) disclosure.append(profile);
        if (member.motivation) {
          const motivation = document.createElement('p');
          motivation.textContent = `Motivation: ${member.motivation}`;
          disclosure.append(motivation);
        }
        interviewAnswers.forEach(answer => {
          const response = document.createElement('p');
          response.textContent = `${answer.label || 'Interview answer'}: ${answer.value || '—'}`;
          disclosure.append(response);
        });
        if (member.interviewNotes) {
          const notes = document.createElement('p');
          notes.textContent = `Interview notes: ${member.interviewNotes}`;
          disclosure.append(notes);
        }
        if (member.interviewRating) {
          const rating = document.createElement('p');
          rating.textContent = `Interview rating: ${member.interviewRating}/5`;
          disclosure.append(rating);
        }
        details.append(disclosure);
      }
      const actions = document.createElement('div');
      actions.className = 'member-roster-actions';
      actions.append(type);
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'secondary-btn member-role-edit-btn';
      editButton.textContent = 'Edit badge';
      editButton.setAttribute('aria-label', `Edit ${member.name}’s committee and badge`);
      editButton.addEventListener('click', () => showMemberRoleEditor(card, member));
      actions.append(editButton);
      if (state.clubAccount?.role === 'president') {
        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'delete-btn member-role-edit-btn';
        removeButton.textContent = 'Remove member';
        removeButton.setAttribute('aria-label', `Remove ${member.name} from this club`);
        removeButton.addEventListener('click', () => showMemberRemovalConfirmation(card, member));
        actions.append(removeButton);
      }
      card.append(details, actions);
      list.append(card);
    });
    applyMemberSearch();
    clubMembersLoadedAt = Date.now();
    const note = document.getElementById('clubMemberCountNote');
      if (note) note.textContent = state.clubAccount?.role === 'head'
        ? `${members.length} members in ${data.committee || state.clubAccount.committee}`
        : `${Number(data.totalCount) || 0} club members · ${members.length} named profiles`;
  } catch (error) {
    clubMembersLoadedAt = 0;
    count.textContent = 'Members could not be loaded';
    const message = document.createElement('p');
    message.className = 'member-roster-empty';
    message.textContent = error.message;
    list.append(message);
  }
  clubMembersRequestPending = false;
}

function showMemberRemovalConfirmation(card, member) {
  const form = document.createElement('form');
  form.className = 'member-removal-confirmation';
  const message = document.createElement('p');
  message.textContent = `Remove ${member.name} from this club? Their account and history will be kept. Their membership will be marked removed.`;
  const actions = document.createElement('div');
  actions.className = 'member-role-edit-actions';
  const confirm = document.createElement('button');
  confirm.type = 'submit';
  confirm.className = 'delete-btn';
  confirm.textContent = 'Confirm removal';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary-btn';
  cancel.textContent = 'Cancel';
  const original = [...card.childNodes];
  cancel.addEventListener('click', () => {
    card.replaceChildren(...original);
    card.querySelector('.delete-btn')?.focus();
  });
  const feedback = document.createElement('p');
  feedback.className = 'member-role-edit-error';
  feedback.setAttribute('role', 'alert');
  actions.append(confirm, cancel);
  form.append(message, actions, feedback);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (confirm.disabled) return;
    confirm.disabled = cancel.disabled = true;
    feedback.textContent = '';
    confirm.textContent = 'Removing…';
    try {
      const response = await fetch(`/api/club/members/${encodeURIComponent(member.id)}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not remove this member.');
      clubMembersLoadedAt = 0;
      await loadClubMembers(true);
    } catch (error) {
      feedback.textContent = error.message;
      confirm.textContent = 'Confirm removal';
      confirm.disabled = cancel.disabled = false;
    }
  });
  card.replaceChildren(form);
  cancel.focus();
}

let clubMemberOptions = { committees: [], badges: ['Member'], canManage: false };

// Badge editor: the club's owners choose the committee and the badge; a committee head edits the badge only.
// Badge names come from the club's own badges, so a new one reads like the rest of the club.
function showMemberRoleEditor(card, member) {
  const form = document.createElement('form');
  form.className = 'member-role-edit-form';
  let committeeSelect = null;
  const committeeLabel = document.createElement('label');
  if (clubMemberOptions.canManage && clubMemberOptions.committees.length) {
    committeeLabel.textContent = 'Committee';
    committeeSelect = document.createElement('select');
    committeeSelect.name = 'committee';
    const names = [...new Set([member.committee, ...clubMemberOptions.committees].filter(Boolean))];
    names.forEach(name => committeeSelect.add(new Option(name, name)));
    committeeSelect.value = member.committee || names[0] || '';
    committeeLabel.append(committeeSelect);
  }
  const positionLabel = document.createElement('label');
  positionLabel.textContent = 'Badge';
  const positionInput = document.createElement('input');
  positionInput.name = 'position';
  positionInput.maxLength = 100;
  positionInput.required = true;
  positionInput.value = member.position || 'Member';
  positionInput.setAttribute('list', 'clubBadgeOptions');
  positionLabel.append(positionInput);
  const levelLabel = document.createElement('label');
  levelLabel.textContent = 'Member level';
  const levelSelect = document.createElement('select');
  levelSelect.name = 'memberType';
  levelSelect.add(new Option('New member', 'new'));
  levelSelect.add(new Option('Senior member', 'senior'));
  levelSelect.value = member.memberType === 'senior' ? 'senior' : 'new';
  levelLabel.append(levelSelect);
  const actions = document.createElement('div');
  actions.className = 'member-role-edit-actions';
  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'primary-btn';
  save.textContent = 'Save';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary-btn';
  cancel.textContent = 'Cancel';
  cancel.addEventListener('click', () => loadClubMembers(true));
  actions.append(save, cancel);
  form.append(...(committeeSelect ? [committeeLabel] : []), positionLabel, levelLabel, actions);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    save.disabled = true;
    try {
      const response = await fetch(`/api/club/members/${encodeURIComponent(member.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position: positionInput.value, memberType: levelSelect.value, ...(committeeSelect && committeeSelect.value !== member.committee ? { committee: committeeSelect.value } : {}) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not update this member.');
      await loadClubMembers(true);
    } catch (error) {
      let feedback = card.querySelector('.member-role-edit-error');
      if (!feedback) {
        feedback = document.createElement('p');
        feedback.className = 'member-role-edit-error';
        form.append(feedback);
      }
      feedback.textContent = error.message;
      save.disabled = false;
    }
  });
  card.replaceChildren(form);
  positionInput.focus();
}

const memberManagerDialog = document.getElementById('memberManagerDialog');
document.getElementById('openMemberManagerBtn')?.addEventListener('click', () => {
  const isHead = state.clubAccount?.role === 'head';
  const dialog = document.getElementById('memberManagerDialog');
  const heading = document.getElementById('memberManagerTitle');
  const eyebrow = dialog?.querySelector('.admin-eyebrow');
  const description = dialog?.querySelector('.member-dialog-header p');
  const addButton = document.getElementById('showMemberFormBtn');
  if (heading) heading.textContent = isHead ? `${state.clubAccount.committee} members` : 'Club members';
  if (eyebrow) eyebrow.textContent = isHead ? 'COMMITTEE DASHBOARD' : 'PRESIDENT DASHBOARD';
  if (description) description.textContent = isHead
    ? 'Accepted applicants and listed members in your committee.'
    : 'Add each member’s MIU email so they can receive committee tasks in their student dashboard.';
  addButton?.classList.toggle('hidden', isHead);
  document.getElementById('clubMemberForm')?.classList.add('hidden');
  document.getElementById('clubMemberFeedback')?.classList.toggle('hidden', isHead);
  document.querySelector('.member-dialog-toolbar')?.classList.toggle('head-member-toolbar', isHead);
  dialog?.showModal();
  loadDirectMemberInterviewQuestions();
  loadClubMembers();
});
document.getElementById('closeMemberManagerBtn')?.addEventListener('click', () => memberManagerDialog?.close());
const membersExcelButton = document.getElementById('downloadMembersExcelBtn');
membersExcelButton?.addEventListener('click', async () => {
  const label = membersExcelButton.textContent;
  membersExcelButton.disabled = true;
  membersExcelButton.textContent = 'Preparing Excel…';
  try {
    const response = await fetch('/api/club/members.xlsx', { credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || 'Could not create the members Excel file.');
    const name = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') || '')?.[1] || 'club-members.xlsx';
    const url = URL.createObjectURL(await response.blob());
    const link = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch (error) {
    window.alert(error.message);
  } finally {
    membersExcelButton.disabled = false;
    membersExcelButton.textContent = label;
  }
});
// The club's owners import many members at once: the admin's uploader (template, preview, confirm), limited to
// their own club. Its scripts load only when it is opened.
const loadScriptOnce = src => new Promise((resolve, reject) => {
  if (document.querySelector(`script[data-lazy-src="${src}"]`)) { resolve(); return; }
  const script = Object.assign(document.createElement('script'), { src, async: true });
  script.dataset.lazySrc = src;
  script.onload = () => resolve();
  script.onerror = () => reject(new Error('The Excel importer could not be loaded. Check your connection and try again.'));
  document.head.append(script);
});
document.getElementById('importMembersExcelBtn')?.addEventListener('click', async () => {
  const host = document.getElementById('clubMemberImport');
  host.hidden = !host.hidden;
  if (host.hidden) return;
  document.getElementById('clubMemberForm')?.classList.add('hidden');
  host.textContent = 'Loading the Excel importer…';
  try {
    await loadScriptOnce('/assets/js/import-templates.js?v=20261201owner1');
    await loadScriptOnce('/assets/js/pages/admin-member-import.js?v=20261201owner2');
    const request = async (url, options = {}) => {
      const response = await fetch(url, { ...options, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'The members file could not be checked.');
      return data;
    };
    window.mountAdminMemberImport({
      request, escape: escapeHtml, host, endpoint: '/api/club/members/import',
      clubName: document.getElementById('clubDashboardName')?.textContent.trim() || 'your club',
      refresh: () => { clubMembersLoadedAt = 0; return loadClubMembers(true); }
    });
  } catch (error) {
    host.textContent = error.message;
  }
});
document.getElementById('showMemberFormBtn')?.addEventListener('click', () => {
  document.getElementById('clubMemberImport')?.setAttribute('hidden', '');
  const form = document.getElementById('clubMemberForm');
  form.classList.toggle('hidden');
  if (!form.classList.contains('hidden')) form.querySelector('[name="name"]')?.focus();
});
document.getElementById('cancelMemberFormBtn')?.addEventListener('click', () => {
  document.getElementById('clubMemberForm')?.classList.add('hidden');
});
document.getElementById('clubMemberCommittee')?.addEventListener('change', (event) => {
  const position = document.getElementById('clubMemberPosition');
  position.placeholder = event.currentTarget.value ? `Position in ${event.currentTarget.value}` : 'Enter their committee position';
});
document.getElementById('clubMemberForm')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.saving === 'true' || !directMemberInterviewLoaded) return;
  form.dataset.saving = 'true';
  const feedback = document.getElementById('clubMemberFeedback');
  feedback.textContent = '';
  feedback.classList.remove('is-error');
  const submitButton = form.querySelector('button[type="submit"]');
  const originalSubmitText = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = 'Adding member…';
  const formData = new FormData(form);
  const interviewAnswers = [...form.querySelectorAll('[data-direct-member-interview-answer]')].map(input => ({
    key: input.dataset.directMemberInterviewAnswer,
    value: input.value
  }));
  try {
    const response = await fetch('/api/club/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formData.get('name'),
        email: formData.get('email'),
        universityId: formData.get('universityId'),
        major: formData.get('major'),
        phone: formData.get('phone'),
        age: formData.get('age'),
        motivation: formData.get('motivation'),
        committee: formData.get('committee'),
        position: formData.get('position'),
        memberType: formData.get('memberType'),
        interviewAnswers,
        interviewNotes: formData.get('interviewNotes'),
        interviewRating: formData.get('interviewRating')
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not add this member.');
    form.reset();
    form.classList.add('hidden');
    document.getElementById('clubMemberPosition').placeholder = 'Enter their committee position';
    feedback.textContent = `${result.member.name} was added to ${result.member.committee} as ${result.member.position}. The club now shows on their dashboard when they sign in with ${result.member.email}.`;
    await loadClubMembers(true);
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add('is-error');
  } finally {
    form.dataset.saving = 'false';
    submitButton.disabled = false;
    submitButton.textContent = originalSubmitText;
  }
});

function editCommitteeHead(head, row) {
  const form = document.createElement('form');
  form.className = 'committee-head-edit-form';
  const fields = [
    { label: 'Committee', name: 'committee', type: 'text', value: head.committee },
    { label: 'Head MIU Google email', name: 'email', type: 'email', value: head.email }
  ];
  for (const field of fields) {
    const label = document.createElement('label');
    label.textContent = field.label;
    const input = document.createElement('input');
    input.name = field.name;
    input.type = field.type;
    input.value = field.value;
    if (field.name === 'committee') input.maxLength = 100;
    if (field.name === 'email') input.maxLength = 254;
    input.required = true;
    label.append(input);
    form.append(label);
  }
  const actions = document.createElement('div');
  actions.className = 'committee-head-edit-actions';
  const saveButton = document.createElement('button');
  saveButton.className = 'primary-btn';
  saveButton.type = 'submit';
  saveButton.textContent = 'Save changes';
  const cancelButton = document.createElement('button');
  cancelButton.className = 'secondary-btn';
  cancelButton.type = 'button';
  cancelButton.textContent = 'Cancel';
  cancelButton.addEventListener('click', () => loadCommitteeHeads());
  actions.append(saveButton, cancelButton);
  form.append(actions);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    try {
      const response = await fetch(`/api/club/heads/${encodeURIComponent(head.email)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          committee: formData.get('committee'),
          email: formData.get('email')
        })
      });
      const result = response.status === 204 ? {} : await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not update this head.');
      committeeHeadFeedback.textContent = formData.get('committee') !== head.committee
        ? 'Head account updated; existing applications moved to the new committee.'
        : 'Head account updated.';
      committeeHeadFeedback.classList.remove('is-error');
      await loadCommitteeHeads();
    } catch (error) {
      committeeHeadFeedback.textContent = error.message;
      committeeHeadFeedback.classList.add('is-error');
    }
  });
  row.replaceWith(form);
}

async function deleteCommitteeHead(head) {
  if (!window.confirm(`Delete the ${head.committee} head account (${head.email})?`)) return;
  try {
    const response = await fetch(`/api/club/heads/${encodeURIComponent(head.email)}`, { method: 'DELETE' });
    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.message || 'Could not delete this head.');
    }
    committeeHeadFeedback.textContent = 'Head account deleted. Existing applications remain with the club.';
    committeeHeadFeedback.classList.remove('is-error');
    await loadCommitteeHeads();
  } catch (error) {
    committeeHeadFeedback.textContent = error.message;
    committeeHeadFeedback.classList.add('is-error');
  }
}

async function loadApplicationCommittees(clubId) {
  applicationCommitteeInput.replaceChildren(new Option('Loading committees…', ''));
  applicationCommitteeInput.disabled = true;
  applicationForm.querySelector('[type="submit"]').disabled = true;
  try {
    const response = await fetch(`/api/clubs/${clubId}/application-committees`, { cache: 'no-store' });
    const committees = await response.json();
    if (!response.ok) throw new Error(committees.message || 'Could not load this club’s committees.');
    applicationCommitteeInput.replaceChildren(new Option('Choose a committee', ''));
    for (const committee of committees) {
      const option = new Option(committee.label || committee.committee, committee.committee);
      option.disabled = committee.selectable !== true;
      applicationCommitteeInput.add(option);
    }
    const hasOpenCommittees = committees.some((committee) => committee.selectable === true);
    applicationCommitteeInput.disabled = committees.length === 0;
    applicationForm.querySelector('[type="submit"]').disabled = !hasOpenCommittees;
    if (!committees.length) {
      applicationFeedback.textContent = 'This club has not added committee heads yet, so applications are not open.';
      applicationFeedback.classList.add('is-error');
    } else if (!hasOpenCommittees) {
      applicationFeedback.textContent = 'All committees are currently full or closed.';
      applicationFeedback.classList.add('is-error');
    }
  } catch (error) {
    applicationCommitteeInput.replaceChildren(new Option('Committees could not be loaded', ''));
    applicationFeedback.textContent = error.message;
    applicationFeedback.classList.add('is-error');
  }
}

closeModalBtn.addEventListener('click', () => {
  reviewModal.classList.add('hidden');
});

document.getElementById('saveReviewBtn').addEventListener('click', async () => {
  await saveInterviewReview();
});

document.getElementById('myFormsButton')?.addEventListener('click', () => {});
document.getElementById('myFormsBackHomeBtn').addEventListener('click', returnToPreviousAppView);
function setStudentDashboardSection(sectionName, { updateUrl = true } = {}) {
  // The dashboard opens on My Profile; the old Overview panel is no longer shown (old links land on the profile).
  const section = ['profile', 'clubs', 'applications', 'attendance', 'my-attendance'].includes(sectionName) ? sectionName : 'profile';
  document.querySelectorAll('[data-student-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.studentPanel !== section;
  });
  document.querySelectorAll('.student-dashboard-nav [data-student-section]').forEach((button) => {
    const active = button.dataset.studentSection === section;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  void window.loadMemberAttendanceAssignments?.();
  if (section === 'profile') void window.loadStudentProfileView?.();
  if (section === 'my-attendance' || section === 'profile') void loadMyAttendance();
  void loadStudentClubs(section === 'clubs');
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set('myForms', '1');
    if (section === 'profile') url.searchParams.delete('section');
    else url.searchParams.set('section', section === 'applications' ? 'forms' : section);
    url.hash = '';
    window.history.replaceState({}, '', url);
  }
}
window.setStudentDashboardSection = setStudentDashboardSection;

// "My clubs": the clubs whose member list includes the signed-in student.
let studentClubsLoaded = null;
async function loadStudentClubs(force = false) {
  const list = document.getElementById('studentClubsList');
  if (!list || (studentClubsLoaded && !force)) return;
  studentClubsLoaded = true;
  const setCount = (value) => ['studentSidebarClubCount', 'studentDashboardClubCount', 'studentProfileClubCount'].forEach((id) => { const node = document.getElementById(id); if (node) node.textContent = value; });
  let clubs;
  try {
    const response = await fetch('/api/student/my-clubs', { cache: 'no-store' });
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || 'Your clubs could not be loaded.');
    clubs = (await response.json()).clubs || [];
  } catch (error) {
    studentClubsLoaded = null;
    list.innerHTML = `<p class="member-assignment-empty">${escapeHtml(error.message || 'Your clubs could not be loaded.')}</p>`;
    return;
  }
  setCount(String(clubs.length));
  const cards = clubs.map((club) => `
    <button type="button" class="student-club-card" data-open-club="${escapeHtml(String(club.id))}">
      <img src="${escapeHtml(club.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png')}" alt="" loading="lazy" decoding="async">
      <span class="student-club-copy">
        <strong>${escapeHtml(club.name)}</strong>
        <span>${escapeHtml([club.committee, club.position].filter(Boolean).join(' · ') || 'Member')}</span>
        ${club.memberType === 'senior' ? '<span class="student-club-tag">Senior member</span>' : ''}
      </span>
      <span class="student-club-open" aria-hidden="true">›</span>
    </button>`);
  list.innerHTML = clubs.length ? cards.join('')
    : '<p class="member-assignment-empty">You are not on any club member list yet. When a club accepts you, it will appear here. <a href="/?explore=clubs#clubGrid">Explore clubs →</a></p>';
  const preview = document.getElementById('studentClubsPreview');
  const previewList = document.getElementById('studentClubsPreviewList');
  if (preview && previewList) {
    preview.hidden = !cards.length;
    previewList.innerHTML = cards[0] || '';
  }
  for (const container of [list, previewList]) {
    container?.querySelectorAll('[data-open-club]').forEach((card) => card.addEventListener('click', () => openClubDetail(Number(card.dataset.openClub))));
  }
  renderStudentNextEvent(clubs);
}
window.loadStudentClubs = loadStudentClubs;

function renderStudentNextEvent(clubs) {
  const preview = document.getElementById('studentNextEvent');
  const button = document.getElementById('studentNextEventButton');
  if (!preview || !button) return;
  const membership = new Set(clubs.map((club) => Number(club.id)));
  const today = startOfLocalDay(new Date());
  const next = getAllEvents()
    .filter(event => membership.has(Number(event.clubId)) && parseEventDate(event.date) >= today && !eventIsOver(event))
    .sort((left, right) => left.date.localeCompare(right.date) || String(left.time || '').localeCompare(String(right.time || '')))[0];
  preview.hidden = !next;
  if (!next) return;
  const image = next.image || next.clubImage;
  const date = parseEventDate(next.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const details = [date, next.time && (window.formatSiteTime?.(next.time) || next.time), next.location].filter(Boolean).join(' · ');
  button.innerHTML = `${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async" />` : ''}
    <span class="miu-featured-copy"><strong>${escapeHtml(next.title || 'Event')}</strong><span>${escapeHtml(next.clubName)}</span><span>${escapeHtml(details)}</span></span>
    <span class="miu-featured-arrow" aria-hidden="true">›</span>`;
  button.onclick = () => window.openEventModal(next);
}

// "My Attendance QR": the signed-in student's registered events, verified check-ins and history.
// The QR itself opens on the attendance page, where the server issues and verifies it.
let myAttendanceLoading = null;
function loadMyAttendance() {
  return myAttendanceLoading ||= (async () => {
    const list = document.getElementById('studentMyAttendanceList'), history = document.getElementById('studentAttendanceHistory');
    if (!list || !history) return;
    const historyTitle = history.previousElementSibling;
    try {
      const response = await fetch('/api/reverse-attendance/my-attendance', { cache: 'no-store', credentials: 'same-origin' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Object.assign(new Error(data.message || 'Your attendance could not be loaded.'), { status: response.status });
      const count = document.getElementById('studentSidebarVerifiedCount');
      if (count) count.textContent = String(data.verifiedCount || 0);
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
      const when = (item) => [item.date, item.time ? (window.formatSiteTime?.(item.time) || item.time) : ''].filter(Boolean).join(' · ') || 'Date not set';
      const badge = (attendance) => attendance?.verified
        ? `<span class="student-attendance-status is-verified">Verified check-in${attendance.attendedAt ? ' · ' + escapeHtml(new Date(attendance.attendedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })) : ''}</span>`
        : '<span class="student-attendance-status">Not checked in</span>';
      const card = (item, withQr) => {
        const qr = new URLSearchParams({ source: item.source, clubId: String(item.clubId), eventIndex: String(item.eventIndex) });
        if (item.eventRequestId) qr.set('eventRequestId', String(item.eventRequestId));
        const showQr = withQr && !item.attendance?.verified && (!item.date || item.date >= today);
        return `<article class="student-attendance-card">
          <span class="student-club-copy"><strong>${escapeHtml(item.title || 'Event')}</strong><span>${escapeHtml([item.logoLabel, when(item)].filter(Boolean).join(' · '))}</span></span>
          ${badge(item.attendance)}
          ${showQr ? `<a class="secondary-btn" href="/pages/attendance-qr.html?${escapeHtml(qr.toString())}">Show my QR</a>` : ''}
        </article>`;
      };
      const registered = Array.isArray(data.registered) ? data.registered : [];
      const profileEventCount = document.getElementById('studentProfileEventCount');
      const profileCheckInCount = document.getElementById('studentProfileCheckInCount');
      if (profileEventCount) profileEventCount.textContent = String(registered.length);
      if (profileCheckInCount) profileCheckInCount.textContent = String(data.verifiedCount || 0);
      const past = Array.isArray(data.history) ? data.history : [];
      list.innerHTML = registered.length ? registered.map((item) => card(item, true)).join('')
        : '<p class="member-assignment-empty">No registered events yet. Register from an event page, then your QR appears here.</p>';
      if (historyTitle) historyTitle.hidden = false;
      history.innerHTML = past.length ? past.map((item) => card(item, false)).join('')
        : '<p class="member-assignment-empty">No other verified check-ins yet.</p>';
    } catch (error) {
      const signedOut = error.status === 401 || error.status === 403 || /sign in/i.test(error.message || '');
      list.innerHTML = signedOut
        ? `<div class="student-attendance-signin"><span class="student-attendance-signin-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4"/></svg></span><div><strong>Sign in to see your events</strong><p>Use your verified MIU account to see the events you registered for and open your check-in QR.</p></div><a class="primary-btn" href="/pages/applicant-login.html">Sign in</a></div>`
        : `<p class="member-assignment-empty is-error">${escapeHtml(error.message || 'Your attendance could not be loaded.')}</p>`;
      history.replaceChildren();
      if (historyTitle) historyTitle.hidden = true;
    } finally { myAttendanceLoading = null; }
  })();
}
window.loadMyAttendance = loadMyAttendance;
document.getElementById('refreshMyAttendanceBtn')?.addEventListener('click', () => void loadMyAttendance());
document.querySelectorAll('[data-student-section]').forEach((button) => {
  button.addEventListener('click', () => setStudentDashboardSection(button.dataset.studentSection));
});
document.getElementById('applicationBackHomeBtn').addEventListener('click', () => {
  state.editingMyForm = null;
  const returnView = views[state.applicationReturnView] && state.applicationReturnView !== 'application'
    ? state.applicationReturnView
    : 'home';
  showView(returnView);
});
// Coming back to this page with the browser's Back/Forward button should never land on the
// application form again: if the page is restored from the back/forward cache with the form open, close it.
window.addEventListener('pageshow', (event) => {
  if (event.persisted && views.application?.classList.contains('active')) {
    document.getElementById('applicationBackHomeBtn')?.click();
  }
});
document.getElementById('acceptReviewBtn').addEventListener('click', async () => {
  await saveInterviewReview('accepted');
});

document.getElementById('rejectReviewBtn').addEventListener('click', async () => {

  clubStatusInput.addEventListener('change', syncPinnedControl);
  await saveInterviewReview('rejected');
});

async function saveInterviewReview(status) {
  if (!state.selectedApplication) return;
  const interviewAnswers = collectInterviewReviewAnswers();
  if (!interviewAnswers) return;
  const modalPhotoInput = document.getElementById('modalPhoto');
  if (modalPhotoInput.files[0] && !state.pendingInterviewPhoto) {
    try {
      const uploadedPhoto = await window.uploadImageToCloudinary(modalPhotoInput.files[0], 'applicant');
      state.pendingInterviewPhoto = uploadedPhoto;
    } catch (error) {
      document.getElementById('modalInterviewFeedback').textContent = error.message;
      return;
    }
  }
  const response = await fetch(`/api/applications/${state.selectedApplication.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...(status ? { status } : {}),
      notes: modalNotes.value,
      rating: Number(modalRating.value),
      interviewAnswers,
      ...(state.pendingInterviewPhoto ? {
        photo: state.pendingInterviewPhoto.url,
        photoPublicId: state.pendingInterviewPhoto.publicId
      } : {})
    })
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    document.getElementById('modalInterviewFeedback').textContent = result.message || 'Could not save this interview.';
    return;
  }
  if (state.pendingInterviewPhoto) state.selectedApplication.photo = state.pendingInterviewPhoto.url;
  if (state.pendingInterviewPhotoPreview) URL.revokeObjectURL(state.pendingInterviewPhotoPreview);
  state.pendingInterviewPhotoPreview = '';
  state.pendingInterviewPhoto = '';
  reviewModal.classList.add('hidden');
  await loadApplications();
}

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
  try { localStorage.removeItem('miu:header-session'); } catch (_) {}
  await fetch('/api/club-auth/logout', { method: 'POST' });
  await window.refreshHeaderAccountState?.();
  state.clubAccount = null;
  state.applications = [];
  window.location.replace('/pages/applicant-login.html?redirect=%2Fclub-dashboard');
});

document.getElementById('backHomeBtn').addEventListener('click', returnToPreviousAppView);

document.getElementById('presidentClubStatusForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const select = document.getElementById('presidentClubStatusSelect');
  const feedback = document.getElementById('presidentClubStatusFeedback');
  const saveButton = form.querySelector('button[type="submit"]');
  if (state.clubAccount?.role !== 'president') {
    feedback.textContent = 'Only the club president can change club status.';
    return;
  }
  saveButton.disabled = true;
  feedback.textContent = 'Saving club status…';
  feedback.classList.remove('is-error');
  try {
    const response = await fetch('/api/club/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: select.value })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.savedToDatabase !== true) throw new Error(result.message || 'Could not save club status.');
    state.clubAccount.status = result.status;
    const club = state.clubs.find((item) => Number(item.id) === Number(result.clubId));
    if (club) {
      club.status = result.status;
      if (Number.isFinite(Number(result.applicants))) club.applicants = Number(result.applicants);
    }
    if (typeof renderClubGrid === 'function') renderClubGrid();
    const labels = { open: 'Open', 'opening-soon': 'Opening soon', full: 'Full', closed: 'Closed' };
    feedback.textContent = `Club status saved as ${labels[result.status] || result.status}.`;
  } catch (error) {
    feedback.textContent = error.message;
    feedback.classList.add('is-error');
  } finally {
    saveButton.disabled = false;
  }
});

document.getElementById('createCommitteeHeadForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  committeeHeadFeedback.textContent = '';
  committeeHeadFeedback.classList.remove('is-error');
  const formData = new FormData(form);
  try {
    const response = await fetch('/api/club/heads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        committee: formData.get('committee'),
        email: formData.get('email')
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Could not create this committee head.');
    form.reset();
    committeeHeadFeedback.textContent = `Head added for ${result.committee}. They can sign in with their MIU Google account now.`;
    await loadCommitteeHeads();
  } catch (error) {
    committeeHeadFeedback.textContent = error.message;
    committeeHeadFeedback.classList.add('is-error');
  }
});

document.getElementById('modalPhoto').addEventListener('change', (event) => {
  const input = event.currentTarget;
  const file = input.files[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    input.value = '';
    document.getElementById('modalInterviewFeedback').textContent = 'Choose a PNG, JPG, or WebP photo up to 10 MB.';
    return;
  }
  if (state.pendingInterviewPhotoPreview) URL.revokeObjectURL(state.pendingInterviewPhotoPreview);
  state.pendingInterviewPhoto = '';
  state.pendingInterviewPhotoPreview = URL.createObjectURL(file);
  modalApplicantPhoto.src = state.pendingInterviewPhotoPreview;
  modalApplicantPhoto.classList.remove('hidden');
  modalApplicantAvatar.classList.add('hidden');
  photoName.textContent = file.name;
  document.getElementById('modalInterviewFeedback').textContent = 'New photo selected. Save the interview to upload and apply it.';
});

const lastAppViewStorageKey = 'miu-last-app-view';

function persistCurrentViewState() {
  const viewName = Object.keys(views).find((key) => views[key]?.classList.contains('active'));
  if (!viewName || viewName === 'authLoading') return;
  const snapshot = {
    viewName,
    clubId: Number(state.selectedClub?.id) || null,
    editingFormId: Number(state.editingMyForm?.id) || null
  };
  try {
    sessionStorage.setItem(lastAppViewStorageKey, JSON.stringify(snapshot));
  } catch {}
}

function readLastAppView() {
  try {
    const snapshot = JSON.parse(sessionStorage.getItem(lastAppViewStorageKey) || 'null');
    return snapshot && typeof snapshot === 'object' ? snapshot : null;
  } catch {
    return null;
  }
}

const appViewBackStack = [];
let returningToAppView = false;
function returnToPreviousAppView() {
  const previous = appViewBackStack.pop();
  if (!previous) { window.miuGoBack?.('/'); return; }
  returningToAppView = true;
  showView(previous);
  returningToAppView = false;
}
function showView(viewName) {
  const current = Object.entries(views).find(([, view]) => view.classList.contains('active'))?.[0];
  if (!returningToAppView && current && current !== viewName && !['authLoading', 'signIn'].includes(current)) appViewBackStack.push(current);
  Object.entries(views).forEach(([key, view]) => {
    view.classList.toggle('active', key === viewName);
  });
  window.resetPageScroll();
  if (viewName !== 'authLoading') {
    document.documentElement.classList.remove('auth-route-pending');
    persistCurrentViewState();
  }
}

async function restoreLastAppView() {
  const savedView = readLastAppView();
  if (!savedView || !views[savedView.viewName]) return false;

  if (savedView.viewName === 'club' && state.clubs.some((club) => Number(club.id) === Number(savedView.clubId))) {
    openClubDetail(Number(savedView.clubId));
    return true;
  }
  if (savedView.viewName === 'application' && state.clubs.some((club) => Number(club.id) === Number(savedView.clubId))) {
    if (savedView.editingFormId) {
      await loadMyForms();
      const savedForm = state.myForms.find((item) => Number(item.id) === Number(savedView.editingFormId));
      if (savedForm) {
        await startEditingMyForm(savedForm);
        return true;
      }
    }
    await openApplicationForm(Number(savedView.clubId), true);
    return true;
  }
  if (savedView.viewName === 'myForms') {
    const studentSession = await fetch('/api/student-auth/session', { cache: 'no-store' }).catch(() => null);
    if (!studentSession?.ok) {
      try { sessionStorage.removeItem(lastAppViewStorageKey); } catch {}
      return false;
    }
    await loadMyForms();
    showView('myForms');
    return true;
  }
  if (savedView.viewName === 'head') {
    await openClubPortal();
    return true;
  }
  if (savedView.viewName === 'signIn') {
    showView('signIn');
    return true;
  }
  return false;
}

async function init() {
  const pathname = window.location.pathname;
  if (pathname === '/club-login' || pathname === '/club-dashboard') {
    showView('authLoading');
    await openClubPortal();
    return;
  }

  await loadClubs();
  if (window.siteStartup?.afterStartup) {
    window.siteStartup.afterStartup(async () => {
      try { await loadHomepageSettings(); }
      catch { /* Keep the default homepage copy if settings are temporarily unavailable. */ }
    });
  } else {
    await loadHomepageSettings().catch(() => {});
  }
  {
    const query = new URLSearchParams(window.location.search);
    if (query.has('calendarYear') && query.has('calendarMonth')) {
      const year = Number(query.get('calendarYear'));
      const month = Number(query.get('calendarMonth'));
      const day = Number(query.get('calendarDay'));
      showView('home');
      const reopenCalendar = () => window.openCalendarAt(year, month, Number.isInteger(day) ? day : null);
      if (typeof window.openCalendarAt === 'function') reopenCalendar();
      else document.addEventListener('DOMContentLoaded', reopenCalendar, { once: true });
      return;
    }
    const requestedApplicationClubId = Number(query.get('apply'));
    if (query.has('apply')) {
      // Opening the form is a one-time action: drop ?apply= from the address so Back and reload
      // do not keep reopening the application.
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('apply');
      window.history.replaceState(window.history.state, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    }
    if (requestedApplicationClubId && state.clubs.some((club) => club.id === requestedApplicationClubId)) {
      await openApplicationForm(requestedApplicationClubId);
      return;
    }
    const requestedRatingClubId = Number(query.get('rate'));
    if (requestedRatingClubId && state.clubs.some((club) => club.id === requestedRatingClubId)) {
      await openClubDetail(requestedRatingClubId);
      document.querySelector('[data-action="rate-club"]')?.click();
      return;
    }
    const requestedClubId = Number(query.get('club'));
    if (requestedClubId && state.clubs.some((club) => club.id === requestedClubId)) {
      await openClubDetail(requestedClubId);
      return;
    }
    if (query.get('myForms') === '1') {
      await loadMyForms();
      showView('myForms');
      const requestedSection = query.get('section') === 'forms' ? 'applications' : query.get('section');
      setStudentDashboardSection(requestedSection, { updateUrl: false });
      return;
    }
    if (query.get('explore') === 'clubs' && location.pathname !== '/clubs') {
      location.replace('/clubs');
      return;
    }
    if (query.get('explore') === 'clubs') {
      showView('home');
      requestAnimationFrame(() => {
        const target = document.getElementById(location.hash === '#browseClubs' ? 'browseClubs' : 'clubGrid');
        if (!target) return;
        const stickyHeaderHeight = document.querySelector('.topbar-nav')?.getBoundingClientRect().height || 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - stickyHeaderHeight - 16;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
      });
      return;
    }
    const navigationEntry = window.performance?.getEntriesByType?.('navigation')?.[0];
    const isReload = navigationEntry?.type === 'reload' || (!navigationEntry && window.performance?.navigation?.type === 1);
    if (isReload && await restoreLastAppView()) return;
    showView('home');
  }
}

// A busy server or database can fail for a moment: retry quietly before showing an error.
async function initWithRetry() {
  for (let attempt = 0; ; attempt++) {
    try { return await init(); }
    catch (error) { if (attempt >= 2 || navigator.onLine === false) throw error; await new Promise(resolve => setTimeout(resolve, 1200 * (attempt + 1))); }
  }
}
const pageStartup = initWithRetry().catch(() => {
  // A failed initial API must show an error, not an empty directory or an
  // indefinite loading screen. Reload retries the real data requests.
  const panel = document.createElement('section');
  panel.className = 'page-load-error';
  panel.setAttribute('role', 'alert');
  panel.setAttribute('aria-labelledby', 'pageLoadErrorTitle');
  const icon = document.createElement('div');
  icon.className = 'page-load-error-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 35h-3a9 9 0 0 1-1-18 12 12 0 0 1 23-3 10.5 10.5 0 0 1 2 20.8"/><circle cx="25" cy="32" r="9"/><path d="M25 27v5m0 4h.01"/></svg>';
  const eyebrow = document.createElement('p');
  eyebrow.className = 'page-load-error-eyebrow';
  eyebrow.textContent = 'TEMPORARILY UNAVAILABLE';
  const title = document.createElement('h1');
  title.id = 'pageLoadErrorTitle';
  title.textContent = 'Let\u2019s try that again';
  const message = document.createElement('p');
  message.className = 'page-load-error-message';
  message.textContent = 'We couldn\u2019t load the page right now. Please try again in a moment.';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'primary-btn';
  retry.textContent = 'Try again';
  retry.addEventListener('click', () => {
    retry.disabled = true;
    retry.textContent = 'Retrying...';
    window.location.reload();
  });
  panel.append(icon, eyebrow, title, message, retry);
  // Keep trying by itself: reload as soon as the server answers again.
  const waitForServer = setInterval(async () => {
    try { const r = await fetch('/api/clubs', { cache: 'no-store' }); if (r.ok) { clearInterval(waitForServer); window.location.reload(); } } catch { /* still offline */ }
  }, 8000);
  const wrapper = document.createElement('div');
  wrapper.className = 'page-load-error-wrap';
  wrapper.append(panel);
  document.querySelector('main').replaceChildren(wrapper);
  document.documentElement.classList.remove('auth-route-pending');
});
window.siteStartup?.track(pageStartup);

document.addEventListener("keydown", event => { if(event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a") { event.preventDefault(); location.assign("/admin"); } });
