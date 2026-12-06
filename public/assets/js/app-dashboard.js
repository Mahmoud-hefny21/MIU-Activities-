async function deleteApplication(appId) {
  const response = await fetch(`/api/applications/${appId}`, { method: 'DELETE' });
  if (!response.ok) {
    window.alert('Could not delete this application.');
    return;
  }

  await loadApplications();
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
  if (section === 'my-attendance' || section === 'profile') void window.loadMyAttendance();
  void window.loadStudentClubs(section === 'clubs');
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
      try { await window.loadHomepageSettings(); }
      catch { /* Keep the default homepage copy if settings are temporarily unavailable. */ }
    });
  } else {
    await window.loadHomepageSettings().catch(() => {});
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
