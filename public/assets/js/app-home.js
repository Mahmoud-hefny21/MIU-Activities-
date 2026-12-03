const state = {
  clubs: [],
  universityContent: [],
  applications: [],
  selectedClub: null,
  selectedApplication: null,
  presidentApplicationFields: [],
  interviewSections: [],
  pendingInterviewPhoto: '',
  clubAccount: null,
  myForms: [],
  editingMyForm: null,
  applicationReturnView: 'home',
  studentProfile: null,
  searchQuery: '',
  activeCategory: 'All',
};
let clubsLoaded = false;
let clubsLoadPromise = null;
let clubsLoadedAt = 0;
let homepageSettingsLoadPromise = null;
let homepageSettingsLoadedAt = 0;
let publicContentRefreshStarted = false;
let universityContentRefreshId = 0;
let universityContentLoaded = false;
let universityContentLoadPromise = null;
let universityContentPrefetchScheduled = false;
let memberAttendancePrefetchScheduled = false;
const publicDataCacheKeys = {
  clubs: 'miu-public-clubs-v1',
  universityContent: 'miu-public-university-content-v1',
};

function readPublicDataCache(key) {
  try {
    const cached = JSON.parse(localStorage.getItem(key) || 'null');
    return cached && Array.isArray(cached.data) ? cached.data : null;
  } catch {
    return null;
  }
}

function writePublicDataCache(key, data) {
  try {
    const snapshot = JSON.stringify({ savedAt: Date.now(), data });
    if (snapshot.length <= 3 * 1024 * 1024) localStorage.setItem(key, snapshot);
  } catch {
    // The public pages still work when storage is disabled or full.
  }
}

function samePublicData(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

const views = {
  authLoading: document.getElementById('authLoadingView'),
  home: document.getElementById('homeView'),
  signIn: document.getElementById('signInView'),
  myForms: document.getElementById('myFormsView'),
  club: document.getElementById('clubView'),
  application: document.getElementById('applicationView'),
  head: document.getElementById('headDashboardView'),
};

const clubGrid = document.getElementById('clubGrid');
const clubDetail = document.getElementById('clubDetail');
const applicationForm = document.getElementById('applicationForm');
const myFormsList = document.getElementById('myFormsList');
const myFormsFeedback = document.getElementById('myFormsFeedback');
const myFormsStorageKey = 'miu-my-forms';
const applicationTitle = document.getElementById('applicationTitle');
const applicationsList = document.getElementById('applicationsList');
const clubDashboardName = document.getElementById('clubDashboardName');
const clubDashboardLogo = document.getElementById('clubDashboardLogo');
const applicationCommitteeInput = document.getElementById('applicationCommitteeInput');
const presidentHeadManager = document.getElementById('presidentHeadManager');
const presidentFormManager = document.getElementById('presidentFormManager');
const presidentOverviewPanel = document.getElementById('presidentOverviewPanel');
const presidentApplicantsPanel = document.getElementById('presidentApplicantsPanel');
const interviewFormManager = document.getElementById('interviewFormManager');
const presidentSidebar = document.getElementById('presidentSidebar');
const presidentDashboardLayout = document.getElementById('presidentDashboardLayout');
const toggleInterviewFormBtn = document.getElementById('toggleInterviewFormBtn');
const committeeHeadList = document.getElementById('committeeHeadList');
const committeeHeadFeedback = document.getElementById('committeeHeadFeedback');

const statTotal = document.getElementById('statTotal');
const statAccepted = document.getElementById('statAccepted');
const statRejected = document.getElementById('statRejected');
const totalClubsStat = document.getElementById('totalClubsStat');
const openClubsStat = document.getElementById('openClubsStat');
const fullClubsStat = document.getElementById('fullClubsStat');
const openingSoonClubsStat = document.getElementById('openingSoonClubsStat');
const homePageTitle = document.getElementById('homePageTitle');
const homePageSubtitle = document.getElementById('homePageSubtitle');
const defaultHomeTitle = homePageTitle?.innerHTML;
const applicationFormIntro = document.getElementById('applicationFormIntro');
const applicationCustomFields = document.getElementById('applicationCustomFields');
const applicationFeedback = document.getElementById('applicationFeedback');
const applicationClubLogo = document.getElementById('applicationClubLogo');
const applicantPhotoInput = document.getElementById('applicantPhotoInput');
const applicantPhotoPreview = document.getElementById('applicantPhotoPreview');
const applicantPhotoPlaceholder = document.getElementById('applicantPhotoPlaceholder');

const reviewModal = document.getElementById('reviewModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalName = document.getElementById('modalName');
const modalEmail = document.getElementById('modalEmail');
const modalAge = document.getElementById('modalAge');
const modalMotivation = document.getElementById('modalMotivation');
const modalNotes = document.getElementById('modalNotes');
const modalRating = document.getElementById('modalRating');
const photoName = document.getElementById('photoName');
const modalCustomAnswers = document.getElementById('modalCustomAnswers');
const modalApplicantPhoto = document.getElementById('modalApplicantPhoto');
const modalApplicantAvatar = document.getElementById('modalApplicantAvatar');

function getStoredMyForms() {
  try {
    const records = JSON.parse(localStorage.getItem(myFormsStorageKey) || '[]');
    return Array.isArray(records) ? records.filter((item) => Number.isFinite(Number(item.id)) && typeof item.token === 'string') : [];
  } catch (error) {
    return [];
  }
}

function rememberMyForm(id, token) {
  const records = getStoredMyForms().filter((item) => Number(item.id) !== Number(id));
  records.push({ id: Number(id), token });
  localStorage.setItem(myFormsStorageKey, JSON.stringify(records));
}

function forgetMyForm(id) {
  const records = getStoredMyForms().filter((item) => Number(item.id) !== Number(id));
  localStorage.setItem(myFormsStorageKey, JSON.stringify(records));
}

async function loadMyForms() {
  const stored = getStoredMyForms();
  const storedResults = await Promise.all(stored.map(async (entry) => {
    try {
      const response = await fetch(`/api/my-forms/${encodeURIComponent(entry.id)}`, {
        headers: { Authorization: `Bearer ${entry.token}` },
        cache: 'no-store'
      });
      if (!response.ok) return null;
      const result = await response.json();
      return { ...entry, ...result };
    } catch {
      return null;
    }
  }));
  const formsById = new Map(storedResults.filter(Boolean).map((item) => [Number(item.id), item]));
  try {
    const response = await fetch('/api/student/my-forms', { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json();
      for (const item of Array.isArray(result.forms) ? result.forms : []) {
        const existing = formsById.get(Number(item.id));
        formsById.set(Number(item.id), {
          ...(existing || {}),
          ...item,
          token: existing?.token || '',
          studentOwned: true
        });
      }
    }
  } catch {
    // Keep device-local code-based forms visible if the account lookup is unavailable.
  }
  state.myForms = [...formsById.values()];
  renderMyForms();
  if (window.loadMemberAttendanceAssignments && !memberAttendancePrefetchScheduled) {
    memberAttendancePrefetchScheduled = true;
    if (window.siteStartup?.afterStartup) window.siteStartup.afterStartup(() => window.loadMemberAttendanceAssignments());
    else void window.loadMemberAttendanceAssignments();
  }
}

function renderMyForms() {
  myFormsList.replaceChildren();
  const applicationCount = String(state.myForms.length);
  const dashboardApplicationCount = document.getElementById('studentDashboardApplicationCount');
  const sidebarApplicationCount = document.getElementById('studentSidebarApplicationCount');
  if (dashboardApplicationCount) dashboardApplicationCount.textContent = applicationCount;
  if (sidebarApplicationCount) sidebarApplicationCount.textContent = applicationCount;
  if (!state.myForms.length) {
    const empty = document.createElement('div');
    empty.className = 'empty my-forms-empty';
    empty.textContent = 'Your applications will appear here after you submit them.';
    myFormsList.append(empty);
    return;
  }

  for (const item of state.myForms) {
    const app = item.application;
    const card = document.createElement('article');
    card.className = 'my-form-card';
    const summary = document.createElement('div');
    summary.className = 'my-form-summary';
    const club = state.clubs.find((entry) => entry.id === app.clubId);
    // Club logo + club name lead the card (the student's own name is the same on every card).
    const logo = document.createElement('img');
    logo.className = 'my-form-logo';
    logo.alt = '';
    logo.loading = 'lazy';
    logo.src = (window.miuImage || String)(club?.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp', 120);
    const title = document.createElement('h3');
    title.textContent = club?.name || 'Club';
    const info = document.createElement('p');
    info.textContent = app.committee || 'Committee';
    const statusKey = app.status === 'pending' && app.interviewed ? 'processing' : (app.status || 'pending');
    const statusLabels = { pending: 'Pending', processing: 'Processing', accepted: 'Accepted', rejected: 'Rejected', removed: 'Removed' };
    const status = document.createElement('span');
    status.className = `my-form-status is-${statusKey}`;
    status.textContent = statusLabels[statusKey] || 'Pending';
    const copy = document.createElement('div');
    copy.className = 'my-form-copy';
    copy.append(title, info);
    summary.append(logo, copy, status);
    const actions = document.createElement('div');
    actions.className = 'my-form-actions';
    if (item.canEdit) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'secondary-btn';
      edit.textContent = 'Edit form';
      edit.addEventListener('click', () => startEditingMyForm(item));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'delete-btn';
      remove.textContent = 'Remove form';
      remove.addEventListener('click', () => removeMyForm(item));
      actions.append(edit, remove);
    } else {
      const locked = document.createElement('span');
      locked.className = 'my-form-locked';
      locked.textContent = 'Editing is closed';
      actions.append(locked);
    }
    card.append(summary, actions);
    myFormsList.append(card);
  }
}

async function startEditingMyForm(item) {
  const app = item.application;
  await openApplicationForm(app.clubId, true);
  // The form can also be restored after a reload; in either case its X returns
  // to the student's forms dashboard, where editing started.
  state.applicationReturnView = 'myForms';
  state.editingMyForm = item;
  persistCurrentViewState();
  const currentCommitteeOption = [...applicationCommitteeInput.options]
    .find((option) => option.value === app.committee);
  if (currentCommitteeOption) {
    currentCommitteeOption.disabled = false;
    applicationCommitteeInput.disabled = false;
    applicationForm.querySelector('[type="submit"]').disabled = state.applicationQuestionsReady === false;
  }
  const nameParts = String(app.studentName || '').trim().split(/\s+/);
  applicationForm.elements.namedItem('firstName').value = nameParts.shift() || '';
  applicationForm.elements.namedItem('lastName').value = nameParts.join(' ');
  const savedFaculty = window.MiuStudentFields?.facultyName(app.major) || app.major;
  const select = applicationForm.elements.namedItem('major');
  if (select && savedFaculty && !Array.from(select.options).some(option => option.value === savedFaculty)) {
    const legacy = new Option(savedFaculty, savedFaculty);
    legacy.dataset.legacyFaculty = '';
    select.add(legacy);
  }
  for (const [field, value] of Object.entries({
    universityId: window.MiuStudentFields?.displayMiuId(app.universityId, app.email) ?? app.universityId, major: savedFaculty, email: app.email, phone: app.phone,
    committee: app.committee, age: app.age, motivation: app.motivation, notes: app.notes
  })) {
    const input = applicationForm.elements.namedItem(field);
    if (input) input.value = value || '';
  }
  void loadInterviewSlots(state.selectedClub?.id, app.interviewSlotId || '', app.slot || '');
  renderApplicationFields(state.selectedClub);
  const answers = new Map((Array.isArray(app.answers) ? app.answers : []).map((answer) => [answer.key, answer.value]));
  for (const field of state.selectedClub?.applicationFields || []) {
    const input = applicationForm.elements.namedItem(`club-answer-${field.key}`);
    if (input) input.value = answers.get(field.key) || '';
  }
  applicantPhotoInput.required = false;
  if (app.photo) {
    applicantPhotoPreview.src = app.photo;
    applicantPhotoPreview.classList.remove('hidden');
    applicantPhotoPlaceholder.classList.add('hidden');
  }
  applicationForm.querySelector('.applicant-photo-field small').textContent = 'Current photo is kept. Upload a new photo only if you want to replace it.';
  applicationForm.querySelector('[type="submit"]').textContent = 'Save changes';
}

async function removeMyForm(item) {
  if (!window.confirm(`Remove your application to ${state.clubs.find((club) => club.id === item.application.clubId)?.name || 'this club'}?`)) return;
  const response = await fetch(`/api/my-forms/${encodeURIComponent(item.id)}`, {
    method: 'DELETE',
    headers: item.token ? { Authorization: `Bearer ${item.token}` } : {}
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    myFormsFeedback.textContent = result.message || 'Could not remove this form.';
    myFormsFeedback.classList.add('is-error');
    return;
  }
  forgetMyForm(item.id);
  myFormsFeedback.textContent = 'Your form was removed.';
  myFormsFeedback.classList.remove('is-error');
  await loadMyForms();
}

async function loadClubs(force = false) {
  if (!universityContentPrefetchScheduled) {
    universityContentPrefetchScheduled = true;
    void loadUniversityContentInBackground();
  }
  if (!force && clubsLoaded && Date.now() - clubsLoadedAt < 30_000) {
    renderClubGrid();
    return;
  }
  if (!clubsLoaded) {
    const cachedClubs = readPublicDataCache(publicDataCacheKeys.clubs);
    if (cachedClubs) {
      state.clubs = cachedClubs;
      clubsLoaded = true;
      renderClubGrid();
    }
  }
  if (!clubsLoadPromise) {
    clubsLoadPromise = (async () => {
      let response = await fetch('/api/clubs?media=links', { cache: 'no-cache' });
      // A busy database can answer 503 once; one quick retry avoids showing an empty club list.
      if (response.status >= 500) { await new Promise((resolve) => setTimeout(resolve, 800)); response = await fetch('/api/clubs?media=links', { cache: 'no-cache' }); }
      if (!response.ok) throw new Error('Could not load club events.');
      const records = await response.json();
      const nextClubs = Array.isArray(records) ? records : [];
      const changed = !clubsLoaded || !samePublicData(nextClubs, state.clubs);
      state.clubs = nextClubs;
      writePublicDataCache(publicDataCacheKeys.clubs, nextClubs);
      clubsLoaded = true;
      clubsLoadedAt = Date.now();
      if (changed) {
        renderClubGrid();
        renderEventsSlideshow();
        renderTodayEvents();
      }
    })();
  }
  try {
    await clubsLoadPromise;
  } finally {
    clubsLoadPromise = null;
  }
}

async function loadUniversityContentInBackground() {
  if (!publicContentRefreshStarted) {
    publicContentRefreshStarted = true;
    window.siteStartup.watch(() => Promise.allSettled([loadClubs(true), refreshUniversityContentFromDatabase()]));
  }
  if (universityContentLoaded) return;
  if (!universityContentLoaded) {
    const cachedContent = readPublicDataCache(publicDataCacheKeys.universityContent);
    if (cachedContent) {
      state.universityContent = cachedContent;
      universityContentLoaded = true;
      renderEventsSlideshow();
      renderTodayEvents();
    }
  }
  if (!universityContentLoadPromise) {
    universityContentLoadPromise = refreshUniversityContentFromDatabase()
      .then(() => { universityContentLoaded = true; })
      .catch(() => {})
      .finally(() => { universityContentLoadPromise = null; });
  }
  await universityContentLoadPromise;
}

async function loadHomepageSettings(force = false) {
  if (!force && homepageSettingsLoadedAt && Date.now() - homepageSettingsLoadedAt < 30_000) return;
  if (!homepageSettingsLoadPromise) {
    homepageSettingsLoadPromise = (async () => {
      const response = await fetch('/api/site/homepage');
      if (!response.ok) return;
      const settings = await response.json();
      if (settings.title === 'University Clubs') {
        homePageTitle.innerHTML = defaultHomeTitle;
      } else if (settings.title) {
        homePageTitle.textContent = settings.title;
      }
      if (settings.subtitle) {
        homePageSubtitle.textContent = settings.subtitle === 'Explore all clubs and apply to the ones that match your interests.'
          ? 'More than a university. Explore clubs, discover opportunities, and make your MIU journey unforgettable.'
          : settings.subtitle;
      }
      homepageSettingsLoadedAt = Date.now();
    })();
  }
  try { await homepageSettingsLoadPromise; }
  finally { homepageSettingsLoadPromise = null; }
}

function getClubCardImageUrl(imageUrl) {
  if (typeof imageUrl !== 'string' || !imageUrl) return imageUrl;
  try {
    let url = new URL(imageUrl, window.location.origin);
    // Old records may still point at images that used to live in the code; use their Cloudinary copy.
    const legacy = url.origin === window.location.origin && window.MIU_LEGACY_IMAGES?.[url.pathname.toLowerCase()];
    if (legacy) url = new URL(legacy);
    if (url.hostname === 'res.cloudinary.com' && /\/image\/upload\/v\d+\//.test(url.pathname)) {
      // Club cards render at 120 px; 480 px keeps a 2× source for high-density screens.
      url.pathname = url.pathname.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_480,c_limit/');
      return url.href;
    }
    return legacy || imageUrl;
  } catch {
    return imageUrl;
  }
}

// Cloudinary serves CORS headers, so its images can be read back from a canvas.
function getClubCardImageCrossOrigin(imageUrl) {
  try {
    return new URL(imageUrl, window.location.origin).hostname === 'res.cloudinary.com' ? ' crossorigin="anonymous"' : '';
  } catch {
    return '';
  }
}

// Paints the card background with the average colour of the image's left edge,
// so the fade blends into the picture. Very bright colours are darkened so the
// white text stays readable. Falls back to the CSS default if the image can't be read.
function applyClubCardTintFromImage(image) {
  const card = image.closest('.clubs-banner-card, .miu-featured-card');
  if (!card || !image.naturalWidth || !image.naturalHeight) return;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 16;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const stripWidth = Math.max(1, Math.round(image.naturalWidth * 0.15));
    ctx.drawImage(image, 0, 0, stripWidth, image.naturalHeight, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let r = 0; let g = 0; let b = 0; let n = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      r += data[i]; g += data[i + 1]; b += data[i + 2]; n += 1;
    }
    if (!n) return;
    r /= n; g /= n; b /= n;
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const maxLuminance = 0.3;
    if (luminance > maxLuminance) {
      const scale = maxLuminance / luminance;
      r *= scale; g *= scale; b *= scale;
    }
    const rgb = `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`;
    card.style.setProperty('--banner-tint', `rgb(${rgb})`);
    card.style.setProperty('--banner-tint-rgb', rgb);
  } catch {
    // Cross-origin image without CORS: keep the default tint.
  }
}

async function loadApplications() {
  const response = await fetch('/api/club/applications', { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) throw new Error('Your club dashboard session is not active. Choose President · MUN from My dashboards, then try again.');
    if (response.status === 403) throw new Error(result.message || 'This account does not have access to these applications.');
    if (response.status >= 500) throw new Error(result.message || 'Your login is active, but applications could not be loaded from the database. Try again shortly.');
    throw new Error(result.message || 'Applications could not be loaded. Please try again.');
  }
  state.applications = await response.json();
  window.dashboardUnread?.update('applicants', state.applications.filter((item) => item.status === 'pending').map((item) => `${item.id}:${item.updatedAt || item.status || ''}`));
  renderHeadDashboard();
}

function createApprovalRequestCheckpoint(request) {
  const isEntryPermit = request.type === 'entry_permit';
  const labels = isEntryPermit
    ? ['Submitted', 'Faculty Advisor review', 'PR review', 'Security review', 'PR final approval', 'Dean view only']
    : ['Submitted', 'Faculty Advisor review', 'PR review', 'English review', 'Dean review', 'Published'];
  const compactLabels = isEntryPermit
    ? ['Submit', 'Supv.', 'PR', 'Sec.', 'PR final', 'Dean']
    : ['Submit', 'Supv.', 'PR', 'Eng.', 'Dean', 'Live'];
  const stageByRole = { club: 0, supervisor: 1, pr: 2, english: 3, security: 3, dean: 4 };
  const statusIndex = isEntryPermit
    ? { draft: -1, pending_supervisor: 1, pending_security: 3, pending_dean: 4, approved: 5 }
    : { draft: -1, pending_supervisor: 1, pending_pr: 2, pending_english: 3, pending_dean: 4, published: 5 };
  const status = String(request.status || 'draft');
  const history = Array.isArray(request.workflowHistory) ? request.workflowHistory : [];
  const lastEvent = history[history.length - 1];
  const latestSecurityReview = [...history].reverse().find((event) => event.role === 'security'
    && ['approve', 'request_edit', 'reject', 'restarted_review'].includes(event.action));
  const entryPermitFinalReview = isEntryPermit && latestSecurityReview?.action === 'approve';
  let currentIndex = status === 'pending_pr' && isEntryPermit
    ? (entryPermitFinalReview ? 4 : 2)
    : statusIndex[status] ?? (status === 'changes_requested' ? stageByRole[request.editRequestedBy] || 1 : 4);
  const terminalClass = ['rejected', 'deleted'].includes(status) ? 'is-failed' : '';
  if (terminalClass) currentIndex = stageByRole[lastEvent?.role] ?? 4;

  const card = document.createElement('article');
  card.className = `approval-request-checkpoint${isEntryPermit ? ' is-entry-permit' : ''}${status === 'approved' || status === 'published' ? ' is-approved' : ''}${terminalClass ? ` ${terminalClass}` : ''}`;
  const heading = document.createElement('div');
  heading.className = 'approval-request-heading';
  const identity = document.createElement('div');
  identity.className = 'approval-request-identity';
  const title = document.createElement('strong');
  title.textContent = request.title || 'Untitled request';
  identity.append(title);
  if (isEntryPermit) {
    const type = document.createElement('span');
    type.className = 'approval-request-type';
    type.textContent = 'Entry Permit';
    identity.append(type);
  }
  const state = document.createElement('span');
  const roleLabels = { supervisor: 'Faculty Advisor', pr: 'PR', english: 'English Department', security: 'Security Office', dean: 'Dean' };
  state.className = `approval-request-state${terminalClass ? ' is-failed' : status === 'approved' || status === 'published' ? ' is-approved' : status.startsWith('pending_') || status === 'changes_requested' ? ' is-pending' : ''}`;
  state.textContent = isEntryPermit
    ? status === 'approved' ? 'Approved by PR · Internal · Dean view only'
      : status === 'pending_pr' ? entryPermitFinalReview ? 'Waiting for PR final approval' : 'Waiting for PR review'
        : status === 'pending_security' ? 'Waiting for Security Office'
          : status === 'rejected' ? `Rejected by ${roleLabels[lastEvent?.role] || 'review team'}`
            : status === 'changes_requested' ? `Changes requested by ${roleLabels[request.editRequestedBy] || 'review team'}`
              : (window.MiuUI?.plainWords || (value => String(value || '').replaceAll('_', ' ')))(status)
    : status === 'changes_requested'
      ? `Changes requested · ${roleLabels[request.editRequestedBy] || 'review team'}`
      : status === 'rejected' ? `Rejected by ${roleLabels[lastEvent?.role] || 'review team'}`
        : status === 'approved' ? 'Approved · Internal only' : (window.MiuUI?.plainWords || (value => String(value || '').replaceAll('_', ' ')))(status);
  heading.append(identity, state);

  const requestTrack = document.createElement('div');
  requestTrack.className = `approval-request-track${labels.length === 6 ? ' is-six-stage' : ''}`;
  requestTrack.style.setProperty('--request-progress', `${currentIndex < 0 ? 0 : currentIndex / (labels.length - 1) * 100}%`);
  labels.forEach((label, index) => {
    const step = document.createElement('div');
    step.className = 'approval-request-step';
    if (index < currentIndex) step.classList.add('is-complete');
    if (index === currentIndex) {
      step.classList.add('is-current');
      if (terminalClass) step.classList.add(terminalClass);
    }
    const marker = document.createElement('span');
    marker.className = 'approval-request-marker';
    marker.setAttribute('aria-hidden', 'true');
    const stepTitle = document.createElement('span');
    stepTitle.textContent = compactLabels[index] || label;
    stepTitle.title = label;
    step.setAttribute('aria-label', label);
    step.append(marker, stepTitle);
    requestTrack.append(step);
  });
  card.append(heading, requestTrack);
  return card;
}

function workflowDateHasPassed(value) {
  const dateKey = String(value || '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return dateKey < todayKey;
}

function clubRequestActivityEndDate(request) {
  if (request.type === 'booth') return request.boothCloseDate || request.boothOpenDate || request.date;
  if (['event', 'entry_permit'].includes(request.type)) return request.date;
  return '';
}

function isCompletedClubRequest(request) {
  const status = String(request.status || '').toLowerCase();
  if (['rejected', 'deleted'].includes(status)) return true;
  if (!['approved', 'published'].includes(status)) return false;
  const endDate = clubRequestActivityEndDate(request);
  return !endDate || workflowDateHasPassed(endDate);
}

function groupAttendanceApprovalRecords(records) {
  const groups = new Map();
  records.forEach((record) => {
    const key = `${record.itemType || 'event'}:${record.eventRequestId}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        itemType: record.itemType === 'booth' ? 'Booth' : 'Event',
        title: record.eventTitle || 'Untitled activity',
        eventDate: record.eventDate || '',
        eventTime: record.eventTime || '',
        records: [],
        updatedAt: 0
      });
    }
    const group = groups.get(key);
    group.records.push(record);
    const approvalTime = (record.approvalHistory || []).reduce((latest, event) => Math.max(latest, new Date(event.createdAt || 0).getTime() || 0), 0);
    group.updatedAt = Math.max(group.updatedAt, approvalTime, new Date(record.attendedAt || 0).getTime() || 0);
  });

  const stageOrder = ['pending_supervisor', 'pending_pr', 'pending_sso', 'pending_dean', 'approved'];
  return [...groups.values()].map((group) => {
    group.stageCounts = group.records.reduce((counts, record) => {
      const status = stageOrder.includes(record.approvalStatus) ? record.approvalStatus : 'pending_pr';
      counts[status] = (counts[status] || 0) + 1;
      return counts;
    }, {});
    group.status = stageOrder.find((status) => group.stageCounts[status]) || 'pending_pr';
    return group;
  });
}

function createAttendanceApprovalCheckpoint(review) {
  const labels = ['Club check-ins', 'Faculty Advisor review', 'PR review', 'SSO review', 'Dean approval', 'Approved'];
  const roles = { pending_supervisor: 'Faculty Advisor', pending_pr: 'PR', pending_sso: 'SSO', pending_dean: 'Dean' };
  const index = { pending_supervisor: 1, pending_pr: 2, pending_sso: 3, pending_dean: 4, approved: 5 }[review.status] ?? 1;
  const isApproved = review.status === 'approved';
  const card = document.createElement('article');
  card.className = `approval-request-checkpoint is-attendance${isApproved ? ' is-approved' : ''}`;

  const heading = document.createElement('div');
  heading.className = 'approval-request-heading';
  const identity = document.createElement('div');
  identity.className = 'approval-request-identity';
  const title = document.createElement('strong');
  title.textContent = `${review.title} attendance`;
  const type = document.createElement('span');
  type.className = 'approval-request-type';
  type.textContent = 'Attendance';
  identity.append(title, type);

  const state = document.createElement('span');
  state.className = `approval-request-state${isApproved ? ' is-approved' : ' is-pending'}`;
  const waitingCount = review.stageCounts[review.status] || 0;
  state.textContent = isApproved
    ? 'Approved by Dean'
    : `Waiting for ${roles[review.status]} · ${waitingCount} check-in${waitingCount === 1 ? '' : 's'}`;
  heading.append(identity, state);

  const meta = document.createElement('p');
  meta.className = 'approval-request-meta';
  const date = review.eventDate ? new Date(`${review.eventDate}T00:00:00`) : null;
  const dateLabel = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date)
    : review.eventDate;
  const stageNames = { pending_supervisor: 'Faculty Advisor', pending_pr: 'PR', pending_sso: 'SSO', pending_dean: 'Dean', approved: 'approved' };
  const stageSummary = ['pending_supervisor', 'pending_pr', 'pending_sso', 'pending_dean', 'approved']
    .filter((status) => review.stageCounts[status])
    .map((status) => `${review.stageCounts[status]} ${stageNames[status]}`)
    .join(' · ');
  meta.textContent = [review.itemType, dateLabel, window.formatSiteTime(review.eventTime), `${review.records.length} check-in${review.records.length === 1 ? '' : 's'}`, stageSummary]
    .filter(Boolean).join(' · ');

  const requestTrack = document.createElement('div');
  requestTrack.className = 'approval-request-track is-attendance';
  requestTrack.style.gridTemplateColumns = `repeat(${labels.length}, minmax(0, 1fr))`;
  requestTrack.style.setProperty('--request-progress', `${index / (labels.length - 1) * 100}%`);
  labels.forEach((label, stepIndex) => {
    const step = document.createElement('div');
    step.className = 'approval-request-step';
    if (stepIndex < index) step.classList.add('is-complete');
    if (stepIndex === index) step.classList.add('is-current');
    const marker = document.createElement('span');
    marker.className = 'approval-request-marker';
    marker.setAttribute('aria-hidden', 'true');
    const stepTitle = document.createElement('span');
    stepTitle.textContent = label;
    step.append(marker, stepTitle);
    requestTrack.append(step);
  });
  card.append(heading, meta, requestTrack);
  return card;
}

function renderApprovalCheckpoints(items, attendanceRecords = []) {
  const track = document.getElementById('approvalCheckpointTrack');
  const requestLabel = document.getElementById('approvalCheckpointRequest');
  const statusLabel = document.getElementById('approvalCheckpointStatus');
  const moreButton = document.getElementById('approvalCheckpointMoreBtn');
  const moreList = document.getElementById('approvalCheckpointMoreList');
  if (!track || !statusLabel || !moreButton || !moreList) return;

  const latestActivity = (item) => {
    const history = Array.isArray(item.workflowHistory) ? item.workflowHistory : [];
    return new Date(item.updatedAt || history[history.length - 1]?.createdAt || item.createdAt || 0).getTime();
  };
  const requests = [
    ...items.filter((item) => !isCompletedClubRequest(item))
      .map((data) => ({ kind: 'content', data, activity: latestActivity(data) })),
    ...groupAttendanceApprovalRecords(attendanceRecords)
      .filter((review) => review.status !== 'approved' || !workflowDateHasPassed(review.eventDate))
      .map((data) => ({ kind: 'attendance', data, activity: data.updatedAt }))
  ].sort((a, b) => b.activity - a.activity);
  const allRequests = [
    ...items.map((data) => ({ kind: 'content', data, activity: latestActivity(data) })),
    ...groupAttendanceApprovalRecords(attendanceRecords).map((data) => ({ kind: 'attendance', data, activity: data.updatedAt }))
  ].sort((a, b) => b.activity - a.activity);
  if (requestLabel) {
    requestLabel.textContent = requests.length
      ? `Current workflows · ${requests.length} active · ${allRequests.length} total`
      : allRequests.length ? 'No active workflows · history is available' : 'Club workflows';
  }
  statusLabel.textContent = `Live · ${window.formatSiteTime(new Date())}`;
  statusLabel.removeAttribute('title');
  statusLabel.classList.add('is-live');
  track.replaceChildren();
  moreList.replaceChildren();
  moreButton.classList.toggle('hidden', allRequests.length === 0);
  moreButton.textContent = `All requests · ${allRequests.length}`;
  const renderRequest = (request) => request.kind === 'attendance'
    ? createAttendanceApprovalCheckpoint(request.data)
    : createApprovalRequestCheckpoint(request.data);
  if (!requests.length) {
    const empty = document.createElement('p');
    empty.className = 'approval-checkpoint-empty';
    empty.textContent = allRequests.length
      ? 'No active requests. Open All requests to view the full history.'
      : 'Club request and attendance workflows will appear here as soon as they are created.';
    track.append(empty);
  } else {
    track.append(renderRequest(requests[0]));
  }

  const historyRequests = allRequests.filter((request) => request.kind === 'attendance'
    ? request.data.status === 'approved' && workflowDateHasPassed(request.data.eventDate)
    : isCompletedClubRequest(request.data));
  const appendRequestGroup = (title, group) => {
    if (!group.length) return;
    const heading = document.createElement('h3');
    heading.className = 'approval-checkpoint-history-heading';
    heading.textContent = `${title} · ${group.length}`;
    moreList.append(heading);
    group.forEach((request) => moreList.append(renderRequest(request)));
  };
  appendRequestGroup('In progress', requests);
  appendRequestGroup('History', historyRequests);
}

document.getElementById('approvalCheckpointMoreBtn')?.addEventListener('click', () => {
  document.getElementById('approvalCheckpointMoreDialog')?.showModal();
});
document.getElementById('closeApprovalCheckpointMoreBtn')?.addEventListener('click', () => {
  document.getElementById('approvalCheckpointMoreDialog')?.close();
});

let approvalCheckpointRefreshTimer = null;
let approvalCheckpointRefreshInProgress = false;

async function refreshPresidentSidebarUnread({ onlyMembers = false } = {}) {
  if (state.clubAccount?.role !== 'president') return;
  try {
    const endpoints = onlyMembers
      ? [['memberData', '/api/club/members']]
      : [['applications', '/api/club/applications'], ['heads', '/api/club/heads'], ['memberData', '/api/club/members'], ['attendance', '/api/club/attendance-records']];
    const results = await Promise.all(endpoints.map(async ([key, url]) => {
      const response = await fetch(url, { cache: 'no-store' });
      return [key, response.ok ? await response.json() : null];
    }));
    const data = Object.fromEntries(results);
    const { applications, heads, memberData, attendance } = data;
    if (Array.isArray(applications)) window.dashboardUnread?.update('applicants', applications.filter((item) => item.status === 'pending').map((item) => `${item.id}:${item.updatedAt || item.status || ''}`));
    if (Array.isArray(heads)) window.dashboardUnread?.update('committeeHeads', heads.map((head) => `${head.committee}:${head.email}`));
    if (memberData && Array.isArray(memberData.members)) window.dashboardUnread?.update('clubMembers', memberData.members.map((member) => `${member.createdAt || `${member.name}:${member.committee}:${member.position}`}`));
    if (Array.isArray(attendance)) window.dashboardUnread?.update('eventAttendance', attendance.map((record) => `${record.itemType}:${record.eventRequestId}:${record.email}:${record.attendedAt}`));
  } catch { /* Keep the last known section counts until the database reconnects. */ }
}

async function loadClubReviewNotifications(showNotifications = true) {
  const dialog = document.getElementById('clubReviewNotifications');
  const list = document.getElementById('clubReviewNotificationList');
  const dismissBtn = document.getElementById('dismissNotificationBtn');
  if (!dialog || !list) return;
  if (approvalCheckpointRefreshInProgress) return;
  approvalCheckpointRefreshInProgress = true;
  try {
    const [contentResponse, attendanceResponse] = await Promise.all([
      fetch('/api/club/content', { cache: 'no-store' }),
      fetch('/api/club/attendance-records', { cache: 'no-store' })
    ]);
    const [items, attendanceRecords] = await Promise.all([contentResponse.json(), attendanceResponse.json()]);
    if (!contentResponse.ok) throw new Error(items.message || 'Could not load club request statuses.');
    if (!attendanceResponse.ok) throw new Error(attendanceRecords.message || 'Could not load attendance request statuses.');
    if (!Array.isArray(items) || !Array.isArray(attendanceRecords)) throw new Error('The database returned an unexpected workflow response.');
    renderApprovalCheckpoints(items, attendanceRecords);
    window.dashboardUnread?.update('eventAttendance', attendanceRecords.map((record) => `${record.itemType}:${record.eventRequestId}:${record.email}:${record.attendedAt}`));
    if (!showNotifications) return;
    const actionableUpdates = items.flatMap((item) => (Array.isArray(item.workflowHistory) ? item.workflowHistory : [])
      .filter((event) => ['request_edit', 'reject', 'comment', 'returned_to_pr', 'returned_to_english', 'returned_to_security'].includes(event.action)
        && ['pr', 'english', 'security', 'dean'].includes(event.role))
      .map((event) => ({
        item,
        event,
        key: `${item.id}:${event._id || event.id || `${event.action}:${new Date(event.createdAt || 0).getTime()}`}`
      })))
      .sort((left, right) => new Date(right.event.createdAt || 0) - new Date(left.event.createdAt || 0));
    const storageKey = `miu-club-notifications-seen:${state.clubAccount?.id || 'unknown'}`;
    let seenThrough = 0;
    let seenKeys = [];
    try {
      const savedState = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(savedState)) {
        seenKeys = savedState;
      } else if (savedState && typeof savedState === 'object') {
        seenThrough = Number(savedState.seenThrough) || 0;
        seenKeys = Array.isArray(savedState.keys) ? savedState.keys : [];
      }
    } catch {
      seenKeys = [];
    }
    const seenSet = new Set(seenKeys);
    const latestUpdate = actionableUpdates[0];
    if (!latestUpdate) return;
    const dismissedKey = `${storageKey}:dismissed:${encodeURIComponent(latestUpdate.key)}`;
    let wasDismissed = false;
    try { wasDismissed = localStorage.getItem(dismissedKey) === '1'; } catch { /* Use the seen list if storage reads are unavailable. */ }
    if (wasDismissed || seenSet.has(latestUpdate.key) || new Date(latestUpdate.event.createdAt || 0).getTime() <= seenThrough) return;

    const roleLabels = { supervisor: 'Faculty Advisor', pr: 'PR', english: 'English Department', security: 'Security Office', dean: 'Dean' };
    const actionLabels = {
      request_edit: 'requested changes',
      reject: 'rejected the request',
      comment: 'left a comment',
      returned_to_pr: 'returned the request to PR for another review',
      returned_to_english: 'returned the request to English for another review',
      returned_to_security: 'returned the permit to the Security Office for another review'
    };
    list.replaceChildren();
    const { item, event } = latestUpdate;
    const message = document.createElement('p');
    message.className = 'club-review-notice-message';
    const role = roleLabels[event.role] || 'Approval team';
    const note = String(event.comment || '').trim();
    message.textContent = `${item.title || 'Club request'}: ${role} ${actionLabels[event.action] || 'updated the request'}${note ? `. Comment: ${note}` : '.'}`;
    list.append(message);
    dialog.dataset.pendingNotificationKeys = JSON.stringify([latestUpdate.key]);
    dialog.dataset.pendingNotificationTimestamp = String(new Date(event.createdAt || 0).getTime());
    if (!dialog.open) dialog.showModal();
    const markPendingNotificationsSeen = () => {
      try {
        const pendingKeys = JSON.parse(dialog.dataset.pendingNotificationKeys || '[]');
        const savedState = JSON.parse(localStorage.getItem(storageKey) || 'null');
        const savedKeys = Array.isArray(savedState) ? savedState : (Array.isArray(savedState?.keys) ? savedState.keys : []);
        const nextSeenThrough = Math.max(
          Number(savedState?.seenThrough) || 0,
          Number(dialog.dataset.pendingNotificationTimestamp) || 0
        );
        const nextSeenKeys = [...new Set([...savedKeys, ...pendingKeys])].slice(-100);
        localStorage.setItem(storageKey, JSON.stringify({ seenThrough: nextSeenThrough, keys: nextSeenKeys }));
        for (const key of pendingKeys) localStorage.setItem(`${storageKey}:dismissed:${encodeURIComponent(key)}`, '1');
      } catch { /* Keep the dialog usable if browser storage is unavailable. */ }
      dialog.close();
    };
    if (dismissBtn) dismissBtn.onclick = markPendingNotificationsSeen;
    dialog.oncancel = (event) => {
      event.preventDefault();
      markPendingNotificationsSeen();
    };
  } catch (error) {
    const track = document.getElementById('approvalCheckpointTrack');
    const moreList = document.getElementById('approvalCheckpointMoreList');
    const moreButton = document.getElementById('approvalCheckpointMoreBtn');
    track?.replaceChildren();
    if (moreList) {
      moreList.replaceChildren();
      if (document.getElementById('approvalCheckpointMoreDialog')?.open) {
        const message = document.createElement('p');
        message.className = 'approval-checkpoint-empty';
        message.textContent = 'Could not sync request history from the database. Check your connection and reopen All requests to try again.';
        moreList.append(message);
      }
    }
    moreButton?.classList.add('hidden');
    dialog.close();
    const status = document.getElementById('approvalCheckpointStatus');
    if (status) {
      status.textContent = 'Database sync failed · retrying';
      status.title = error?.message || 'Could not load the latest request statuses.';
      status.classList.remove('is-live');
    }
  } finally {
    approvalCheckpointRefreshInProgress = false;
  }
}

window.addEventListener('club:entry-permit-submitted', () => {
  // Review decisions reach presidents as OneSignal app notifications; the dashboard only refreshes its status list.
  if (state.clubAccount?.role === 'president') loadClubReviewNotifications(false);
});

document.getElementById('openClubRequestHistoryBtn')?.addEventListener('click', async () => {
  const dialog = document.getElementById('approvalCheckpointMoreDialog');
  const list = document.getElementById('approvalCheckpointMoreList');
  if (!dialog || !list) return;
  const syncing = document.createElement('p');
  syncing.className = 'approval-checkpoint-empty';
  syncing.textContent = 'Syncing all requests from the database…';
  list.replaceChildren(syncing);
  dialog.showModal();
  await loadClubReviewNotifications(false);
});

function startApprovalCheckpointLiveUpdates() {
  if (approvalCheckpointRefreshTimer) clearInterval(approvalCheckpointRefreshTimer);
  approvalCheckpointRefreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && state.clubAccount?.role === 'president') {
      loadClubReviewNotifications(false);
      refreshPresidentSidebarUnread({ onlyMembers: true });
    }
  }, 20000);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.clubAccount?.role === 'president') {
    loadClubReviewNotifications(false);
    refreshPresidentSidebarUnread({ onlyMembers: true });
  }
});

async function openClubPortal(initialSession = null) {
  try {
    let session = initialSession;
    if (!session) {
      const sessionResponse = await fetch('/api/club-auth/session');
      if (!sessionResponse.ok) throw new Error('Club access is temporarily unavailable. Please try again.');
      session = await sessionResponse.json();
    }
    if (!session.authenticated) {
      document.documentElement.classList.remove('auth-route-pending');
      state.clubAccount = null;
      state.applications = [];
      window.location.replace('/pages/applicant-login.html?redirect=%2Fclub-dashboard');
      return;
    }

    if (session.club && ['pr', 'english', 'security', 'sso', 'dean', 'supervisor', 'software_development'].includes(session.club.role)) {
      const routes = { software_development: '/admin', supervisor: '/dashboards/supervisor-dashboard.html', pr: '/dashboards/pr-dashboard.html', english: '/dashboards/english-dashboard.html', security: '/dashboards/security-dashboard.html', sso: '/dashboards/sso-dashboard.html', dean: '/dashboards/dean-dashboard.html' };
      window.location.assign(routes[session.club.role]);
      return;
    }

    const club = session.club;
    if (!club) throw new Error('Could not load club dashboard.');

    state.clubAccount = club;
    const canManageSpeakers = ['president', 'head'].includes(club.role);
    if (canManageSpeakers && !window.speakerDashboardScriptLoaded) {
      window.speakerDashboardScriptLoaded = true;
      const speakerScript = document.createElement('script');
      speakerScript.src = '/assets/js/speaker-request.js?v=20261119plain1';
      speakerScript.defer = true;
      speakerScript.onerror = () => { window.speakerDashboardScriptLoaded = false; };
      document.body.append(speakerScript);
    }
    clubDashboardName.textContent = club.name;
    clubDashboardLogo.src = club.image;
    clubDashboardLogo.alt = `${club.name} logo`;
    document.getElementById('clubDashboardRoleLabel').textContent = club.role === 'president'
      ? 'PRESIDENT DASHBOARD - ALL COMMITTEES'
      : `${club.committee} COMMITTEE · ${club.name}`;
    // Committee heads get the interview dashboard: one template for every committee, filled from its applications.
    const isCommitteeHead = club.role === 'head';
    document.getElementById('headDashboardView')?.classList.toggle('is-head-interview', isCommitteeHead);
    document.querySelectorAll('.head-hero-title, .head-hero-subtitle').forEach(element => { element.hidden = !isCommitteeHead; });
    const headOverview = document.getElementById('headInterviewOverview');
    // The club's owners (president and vice presidents) keep their stat tiles and get the same Recruitment Overview
    // and Next Interviews cards right after them, for the whole club.
    const isClubOwner = ['president', 'vice_president'].includes(club.role);
    const presidentStats = document.querySelector('#presidentOverviewPanel .stats-row');
    if (headOverview && isClubOwner && presidentStats) presidentStats.after(headOverview);
    if (headOverview) headOverview.hidden = !(isCommitteeHead || isClubOwner);
    const headViewAll = document.getElementById('headApplicantsViewAll');
    if (headViewAll) headViewAll.hidden = !isCommitteeHead;
    document.querySelectorAll('[data-speaker-manager-only]').forEach(element => element.classList.toggle('hidden', !canManageSpeakers));
    const isPresident = club.role === 'president';
    const canManageQuestions = ['president', 'vice_president', 'head'].includes(club.role);
    if (club.role === 'vice_president') document.getElementById('clubDashboardRoleLabel').textContent = 'VICE PRESIDENT DASHBOARD';
    // Header picture: the club's logo shown as a flag (set through the CSSOM, no inline style attribute).
    const dashboardHeader = document.querySelector('#headDashboardView .committee-top');
    if (dashboardHeader) {
      if (club.image) dashboardHeader.style.setProperty('--club-flag', `url("${new URL(club.image, location.href).href.replace(/["\\\n]/g, '')}")`);
      else dashboardHeader.style.removeProperty('--club-flag');
    }
    // Sidebar header: the club's logo, name and dashboard type.
    const sidebarLogo = document.getElementById('presidentSidebarLogo');
    if (sidebarLogo) { sidebarLogo.src = club.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp'; sidebarLogo.alt = `${club.name} logo`; }
    const sidebarName = document.getElementById('presidentSidebarName');
    if (sidebarName) sidebarName.textContent = club.name;
    const sidebarRole = document.getElementById('presidentSidebarRole');
    if (sidebarRole) sidebarRole.textContent = { president: 'President Dashboard', vice_president: 'Vice President Dashboard' }[club.role] || 'Head Dashboard';
    document.getElementById('presidentClubStatusPanel')?.classList.toggle('hidden', !isPresident);
    const presidentStatusSelect = document.getElementById('presidentClubStatusSelect');
    if (presidentStatusSelect) presidentStatusSelect.value = ['open', 'opening-soon', 'full', 'closed'].includes(club.status) ? club.status : 'open';
    const presidentStatusFeedback = document.getElementById('presidentClubStatusFeedback');
    if (presidentStatusFeedback) presidentStatusFeedback.textContent = '';
    const contentStudioButton = document.getElementById('openContentStudioBtn');
    if (contentStudioButton) {
      const hasAssignedContent = isPresident || club.hasAssignedContent === true;
      contentStudioButton.classList.toggle('hidden', !hasAssignedContent);
      contentStudioButton.textContent = isPresident ? 'Open Content Studio' : 'Assigned content task';
    }
    const attendanceCommittee = String(club.committee || '').trim().toLowerCase();
    const isItCommitteeHead = club.role === 'head'
      && (/(^|[^a-z])it([^a-z]|$)/.test(attendanceCommittee) || attendanceCommittee.includes('information technology'));
    const canManageAttendanceTools = isPresident || isItCommitteeHead;
    const canViewAttendanceHistory = isPresident || club.role === 'head';
    presidentHeadManager.classList.toggle('hidden', club.role !== 'president');
    presidentFormManager.classList.toggle('hidden', !canManageQuestions);
    const canViewClubOperations = canManageQuestions;
    presidentSidebar.classList.toggle('hidden', !canViewClubOperations);
    presidentDashboardLayout.classList.toggle('is-president', canViewClubOperations);
    (document.getElementById('presidentDashboardLayout') || presidentSidebar).querySelectorAll('[data-president-only]').forEach((item) => item.classList.toggle('hidden', !isPresident));
    document.getElementById('approvalCheckpointPanel')?.classList.toggle('hidden', club.role !== 'president');
    document.getElementById('openMemberManagerBtn')?.classList.toggle('hidden', !['president', 'vice_president', 'head'].includes(club.role));
    const attendanceButton = document.getElementById('openAttendanceManagerBtn');
    attendanceButton?.classList.toggle('hidden', !canViewAttendanceHistory);
    attendanceButton?.setAttribute('aria-label', canManageAttendanceTools ? 'Event attendance and history' : 'Attendance history');
    if (attendanceButton?.firstChild?.nodeType === Node.TEXT_NODE) {
      attendanceButton.firstChild.textContent = canManageAttendanceTools ? 'Event attendance ' : 'Attendance history ';
    }
    const attendanceDialog = document.getElementById('attendanceQrDialog');
    if (attendanceDialog) {
      attendanceDialog.dataset.historyOnly = String(!canManageAttendanceTools);
      attendanceDialog.dataset.selfCheckin = String(canViewAttendanceHistory);
      attendanceDialog.dataset.clubId = String(club.id);
      const attendanceDescription = document.getElementById('attendanceDialogDescription');
      if (attendanceDescription) attendanceDescription.textContent = canManageAttendanceTools
        ? 'QR codes refresh every 15 seconds. You can also record your own attendance.'
        : 'Record your own attendance and browse your club’s attendance history.';
    }
    document.getElementById('attendanceDelegationPanel')?.classList.toggle('hidden', !canManageAttendanceTools);
    // Entry permits are owned by the club president; committee heads cannot create them.
    document.getElementById('openEntryPermitDialogBtn')?.classList.toggle('hidden', !isPresident);
    interviewFormManager.classList.add('hidden');
    toggleInterviewFormBtn.classList.remove('hidden');
    toggleInterviewFormBtn.setAttribute('aria-expanded', 'false');
    toggleInterviewFormBtn.textContent = 'Manage interview questions';
    if (club.role === 'president') {
      const allowedSections = new Set(['presidentOverviewPanel', 'presidentClubStatusPanel', 'presidentHeadManager', 'presidentFormManager', 'interviewFormManager', 'presidentApplicantsPanel', 'clubRegistrationsPanel', 'speakerRequestDashboardPanel', 'speakerInviteDashboardPanel']);
      let savedSection = '';
      const navigationEntry = window.performance?.getEntriesByType?.('navigation')?.[0];
      const isReloadNavigation = navigationEntry?.type === 'reload' || (!navigationEntry && window.performance?.navigation?.type === 1);
      if (isReloadNavigation) {
        try { savedSection = localStorage.getItem(`miu-club-dashboard-section:${club.id}`) || ''; } catch { /* Start at Overview when storage is unavailable. */ }
      }
      setPresidentDashboardSection(allowedSections.has(savedSection) ? savedSection : 'presidentOverviewPanel');
    } else {
      setPresidentDashboardSection('presidentOverviewPanel');
    }
    if (location.hash === '#speakerRequestDashboardPanel' && canManageSpeakers) setPresidentDashboardSection('speakerRequestDashboardPanel');
    document.getElementById('interviewFormHeading').textContent = club.role !== 'head'
      ? 'Club interview questions'
      : `${club.committee} interview questions`;
    document.getElementById('interviewFormDescription').textContent = club.role !== 'head'
      ? 'These questions are used when you review applicants in your club dashboard.'
      : 'These questions are used when you review applicants assigned to your committee.';
    showView('head');
    document.documentElement.classList.remove('auth-route-pending');
    const dashboardLoads = club.role === 'president'
      ? [loadApplications()]
      : [loadApplications(), loadInterviewForm(), loadPresidentApplicationForm()];
    if (club.role === 'president') {
      // Paint the overview first; prepare its nested management sections in
      // ordered background stages so they are ready before the user opens them.
      window.siteStartup?.afterStartup?.(async () => {
        const results = await Promise.allSettled([loadInterviewForm(), loadCommitteeHeads()]);
        if (results[0].status === 'rejected') {
          const feedback = document.getElementById('interviewFormFeedback');
          if (feedback) { feedback.textContent = results[0].reason?.message || 'Interview questions could not be loaded.'; feedback.classList.add('is-error'); }
        }
        if (results[1].status === 'rejected') {
          const feedback = document.getElementById('committeeHeadFeedback');
          if (feedback) { feedback.textContent = results[1].reason?.message || 'Committee heads could not be loaded.'; feedback.classList.add('is-error'); }
        }
      });
      window.siteStartup?.afterStartup?.(async () => {
        const results = await Promise.allSettled([
          loadPresidentApplicationForm(),
          loadClubReviewNotifications(false),
          loadClubMembers()
        ]);
        if (results[0].status === 'rejected') {
          const feedback = document.getElementById('presidentFormFeedback');
          if (feedback) { feedback.textContent = results[0].reason?.message || 'The application form could not be loaded.'; feedback.classList.add('is-error'); }
        }
      });
    } else {
      if (club.role === 'head') window.siteStartup?.afterStartup?.(() => loadClubMembers());
    }
    await Promise.all(dashboardLoads);
    if (club.role === 'president') startApprovalCheckpointLiveUpdates();
  } catch (error) {
    document.documentElement.classList.remove('auth-route-pending');
    const feedback = document.createElement('p');
    feedback.textContent = error.message || 'Could not load your club dashboard. Please try again.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'secondary-btn';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => openClubPortal());
    views.authLoading.replaceChildren(feedback, retry);
    showView('authLoading');
  }
}

function setPresidentDashboardSection(sectionId) {
  if (['speakerRequestDashboardPanel', 'speakerInviteDashboardPanel'].includes(sectionId) && !['president', 'head'].includes(state.clubAccount?.role)) sectionId = 'presidentOverviewPanel';
  const sectionIds = ['presidentOverviewPanel', 'presidentClubStatusPanel', 'presidentHeadManager', 'presidentFormManager', 'interviewFormManager', 'presidentApplicantsPanel', 'clubRegistrationsPanel', 'speakerRequestDashboardPanel', 'speakerInviteDashboardPanel', 'reportInlinePanel'];
  if (state.clubAccount?.role === 'president' && sectionIds.includes(sectionId)) {
    try { localStorage.setItem(`miu-club-dashboard-section:${state.clubAccount.id}`, sectionId); } catch { /* The section still changes for this visit. */ }
  }
  sectionIds.forEach((id) => document.getElementById(id)?.classList.toggle('hidden', id !== sectionId));
  toggleInterviewFormBtn.classList.add('hidden');
  presidentSidebar?.querySelectorAll('[data-dashboard-section]').forEach((item) => {
    item.classList.toggle('is-active', item.dataset.dashboardSection === sectionId);
  });
  const unreadSection = ({ presidentHeadManager: 'committeeHeads', presidentApplicantsPanel: 'applicants' })[sectionId];
  window.dashboardUnread?.activate(unreadSection || '');
  if (sectionId === 'clubRegistrationsPanel') loadClubEventRegistrations();
}

let clubRegistrationsLoadVersion = 0;
async function loadClubEventRegistrations() {
  const message = document.getElementById('clubRegistrationsMessage');
  const list = document.getElementById('clubRegistrationsList');
  if (!message || !list) return;
  const version = ++clubRegistrationsLoadVersion;
  message.textContent = 'Loading registrations…';
  message.classList.remove('is-error');
  try {
    const response = await fetch('/api/club/event-registrations', { credentials: 'same-origin', cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Could not load registrations.');
    if (version !== clubRegistrationsLoadVersion) return;
    const events = Array.isArray(data) ? data : [];
    const total = events.reduce((sum, event) => sum + (Array.isArray(event.registrations) ? event.registrations.length : 0), 0);
    message.textContent = `${events.length} event${events.length === 1 ? '' : 's'} · ${total} registration${total === 1 ? '' : 's'}.`;
    list.innerHTML = events.map(event => `<article class="club-registration-event"><header><div><h4>${escapeHtml(event.title)}</h4><p>${[event.date, event.time ? (window.formatSiteTime?.(event.time) || event.time) : '', event.location].filter(Boolean).map(escapeHtml).join(' · ') || 'Date and location not set'}</p></div><strong>${(event.registrations || []).length}</strong></header>${event.registrations?.length ? `<ul>${event.registrations.map(person => `<li><div><strong>${escapeHtml(person.name)}</strong><a href="mailto:${escapeHtml(person.email)}">${escapeHtml(person.email)}</a></div><time>${person.registeredAt ? escapeHtml(window.formatSiteTime?.(person.registeredAt) || new Date(person.registeredAt).toLocaleString()) : ''}</time></li>`).join('')}</ul>` : '<p class="club-registration-empty">No one has registered yet.</p>'}</article>`).join('') || '<p class="club-registration-empty">No club events are available yet.</p>';
  } catch (error) {
    if (version !== clubRegistrationsLoadVersion) return;
    message.textContent = error.message || 'Could not load registrations.';
    message.classList.add('is-error');
    list.replaceChildren();
  }
}
document.getElementById('refreshClubRegistrationsBtn')?.addEventListener('click', loadClubEventRegistrations);

// Overview quick actions that open a dashboard section.
document.querySelectorAll('[data-quick-section]').forEach((button) => button.addEventListener('click', () => {
  if (['president', 'head'].includes(state.clubAccount?.role)) setPresidentDashboardSection(button.dataset.quickSection);
}));

document.getElementById('presidentOverviewApplicantsBtn')?.addEventListener('click', () => {
  if (['president', 'head'].includes(state.clubAccount?.role)) setPresidentDashboardSection('presidentApplicantsPanel');
  else document.getElementById('applicationsList')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

presidentSidebar?.querySelectorAll('[data-dashboard-section]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    setPresidentDashboardSection(link.dataset.dashboardSection);
  });
});

function renderCategoryChips() {
  const container = document.getElementById('categoryChips');
  if (!container) return;
  const rawCats = [...new Set(state.clubs.map((c) => c.category).filter(Boolean))];
  const chips = [
    { value: 'All', label: 'All Clubs' },
    { value: '__recruiting__', label: 'Recruiting' },
    ...rawCats.map((cat) => ({ value: cat, label: cat }))
  ];
  container.innerHTML = chips
    .map(
      (chip) => `<button type="button" class="category-chip${state.activeCategory === chip.value ? ' active' : ''}" data-cat="${escapeHtml(chip.value)}" aria-pressed="${state.activeCategory === chip.value}">${escapeHtml(chip.label)}</button>`
    )
    .join('');

  container.querySelectorAll('.category-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.activeCategory = chip.dataset.cat;
      renderClubGrid();
    });
  });

  // Arrows (and the mouse wheel) move the category row on wide screens.
  const scroller = container.closest('.clubs-chips-scroller');
  if (scroller && !scroller.dataset.ready) {
    scroller.dataset.ready = 'true';
    const prev = scroller.querySelector('.is-prev'), next = scroller.querySelector('.is-next');
    const sync = () => {
      prev.hidden = container.scrollLeft <= 2;
      next.hidden = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2;
    };
    scroller.querySelectorAll('[data-chips-step]').forEach(button => button.addEventListener('click', () => {
      container.scrollBy({ left: Number(button.dataset.chipsStep) * container.clientWidth * 0.7, behavior: 'smooth' });
    }));
    container.addEventListener('scroll', sync, { passive: true });
    container.addEventListener('wheel', event => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || container.scrollWidth <= container.clientWidth) return;
      event.preventDefault();
      container.scrollLeft += event.deltaY;
    }, { passive: false });
    window.addEventListener('resize', sync);
    requestAnimationFrame?.(sync);
  }
  if (scroller) requestAnimationFrame?.(() => scroller.querySelector('.is-next').hidden = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2);

  const filterBtn = document.getElementById('clubFilterToggleBtn');
  if (filterBtn) {
    const isFiltering = state.activeCategory !== 'All';
    filterBtn.classList.toggle('is-active', isFiltering);
    filterBtn.setAttribute('aria-pressed', String(state.activeCategory === '__recruiting__'));
  }
}

function initSearchAndFilterControls() {
  const searchInput = document.getElementById('clubSearchInput');
  const clearBtn = document.getElementById('clearFiltersBtn');
  const filterBtn = document.getElementById('clubFilterToggleBtn');

  if (searchInput && !searchInput.dataset.initialized) {
    searchInput.dataset.initialized = 'true';
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.toLowerCase().trim();
      renderClubGrid();
    });
  }

  if (filterBtn && !filterBtn.dataset.initialized) {
    filterBtn.dataset.initialized = 'true';
    filterBtn.addEventListener('click', () => {
      state.activeCategory = state.activeCategory === '__recruiting__' ? 'All' : '__recruiting__';
      renderClubGrid();
    });
  }

  if (clearBtn && !clearBtn.dataset.initialized) {
    clearBtn.dataset.initialized = 'true';
    clearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.activeCategory = 'All';
      if (searchInput) searchInput.value = '';
      renderClubGrid();
    });
  }
}

// Featured Clubs rotates through the clubs that are open for recruitment, the same way
// "What's Happening at MIU?" rotates events: arrows on wide screens, autoplay on phones.
let featuredClubsSource;
let featuredClubsList = [];
let featuredIndex = 0;
let featuredTimer = null;
const featuredWide = window.matchMedia('(min-width: 741px)');
const featuredReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function renderFeaturedClubs(clubs) {
  const section = document.getElementById('featuredClubs');
  if (!section || featuredClubsSource === clubs) return;
  featuredClubsSource = clubs;
  const ordered = getOrderedClubs(clubs);
  const open = ordered.filter((club) => club.status === 'open');
  featuredClubsList = open.length ? open : ordered.slice(0, 3);
  if (featuredIndex >= featuredClubsList.length) featuredIndex = 0;
  section.hidden = featuredClubsList.length === 0;
  drawFeaturedClubs();
}

function moveFeaturedClubs(step) {
  if (featuredClubsList.length < 2) return;
  featuredIndex = (featuredIndex + step + featuredClubsList.length) % featuredClubsList.length;
  drawFeaturedClubs();
}

function syncFeaturedTimer() {
  if (featuredTimer) clearInterval(featuredTimer);
  featuredTimer = null;
  if (!featuredWide.matches && featuredClubsList.length > 1 && document.visibilityState === 'visible' && !featuredReducedMotion.matches) {
    featuredTimer = setInterval(() => {
      if (document.activeElement?.closest('#featuredClubs')) return;
      moveFeaturedClubs(1);
    }, 2500);
  }
}

function drawFeaturedClubs() {
  const track = document.getElementById('featuredClubsTrack');
  const dots = document.getElementById('featuredClubsDots');
  if (!track || !dots) return;
  const total = featuredClubsList.length;
  const shown = Math.min(featuredWide.matches ? 3 : 1, total);
  const featured = Array.from({ length: shown }, (_, offset) => featuredClubsList[(featuredIndex + offset) % total]);
  track.innerHTML = featured.map((club) => {
    const hasMembers = Number.isFinite(club.members) && club.members > 0;
    const count = hasMembers ? club.members : Number(club.applicants) || 0;
    const label = hasMembers ? (count === 1 ? 'Member' : 'Members') : (count === 1 ? 'Applicant' : 'Applicants');
    const id = Number(club.id);
    return `
    <article class="miu-featured-card">
      ${club.image ? `<img class="miu-featured-image" src="${escapeHtml(getClubCardImageUrl(club.image))}" alt="" loading="lazy" decoding="async" />` : ''}
      <span class="miu-featured-status status-pill status-${escapeHtml(club.status)}">${club.status === 'open' ? 'Recruiting' : escapeHtml(getClubStatusLabel(club.status))}</span>
      <div class="miu-featured-copy">
        <a class="miu-featured-details" href="/?club=${id}"><strong>${escapeHtml(club.name)}</strong></a>
        <span>${escapeHtml(club.tagline || club.category || '')}</span>
      </div>
      <div class="miu-featured-footer">
        <span class="miu-featured-count">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="7" r="3"/><circle cx="17" cy="8.5" r="2.3"/><path d="M3 20v-1.5a5.5 5.5 0 0 1 11 0V20H3Zm12 0v-1.5a6.8 6.8 0 0 0-1.1-3.7A4.5 4.5 0 0 1 21 18.8V20h-6Z"/></svg>
          <strong>${count}</strong> ${label}
        </span>
        ${club.status === 'open' ? `<a class="miu-featured-apply" href="/?apply=${id}" aria-label="Apply now to ${escapeHtml(club.name)}">Apply Now <span aria-hidden="true">→</span></a>` : ''}
      </div>
    </article>`;
  }).join('');
  track.querySelectorAll('.miu-featured-image').forEach((image) => {
    image.addEventListener('error', () => image.remove(), { once: true });
  });
  track.scrollLeft = 0;
  track.onscroll = null;
  dots.hidden = total < 2;
  dots.innerHTML = total > 1 ? featuredClubsList.map((club, index) => `
    <button type="button" data-featured="${index}" aria-label="Show ${escapeHtml(club.name)}" aria-current="${index === featuredIndex}"></button>
  `).join('') : '';
  dots.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    const hadFocus = document.activeElement === button;
    featuredIndex = Number(button.dataset.featured);
    drawFeaturedClubs();
    if (hadFocus) dots.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
  }));
  const prev = document.getElementById('featuredPrev');
  const next = document.getElementById('featuredNext');
  if (prev) { prev.hidden = total <= shown; prev.onclick = () => moveFeaturedClubs(-1); }
  if (next) { next.hidden = total <= shown; next.onclick = () => moveFeaturedClubs(1); }
  if (!track.dataset.swipeReady) {
    track.dataset.swipeReady = 'true';
    let startX = null;
    track.addEventListener('pointerdown', (event) => { startX = event.clientX; });
    track.addEventListener('pointerup', (event) => {
      if (startX === null) return;
      const delta = event.clientX - startX;
      startX = null;
      if (Math.abs(delta) > 40) moveFeaturedClubs(delta < 0 ? 1 : -1);
    });
    track.addEventListener('pointercancel', () => { startX = null; });
  }
  syncFeaturedTimer();
}

document.addEventListener('visibilitychange', syncFeaturedTimer);
featuredWide.addEventListener('change', drawFeaturedClubs);
featuredReducedMotion.addEventListener('change', syncFeaturedTimer);

function renderClubGrid() {
  if (!clubGrid) return;
  renderCategoryChips();
  initSearchAndFilterControls();

  const openCount = state.clubs.filter((club) => club.status === 'open').length;
  const fullCount = state.clubs.filter((club) => club.status === 'full').length;
  const openingSoonCount = state.clubs.filter((club) => club.status === 'opening-soon').length;
  if (totalClubsStat) totalClubsStat.textContent = state.clubs.length;
  if (openClubsStat) openClubsStat.textContent = openCount;
  if (fullClubsStat) fullClubsStat.textContent = fullCount;
  if (openingSoonClubsStat) openingSoonClubsStat.textContent = openingSoonCount;
  renderFeaturedClubs(state.clubs);

  const filteredClubs = state.clubs.filter((club) => {
    const matchesCat = state.activeCategory === 'All'
      || (state.activeCategory === '__recruiting__' ? club.status === 'open' : club.category === state.activeCategory);
    const q = state.searchQuery;
    const matchesSearch = window.MiuSearch.matchesSearch(q, club.name, club.tagline, club.category, club.committee, club.description);
    return matchesCat && matchesSearch;
  });

  const emptyState = document.getElementById('emptyClubsState');
  if (emptyState) {
    emptyState.classList.toggle('hidden', filteredClubs.length > 0);
  }

  clubGrid.innerHTML = getOrderedClubs(filteredClubs)
    .map((club) => {
      const hasMembers = Number.isFinite(club.members) && club.members > 0;
      const statCount = hasMembers ? club.members : (Number(club.applicants) || 0);
      const statLabel = hasMembers ? 'Members' : 'Applicants';
      const statusText = club.status === 'open' ? 'Recruiting' : getClubStatusLabel(club.status);
      return `
        <article class="club-card clubs-banner-card is-clickable${club.pinned ? ' is-pinned' : ''}" data-club-id="${club.id}">
          <div class="club-image-wrap clubs-banner-media">
            <img class="club-image${club.imageFit === 'contain' ? ' club-image-contain' : ''}" src="${escapeHtml(getClubCardImageUrl(club.image))}"${getClubCardImageCrossOrigin(getClubCardImageUrl(club.image))} alt="${escapeHtml(club.name)} activities" loading="lazy" decoding="async" />
          </div>

          <div class="club-card-content clubs-banner-body">
            <div class="club-card-header clubs-banner-top">
              <div class="clubs-banner-heading">
                <div class="club-name">${escapeHtml(club.name)}${club.pinned ? ' <span class="club-pin-label">Pinned</span>' : ''}</div>
                <div class="club-tagline">${escapeHtml(club.tagline || club.category || '')}</div>
              </div>
              <span class="status-pill clubs-banner-status status-${escapeHtml(club.status)}">${escapeHtml(statusText)}</span>
            </div>

            <div class="clubs-banner-footer">
              <div class="clubs-banner-count">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="7" r="3"/><circle cx="17" cy="8.5" r="2.3"/><path d="M3 20v-1.5a5.5 5.5 0 0 1 11 0V20H3Zm12 0v-1.5a6.8 6.8 0 0 0-1.1-3.7A4.5 4.5 0 0 1 21 18.8V20h-6Z"/></svg>
                <strong>${statCount}</strong> <span>${statLabel}</span>
              </div>
              <div class="club-actions clubs-banner-actions">
                <button class="clubs-banner-view-btn" type="button" data-action="view-club" data-id="${club.id}">Details</button>
                ${club.status === 'open'
                  ? `<button class="clubs-banner-apply-btn" type="button" data-action="apply-club" data-id="${club.id}">Apply <span aria-hidden="true">→</span></button>`
                  : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  clubGrid.querySelectorAll('.club-image').forEach((image) => {
    image.addEventListener('error', () => image.remove());
    if (image.complete && image.naturalWidth) applyClubCardTintFromImage(image);
    else image.addEventListener('load', () => applyClubCardTintFromImage(image), { once: true });
  });

  clubGrid.querySelectorAll('[data-action="view-club"]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const clubId = Number(btn.dataset.id);
      if (Number.isSafeInteger(clubId) && typeof openClubDetail === 'function') openClubDetail(clubId);
    });
  });

  clubGrid.querySelectorAll('.club-card[data-club-id]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a')) return;
      const clubId = Number(card.dataset.clubId);
      if (Number.isSafeInteger(clubId) && typeof openClubDetail === 'function') openClubDetail(clubId);
    });
  });

  clubGrid.querySelectorAll('[data-action="apply-club"]').forEach((btn) => {
    btn.addEventListener('click', () => openApplicationForm(Number(btn.dataset.id)));
  });

  renderEventsSlideshow();
  renderTodayEvents();
}

function getAllEvents() {
  const clubEvents = (state.clubs || []).flatMap((club) =>
    (Array.isArray(club.events) ? club.events : []).map((event, eventIndex) => ({ ...event, clubId: club.id, clubName: club.name, clubImage: club.image, eventIndex }))
  );
  const universityEvents = (state.universityContent || []).filter((item) => item.type === 'event').map((event, index) => ({
    ...event, clubId: 0, clubName: event.organization?.name || 'Misr International University',
    clubImage: event.organization?.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png', eventIndex: event.id, university: true,
    universityContentId: event.id
  }));
  return [...clubEvents, ...universityEvents];
}

async function refreshUniversityContentFromDatabase() {
  const refreshId = ++universityContentRefreshId;
  try {
    const response = await fetch('/api/university-content', { cache: 'no-cache' });
    if (!response.ok) throw new Error('University updates are unavailable.');
    const latest = await response.json();
    if (refreshId !== universityContentRefreshId) return;
    const nextItems = Array.isArray(latest) ? latest : [];
    if (samePublicData(nextItems, state.universityContent)) return;
    state.universityContent = nextItems;
    writePublicDataCache(publicDataCacheKeys.universityContent, nextItems);
  } catch {
    // Keep the last public snapshot visible when the database is temporarily unavailable.
    return;
  }
  renderEventsSlideshow();
  renderTodayEvents();
  window.refreshOpenCalendar?.();
}

function parseEventDate(value) {
  const text = String(value || '').trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(`${text}T00:00:00`) : new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function startOfLocalDay(value) {
  const day = new Date(value);
  day.setHours(0, 0, 0, 0);
  return day;
}

// layout.js (which defines window.formatSiteTime) loads after this file, so the first
// render formats 24-hour times itself.
function formatHomeTime(value) {
  if (!value) return '';
  const formatted = window.formatSiteTime?.(value);
  if (formatted) return formatted;
  const clock = String(value).match(/^(\d{1,2}):(\d{2})/);
  return clock ? `${Number(clock[1]) % 12 || 12}:${clock[2]} ${Number(clock[1]) < 12 ? 'AM' : 'PM'}` : String(value);
}

function renderTodayEvents() {
  const strip = document.getElementById('todayEvents');
  if (!strip) return;
  const previousScroll = strip.querySelector('.today-events-viewport')?.scrollLeft || 0;
  strip.todayEventsCleanup?.();
  strip.todayEventsObserver?.disconnect();
  const start = startOfLocalDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const events = getAllEvents()
    .map((event) => ({ ...event, parsed: parseEventDate(event.date) }))
    .filter((event) => event.parsed && event.parsed >= start && event.parsed < end)
    .sort((left, right) => left.parsed - right.parsed);
  if (!events.length) {
    strip.innerHTML = '';
    strip.classList.add('hidden');
    return;
  }
  strip.innerHTML = `<div class="today-events-head">
      <span class="today-events-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v5m8-5v5M3 10h18m-12 5h2m4 0h2m-8 3h2"/></svg></span>
      <span class="today-events-heading"><span class="today-events-label" id="todayEventsLabel">Happening Today</span><span class="today-events-sub">Don’t miss today’s events and activities at MIU.</span></span>
      <a class="today-events-all" href="/pages/events.html">View All <span aria-hidden="true">→</span></a>
    </div><div class="today-events-viewport" tabindex="0" role="region" aria-labelledby="todayEventsLabel" aria-roledescription="carousel">${events.map((event) => {
    const picture = window.miuEventPictures(event, 160)[0];
    const time = event.time ? formatHomeTime(event.time) : 'Today';
    return `
      <a class="today-event-chip" href="${event.university ? `/pages/event.html?university=${event.id}` : `/pages/event.html?club=${event.clubId}&event=${event.eventIndex}`}" data-club="${event.clubId}" data-idx="${event.eventIndex}">
        ${picture ? `<img class="${picture.isLogo ? 'university-brand-image' : ''}" src="${escapeHtml(picture.src)}" alt="" loading="lazy" decoding="async" />` : ''}
        <span class="today-event-title">${escapeHtml(event.title || 'Event')}</span>
        <span class="today-event-time"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${escapeHtml(time)}</span>
        <span class="today-event-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m10 6 6 6-6 6"/></svg></span>
      </a>`;
  }).join('')}</div><div class="today-events-dots" role="group" aria-label="Today’s events pages"></div><div class="today-events-controls"><button class="today-events-arrow" type="button" data-today-direction="-1" aria-label="Previous events" aria-controls="todayEventsTrack"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><button class="today-events-arrow" type="button" data-today-direction="1" aria-label="Next events" aria-controls="todayEventsTrack"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button></div>`;
  strip.classList.remove('hidden');
  const viewport = strip.querySelector('.today-events-viewport');
  viewport.id = 'todayEventsTrack';
  viewport.scrollLeft = previousScroll;
  const arrows = strip.querySelectorAll('[data-today-direction]');
  const chips = [...viewport.querySelectorAll('.today-event-chip')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  let autoplayPaused = strip.dataset.autoplayPaused === 'true', interacting = false;
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.className = 'today-events-arrow today-events-pause';
  pause.setAttribute('aria-controls', viewport.id);
  strip.querySelector('.today-events-controls').prepend(pause);
  const syncPause = () => {
    pause.setAttribute('aria-label', autoplayPaused ? 'Play event timeline' : 'Pause event timeline');
    pause.setAttribute('aria-pressed', String(autoplayPaused));
    pause.innerHTML = autoplayPaused ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>';
    pause.hidden = chips.length < 2 || reducedMotion.matches;
  };
  const stops = () => {
    const end = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const left = viewport.getBoundingClientRect().left;
    return [...new Set([0, ...chips.map(chip => Math.round(Math.min(end, Math.max(0, chip.getBoundingClientRect().left - left + viewport.scrollLeft - 2)))), end])].sort((a, b) => a - b);
  };
  const syncArrows = () => {
    const end = viewport.scrollWidth - viewport.clientWidth;
    arrows[0].disabled = viewport.scrollLeft <= 2;
    arrows[1].disabled = viewport.scrollLeft >= end - 2;
    const left = viewport.getBoundingClientRect().left;
    const current = chips.find(chip => chip.getBoundingClientRect().left >= left - 3) || chips[chips.length - 1];
    chips.forEach(chip => chip.classList.toggle('is-current', chip === current));
    const pages = stops();
    const dots = strip.querySelector('.today-events-dots');
    if (dots) {
      if (dots.childElementCount !== (pages.length > 1 ? pages.length : 0)) {
        dots.replaceChildren(...(pages.length > 1 ? pages : []).map((_, index) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', `Show page ${index + 1} of ${pages.length}`);
          dot.addEventListener('click', () => viewport.scrollTo({ left: stops()[index] ?? 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' }));
          return dot;
        }));
      }
      const active = pages.reduce((found, position, index) => (position <= viewport.scrollLeft + 3 ? index : found), 0);
      [...dots.children].forEach((dot, index) => dot.setAttribute('aria-current', String(index === active)));
    }
  };
  const move = (direction, loop = false) => {
    const positions = stops();
    const next = direction > 0 ? positions.find(left => left > viewport.scrollLeft + 3) : positions.findLast(left => left < viewport.scrollLeft - 3);
    viewport.scrollTo({ left: next ?? (loop ? 0 : viewport.scrollLeft), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  };
  pause.addEventListener('click', () => {
    autoplayPaused = !autoplayPaused;
    strip.dataset.autoplayPaused = String(autoplayPaused);
    syncPause();
  });
  strip.addEventListener('pointerenter', () => { interacting = true; }, { signal: controller.signal });
  strip.addEventListener('pointerleave', () => { interacting = false; }, { signal: controller.signal });
  strip.addEventListener('pointerdown', () => { interacting = true; }, { signal: controller.signal });
  strip.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') interacting = false; }, { signal: controller.signal });
  strip.addEventListener('pointercancel', () => { interacting = false; }, { signal: controller.signal });
  const timer = setInterval(() => {
    if (!document.hidden && !autoplayPaused && !interacting && !reducedMotion.matches && !strip.contains(document.activeElement) && viewport.scrollWidth > viewport.clientWidth + 2) move(1, true);
  }, 2500);
  strip.todayEventsCleanup = () => { clearInterval(timer); controller.abort(); };
  reducedMotion.addEventListener('change', syncPause, { signal: controller.signal });
  syncPause();
  arrows.forEach(button => button.addEventListener('click', () => move(Number(button.dataset.todayDirection))));
  viewport.addEventListener('scroll', syncArrows, { passive: true });
  viewport.addEventListener('keydown', event => {
    if (event.target !== viewport || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') viewport.scrollTo({ left: event.key === 'Home' ? 0 : viewport.scrollWidth, behavior: 'instant' });
    else move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  let drag = null, suppressClickUntil = 0;
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: viewport.scrollLeft, active: false };
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!drag.active && Math.abs(delta) < 8) return;
    drag.active = true;
    viewport.classList.add('is-dragging');
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    event.preventDefault();
    viewport.scrollLeft = drag.left - delta;
  });
  const stopDrag = () => {
    if (drag?.active) suppressClickUntil = Date.now() + 400;
    drag = null;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);
  viewport.addEventListener('lostpointercapture', stopDrag);
  viewport.addEventListener('pointerleave', () => { if (!drag?.active) drag = null; });
  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('click', event => {
    if (Date.now() < suppressClickUntil) { event.preventDefault(); event.stopImmediatePropagation(); }
  }, true);
  if (typeof ResizeObserver === 'function') {
    strip.todayEventsObserver = new ResizeObserver(syncArrows);
    strip.todayEventsObserver.observe(viewport);
  }
  syncArrows();
  strip.querySelectorAll('.today-event-chip').forEach((chip) => chip.addEventListener('click', (clickEvent) => {
    const event = events.find((item) => Number(item.clubId) === Number(chip.dataset.club) && item.eventIndex === Number(chip.dataset.idx));
    if (event && typeof window.openEventModal === 'function') {
      clickEvent.preventDefault();
      window.openEventModal(event);
    }
  }));
}

let slideIndex = 0;
let slideTimer = null;
let slideItemCount = 0;
let suppressSlideClickUntil = 0;
const wideHome = window.matchMedia('(min-width: 741px)');

function syncSlideTimer() {
  if (slideTimer) clearInterval(slideTimer);
  slideTimer = null;
  if (!wideHome.matches && slideItemCount > 1 && document.visibilityState === 'visible' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    slideTimer = setInterval(() => {
      if (document.activeElement?.closest('#eventsSlideshow')) return;
      slideIndex = (slideIndex + 1) % slideItemCount;
      renderEventsSlideshow();
    }, 2500);
  }
}

document.addEventListener('visibilitychange', syncSlideTimer);
wideHome.addEventListener('change', syncSlideTimer);

// MIU events appear in "Upcoming" only with a real date from today up to one year ahead;
// undated items and far-future placeholder dates (for example 2099) stay out.
const UPCOMING_HORIZON_DAYS = 366;
function isUpcomingUniversityEvent(item, today = startOfLocalDay(new Date())) {
  if (item.contentType !== 'event' || !/^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '').trim())) return false;
  const date = parseEventDate(item.date);
  const horizon = new Date(today);
  horizon.setDate(horizon.getDate() + UPCOMING_HORIZON_DAYS);
  return Boolean(date) && date >= today && date <= horizon;
}

// MIU and faculty announcements and polls also appear in "Upcoming", but only while they are new: the newest
// ones from the last 7 days, shown after the events.
const SLIDESHOW_ANNOUNCEMENT_DAYS = 7;
const SLIDESHOW_ANNOUNCEMENT_LIMIT = 6;
function recentUniversityAnnouncements(items, today = startOfLocalDay(new Date())) {
  const since = new Date(today);
  since.setDate(since.getDate() - SLIDESHOW_ANNOUNCEMENT_DAYS);
  return items.filter((item) => item.contentType !== 'event')
    .map((item) => ({ ...item, parsedDate: parseEventDate(item.publishedAt || item.createdAt) }))
    .filter((item) => item.parsedDate && item.parsedDate >= since)
    .sort((left, right) => right.parsedDate - left.parsedDate)
    .slice(0, SLIDESHOW_ANNOUNCEMENT_LIMIT);
}

// An event leaves "Upcoming" once it is over: at its end time when one is set, otherwise at the end of its day.
function eventIsOver(item, now = new Date()) {
  const day = parseEventDate(item.date);
  if (!day) return false;
  const end = new Date(day);
  const endTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(item.endTime || '')) ? item.endTime : '';
  if (endTime) end.setHours(Number(endTime.slice(0, 2)), Number(endTime.slice(3, 5)), 0, 0);
  else end.setDate(end.getDate() + 1);
  return now >= end;
}

function renderEventsSlideshow() {
  const track = document.getElementById('eventsSlideshowTrack');
  const dots = document.getElementById('eventsSlideshowDots');
  if (!track || !dots) return;
  if (!track.dataset.swipeReady) {
    track.dataset.swipeReady = 'true';
    let swipeStart = null;
    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
      swipeStart = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    track.addEventListener('pointerup', (event) => {
      if (!swipeStart) return;
      const deltaX = event.clientX - swipeStart.x;
      const deltaY = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
      suppressSlideClickUntil = Date.now() + 500;
      const slideCount = track.querySelectorAll('.event-slide').length;
      if (slideCount < 2) return;
      slideIndex = (slideIndex + (deltaX < 0 ? 1 : -1) + slideCount) % slideCount;
      renderEventsSlideshow();
    }, { passive: true });
    track.addEventListener('pointercancel', () => { swipeStart = null; }, { passive: true });
    track.addEventListener('click', (event) => {
      if (Date.now() >= suppressSlideClickUntil) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }
  const todayStart = startOfLocalDay(new Date());
  const universityItems = (state.universityContent || []).map((item) => ({
    ...item, contentType: item.type === 'event' ? 'event' : 'feed',
    clubId: 0, clubName: item.organization?.name || 'Misr International University',
    clubImage: item.organization?.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png', university: true,
    universityContentId: item.id, index: item.id,
    parsedDate: parseEventDate(item.date || item.createdAt) || todayStart
  }));
  const items = getAllEvents().filter((event) => !event.university)
    .map((event) => ({ ...event, contentType: 'event', index: event.eventIndex, parsedDate: parseEventDate(event.date) }))
    .filter((event) => event.parsedDate && event.parsedDate >= todayStart && !eventIsOver(event))
    .concat(universityItems.filter((item) => isUpcomingUniversityEvent(item) && !eventIsOver(item)))
    .concat(recentUniversityAnnouncements(universityItems, todayStart))
    .sort((left, right) => {
      const leftEvent = left.contentType === 'event';
      const rightEvent = right.contentType === 'event';
      if (leftEvent !== rightEvent) return leftEvent ? -1 : 1;
      const leftDay = startOfLocalDay(left.parsedDate);
      const rightDay = startOfLocalDay(right.parsedDate);
      if (leftDay.getTime() !== rightDay.getTime()) return leftEvent ? leftDay - rightDay : rightDay - leftDay;
      return leftEvent ? left.parsedDate - right.parsedDate : right.parsedDate - left.parsedDate;
    });
  const upcomingEventsStat = document.getElementById('upcomingEventsStat');
  if (upcomingEventsStat) upcomingEventsStat.textContent = items.filter((item) => item.contentType === 'event').length;
  if (!items.length) {
    slideItemCount = 0;
    track.innerHTML = `<div class="events-empty miu-home-event-empty">
      <span class="miu-home-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v5m8-5v5M3 10h18m-12 5h6"/></svg></span>
      <p>No upcoming events right now.</p>
      <a href="/pages/miu-hub.html">Visit MIU Hub <span aria-hidden="true">→</span></a>
    </div>`;
    dots.innerHTML = '';
    dots.hidden = true;
    document.getElementById('slidePrev')?.setAttribute('hidden', '');
    document.getElementById('slideNext')?.setAttribute('hidden', '');
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = null;
    return;
  }
  slideItemCount = items.length;
  if (slideIndex >= items.length) slideIndex = 0;
  track.innerHTML = items.map((_, position) => {
    const item = items[(slideIndex + position) % items.length];
    const isActive = position === 0;
    const isEvent = item.contentType === 'event';
    const badge = { poll: 'MIU POLL', evaluation: 'MIU EVALUATION' }[item.interaction]
      || (item.publisherType === 'faculty' ? 'FACULTY ANNOUNCEMENT' : 'MIU ANNOUNCEMENT');
    const metaLine = [item.location, item.time && formatHomeTime(item.time)].filter(Boolean).join(' · ');
    const date = item.parsedDate;
    const picture = isEvent ? window.miuEventPictures(item, 480)[0] : null;
    const image = isEvent ? picture?.src : (item.image || item.clubImage);
    const isBrandLogo = picture?.isLogo || window.isMiuEventLogo(image);
    return `
    <div class="event-slide${isActive ? ' active' : ''}" data-club="${item.clubId}" data-idx="${item.index}" data-type="${item.contentType}">
      ${image ? `<img class="miu-slide-image${isBrandLogo ? ' university-brand-image' : ''}" src="${escapeHtml(image)}" alt="" loading="${isActive ? 'eager' : 'lazy'}" decoding="async" />` : ''}
      ${isEvent && date ? `<time class="miu-slide-date" datetime="${escapeHtml(item.date)}" aria-label="${date.toLocaleDateString('en-US', { dateStyle: 'long' })}">
        <span>${date.toLocaleDateString('en-US', { month: 'short' })}</span>
        <strong>${String(date.getDate()).padStart(2, '0')}</strong>
        <span>${date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
      </time>` : ''}
      <div class="event-slide-copy${item.contentType === 'event' && item.attendanceEnabled === true ? ' has-attendance' : ''}">
        <h3>${escapeHtml(item.title || 'Event')}</h3>
        <span class="event-slide-club">${escapeHtml(item.clubName || '')}</span>
        ${!isEvent ? `<span class="content-type-badge feed">${badge}</span>` : ''}
        ${metaLine ? `<p class="event-slide-meta">${escapeHtml(metaLine)}</p>` : ''}
        ${item.contentType === 'event' && item.attendanceEnabled === true ? '<p class="event-attendance-status">Attendance taken</p>' : ''}
        <button class="event-slide-cta" type="button" aria-label="${isEvent ? 'View event' : 'Read update'}: ${escapeHtml(item.title || (isEvent ? 'Event' : 'Announcement'))}"><span class="miu-slide-action-label">${isEvent ? 'View Event' : 'Read Update'}</span> <span aria-hidden="true">→</span></button>
      </div>
    </div>`;
  }).join('');
  track.querySelectorAll('.event-slide').forEach((slide) => {
    slide.addEventListener('click', () => {
      if (Date.now() < suppressSlideClickUntil) return;
      const contentType = slide.dataset.type;
      const universityItem = items.find((item) => item.university && Number(slide.dataset.club) === 0 && item.index === Number(slide.dataset.idx));
      if (universityItem) {
        if (universityItem.type === 'event') window.openEventModal(universityItem);
        else window.location.href = '/pages/miu-hub.html#post-' + universityItem.id;
        return;
      }
      if (['sponsor', 'booth'].includes(contentType)) {
        const item = items.find(item => item.contentType === contentType && Number(item.clubId) === Number(slide.dataset.club) && item.index === Number(slide.dataset.idx));
        if (item) window.openClubContentInfoPopup(item, contentType, { name: item.clubName, image: item.clubImage }, slide);
        return;
      }
      const event = items.find((item) => item.contentType === 'event' && Number(item.clubId) === Number(slide.dataset.club) && item.index === Number(slide.dataset.idx));
      if (event && typeof window.openEventModal === 'function') window.openEventModal({ ...event, eventIndex: event.index });
    });
  });
  dots.hidden = items.length < 2;
  dots.innerHTML = items.length > 1 ? items.map((_, i) => `<button type="button" class="${i === slideIndex ? 'active' : ''}" aria-current="${i === slideIndex}" data-slide="${i}" aria-label="Go to slide ${i + 1} of ${items.length}"></button>`).join('') : '';
  dots.querySelectorAll('button').forEach((dot) => dot.addEventListener('click', () => {
    slideIndex = Number(dot.dataset.slide);
    const hadFocus = document.activeElement === dot;
    renderEventsSlideshow();
    if (hadFocus) dots.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
  }));
  const prev = document.getElementById('slidePrev');
  const next = document.getElementById('slideNext');
  if (prev) prev.hidden = items.length < 2;
  if (next) next.hidden = items.length < 2;
  if (prev) prev.onclick = () => { slideIndex = (slideIndex - 1 + items.length) % items.length; renderEventsSlideshow(); };
  if (next) next.onclick = () => { slideIndex = (slideIndex + 1) % items.length; renderEventsSlideshow(); };
  syncSlideTimer();
}

document.addEventListener('DOMContentLoaded', () => {
  const calendarButton = document.getElementById('calendarButton');
  const calendarModal = document.getElementById('calendarModal');
  const calendarClose = document.getElementById('calendarClose');
  const calendarTitle = document.getElementById('calendarTitle');
  const calendarGrid = document.getElementById('calendarGrid');
  const dayEventsModal = document.getElementById('calendarDayEventsModal');
  const dayEventsTitle = document.getElementById('calendarDayEventsTitle');
  const dayEventsList = document.getElementById('calendarDayEventsList');
  const dayEventsClose = document.getElementById('calendarDayEventsClose');
  let selectedCalendarDay = null, calendarYear = new Date().getFullYear(), calendarMonth = new Date().getMonth();
  // When set, the calendar shows one club: its events plus its approved year plan.
  let calendarClub = null;
  const openCalendar = async (options = {}) => {
    calendarClub = options?.club ? { club: options.club, plan: Array.isArray(options.plan) ? options.plan : [] } : null;
    window.MiuUI.modals.open(calendarModal);
    selectedCalendarDay = null;
    calendarGrid.innerHTML = '<p class="calendar-month-prompt">Loading events...</p>';
    try {
      await Promise.allSettled([clubsLoadPromise || (!clubsLoaded ? loadClubs() : Promise.resolve()), loadUniversityContentInBackground()]);
      const today = new Date();
      let start = new Date(today.getFullYear(), today.getMonth(), 1);
      if (calendarClub) {
        // Open on this month if the club has something in it, otherwise on its next activity.
        const startOfMonth = start.getTime();
        const dates = getCalendarEvents().map((event) => event.parsed).sort((a, b) => a - b);
        const thisMonth = dates.some((date) => date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth());
        const upcoming = dates.find((date) => date.getTime() >= startOfMonth) || dates[dates.length - 1];
        if (!thisMonth && upcoming) start = upcoming;
      }
      renderCalendar(start.getFullYear(), start.getMonth());
    } catch {
      calendarGrid.innerHTML = '<p class="calendar-month-prompt" role="status">Events could not be loaded. Close the calendar and try again.</p>';
    }
  };

  const parseDate = (value) => {
    // Plain YYYY-MM-DD dates are calendar days, not UTC instants.
    const plain = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const d = plain ? new Date(+plain[1], +plain[2] - 1, +plain[3]) : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  function getCalendarEvents() {
    const all = getAllEvents().map((event) => ({ ...event, parsed: parseDate(event.date) })).filter((event) => event.parsed);
    if (!calendarClub) return all;
    const { club, plan } = calendarClub;
    const planDays = plan.flatMap((entry) => {
      const first = parseDate(entry.date);
      if (!first) return [];
      const last = parseDate(entry.endDate) || first;
      const days = [];
      for (let day = new Date(first); day <= last && days.length < 62; day.setDate(day.getDate() + 1)) {
        days.push({ ...entry, yearPlan: true, clubId: club.id, clubName: club.name, clubImage: club.image, parsed: new Date(day) });
      }
      return days;
    });
    return [...all.filter((event) => Number(event.clubId) === Number(club.id)), ...planDays];
  }

  function yearPlanDetail(event) {
    return ['Year plan', event.description].filter(Boolean).join(' · ');
  }

  function closeDayEventsModal() {
    dayEventsModal?.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  function openDayEventsModal(dayEvents, year, month, day) {
    if (!dayEventsModal || !dayEventsTitle || !dayEventsList) return;
    const date = new Date(year, month, day);
    dayEventsTitle.textContent = date.toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
    dayEventsList.replaceChildren();

    dayEvents.forEach((event) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'calendar-day-event-option';

      const imagePath = event.yearPlan ? event.image || event.clubImage : window.miuEventPictures(event, 160)[0]?.src;
      if (imagePath) {
        const image = document.createElement('img');
        image.src = imagePath;
        image.alt = '';
        image.addEventListener('error', () => image.remove(), { once: true });
        option.append(image);
      }

      const copy = document.createElement('span');
      copy.className = 'calendar-day-event-copy';
      const title = document.createElement('strong');
      title.textContent = event.title || 'Event';
      const meta = document.createElement('span');
      meta.textContent = event.yearPlan
        ? yearPlanDetail(event)
        : [event.clubName, window.formatSiteTime(event.time), event.location].filter(Boolean).join(' · ');
      copy.append(title, meta);
      option.append(copy);
      // Year plan activities are fully described here; they have no event page to open.
      if (event.yearPlan) option.classList.add('is-year-plan');
      option.addEventListener('click', () => {
        if (event.yearPlan) return;
        closeDayEventsModal();
        if (typeof window.openEventModal === 'function') window.openEventModal(event);
      });
      dayEventsList.append(option);
    });

    dayEventsModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    dayEventsClose?.focus();
  }

  function renderCalendar(year = new Date().getFullYear(), month = new Date().getMonth()) {
    calendarYear = year; calendarMonth = month;
    const events = getCalendarEvents();
    const monthDate = new Date(year, month, 1);
    year = monthDate.getFullYear();
    month = monthDate.getMonth();
    const monthLabel = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (calendarTitle) calendarTitle.textContent = calendarClub ? `${calendarClub.club.name} calendar` : 'Events calendar';
    const monthNavigation = `<div class="calendar-month-filter"><button type="button" data-calendar-shift="-1" aria-label="Previous month">&lsaquo;</button><strong aria-live="polite">${monthLabel}</strong><button type="button" data-calendar-shift="1" aria-label="Next month">&rsaquo;</button></div>`;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    let html = `<div class="calendar-week">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => `<span>${d}</span>`).join('')}</div><div class="calendar-days">`;
    for (let i = 0; i < firstDay; i++) html += '<span></span>';
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = events.filter((e) => e.parsed.getFullYear() === year && e.parsed.getMonth() === month && e.parsed.getDate() === day);
      const buttons = dayEvents.map((event, index) => {
        const picture = event.yearPlan ? { src: event.image || event.clubImage, isLogo: true } : window.miuEventPictures(event, 120)[0];
        const thumbnail = picture?.src ? `<img class="${picture.isLogo ? 'university-brand-image' : ''}" src="${escapeHtml(picture.src)}" alt="" loading="lazy" decoding="async" />` : '';
        const title = escapeHtml(event.title || '');
        return `<button type="button" class="calendar-event${index >= 1 ? ' extra' : ''}" data-idx="${events.indexOf(event)}" data-day="${day}" title="${title}">${thumbnail}${title}</button>`;
      }).join('');
      html += `<div class="calendar-day${selectedCalendarDay === day ? ' is-selected' : ''}" data-day="${day}"><strong>${day}</strong>${buttons}${dayEvents.length > 1 ? `<button type="button" class="calendar-more" data-more="${dayEvents.length - 1}" aria-expanded="false">See ${dayEvents.length - 1} more</button>` : ''}</div>`;
    }
    html += '</div>';
    if (calendarGrid) calendarGrid.innerHTML = `${monthNavigation}${html}`;
    if (calendarGrid) {
      calendarGrid.querySelectorAll('[data-calendar-shift]').forEach((button) => {
        button.addEventListener('click', () => {
          selectedCalendarDay = null;
          const nextMonth = new Date(year, month + Number(button.dataset.calendarShift), 1);
          renderCalendar(nextMonth.getFullYear(), nextMonth.getMonth());
        });
      });
      calendarGrid.querySelectorAll('.calendar-event').forEach((btn) => {
        btn.addEventListener('click', () => {
          const event = events[Number(btn.dataset.idx)];
          if (event) {
            const day = Number(btn.dataset.day);
            selectedCalendarDay = day;
            renderCalendar(year, month);
            if (event.yearPlan) {
              openDayEventsModal(events.filter((item) => item.parsed.getFullYear() === year && item.parsed.getMonth() === month && item.parsed.getDate() === day), year, month, day);
            } else if (typeof window.openEventModal === 'function') window.openEventModal(event);
          }
        });
      });
      calendarGrid.querySelectorAll('.calendar-more').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cell = btn.closest('.calendar-day');
          if (!cell) return;
          const day = Number(cell.dataset.day);
          const dayEvents = events.filter((event) => event.parsed.getFullYear() === year
            && event.parsed.getMonth() === month
            && event.parsed.getDate() === day);
          openDayEventsModal(dayEvents, year, month, day);
        });
      });
    }
  }

  if (calendarButton) calendarButton.addEventListener('click', openCalendar);
  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href="/#calendar"]') && (location.pathname === '/' || location.pathname === '/index.html')) {
      event.preventDefault();
      openCalendar();
    }
  });
  if (location.hash === '#calendar') {
    openCalendar();
    history.replaceState(null, '', `${location.pathname}${location.search}`);
  }
  if (calendarClose) calendarClose.addEventListener('click', () => window.MiuUI.modals.close(calendarModal));
  if (calendarModal) calendarModal.addEventListener('click', (event) => { if (event.target === calendarModal) window.MiuUI.modals.close(calendarModal); });
  if (dayEventsClose) dayEventsClose.addEventListener('click', closeDayEventsModal);
  if (dayEventsModal) {
    dayEventsModal.addEventListener('click', (event) => {
      if (event.target === dayEventsModal) closeDayEventsModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !dayEventsModal.classList.contains('hidden')) closeDayEventsModal();
    });
  }

  window.openClubCalendar = (club, plan) => openCalendar({ club, plan });
  window.openCalendarAt = (year, month, day) => {
    calendarClub = null;
    window.MiuUI.modals.open(calendarModal);
    selectedCalendarDay = Number.isInteger(day) ? day : null;
    renderCalendar(year, month);
    if (selectedCalendarDay) calendarGrid.querySelector(`[data-day="${selectedCalendarDay}"]`)?.scrollIntoView({ block: 'nearest' });
  };
  window.refreshOpenCalendar = () => {
    if (calendarModal.classList.contains('hidden')) return;
    renderCalendar(calendarYear, calendarMonth);
    if (dayEventsModal && !dayEventsModal.classList.contains('hidden') && selectedCalendarDay) {
      const events = getCalendarEvents().filter(event => event.parsed.getFullYear() === calendarYear && event.parsed.getMonth() === calendarMonth && event.parsed.getDate() === selectedCalendarDay);
      openDayEventsModal(events, calendarYear, calendarMonth, selectedCalendarDay);
    }
  };
});

function escapeHtml(value) { return window.MiuUI.escapeHtml(value); }

function getClubStatusLabel(status) {
  return status === 'opening-soon' ? 'Opening Soon' : status.charAt(0).toUpperCase() + status.slice(1);
}

function getClubActionLabel(status) {
  if (status === 'opening-soon') return 'Opening Soon';
  if (status === 'full') return 'Applications Full';
  return 'Applications Closed';
}

function getClubStatusPriority(status) {
  return { open: 0, 'opening-soon': 1, full: 2, closed: 3 }[status] ?? 4;
}

function getOrderedClubs(clubs) {
  return [...clubs].sort((left, right) => {
    if (Boolean(left.pinned) !== Boolean(right.pinned)) return left.pinned ? -1 : 1;
    const statusDifference = getClubStatusPriority(left.status) - getClubStatusPriority(right.status);
    if (statusDifference) return statusDifference;
    return (Number(left.sortOrder) || Number(left.id)) - (Number(right.sortOrder) || Number(right.id));
  });
}

