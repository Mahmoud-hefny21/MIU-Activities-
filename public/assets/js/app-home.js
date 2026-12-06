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
let publicContentRefreshStarted = false;
let universityContentRefreshId = 0;
let universityContentLoaded = false;
let universityContentLoadPromise = null;
let universityContentPrefetchScheduled = false;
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
const applicationFormIntro = document.getElementById('applicationFormIntro');
const applicationCustomFields = document.getElementById('applicationCustomFields');
const applicationFeedback = document.getElementById('applicationFeedback');
const applicationClubLogo = document.getElementById('applicationClubLogo');
const applicantPhotoInput = document.getElementById('applicantPhotoInput');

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

function rememberMyForm(id, token) {
  window.rememberStudentForm(id, token);
}

async function loadMyForms() {
  await window.loadStudentForms(state);
}

async function startEditingMyForm(item) {
  await window.applicationEditor.startEdit(item);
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

function renderClubGrid() {
  if (!clubGrid) return;
  window.updateClubFilters?.(state, renderClubGrid);

  window.updateHomepageClubStats?.(state.clubs);
  window.updateFeaturedClubs?.(state.clubs);

  const filteredClubs = state.clubs.filter((club) => {
    const matchesCat = state.activeCategory === 'All'
      || (state.activeCategory === '__recruiting__' ? club.status === 'open' : club.category === state.activeCategory);
    const q = state.searchQuery;
    const matchesSearch = window.MiuSearch.matchesSearch(q, club.name, club.tagline, club.category, club.committee, club.description);
    return matchesCat && matchesSearch;
  });

  window.updateClubGrid?.(filteredClubs);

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
  window.updateTodayEvents?.();
}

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
  if (!document.getElementById('eventsSlideshowTrack') || !document.getElementById('eventsSlideshowDots')) return;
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
  window.updateEventsSlideshow?.(items, renderEventsSlideshow);
}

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

