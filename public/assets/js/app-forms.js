// President / head dashboard: application form and interview question builders.
// Both use the same question cards; saved data keeps the same shape ({ key, label, type, required, options }).
const facultySelect = document.getElementById('applicationMajor');
if (facultySelect && window.MiuStudentFields?.faculties) {
  // The field is already labelled "Faculty", so the list drops the repeated "Faculty of" and uses "&":
  // full names made the open list wider than the form. The saved value stays the full name.
  const shortFacultyLabel = name => name.replace(/^Faculty of /, '').replace(/ and /g, ' & ');
  facultySelect.append(...window.MiuStudentFields.faculties.map(({ name }) => Object.assign(new Option(shortFacultyLabel(name), name), { title: name })));
}

// Shared club application, interview and student forms.
function parseClubContentDate(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function compareClubUpcoming(left, right) {
  const leftDate = parseClubContentDate(left.date);
  const rightDate = parseClubContentDate(right.date);
  if (leftDate && rightDate && leftDate.getTime() !== rightDate.getTime()) return leftDate - rightDate;
  if (leftDate && !rightDate) return -1;
  if (!leftDate && rightDate) return 1;
  const leftCreated = new Date(left.createdAt || 0).getTime();
  const rightCreated = new Date(right.createdAt || 0).getTime();
  if (leftCreated !== rightCreated) return rightCreated - leftCreated;
  return (Number(right.requestId) || 0) - (Number(left.requestId) || 0);
}

function compareClubNewest(left, right) {
  const leftCreated = new Date(left.createdAt || 0).getTime();
  const rightCreated = new Date(right.createdAt || 0).getTime();
  if (leftCreated !== rightCreated) return rightCreated - leftCreated;
  return (Number(right.requestId) || 0) - (Number(left.requestId) || 0);
}

const CLUB_CONTENT_SECTIONS = [
  { key: 'events', label: 'Event', type: 'event', order: 'upcoming' },
  { key: 'posts', label: 'Feed', type: 'feed', order: 'newest' },
  { key: 'sponsors', label: 'Sponsor', type: 'sponsor', order: 'newest' },
  { key: 'booths', label: 'Booth', type: 'booth', order: 'upcoming' }
];

// Readable date like "Thu, 8 Oct 2026"; anything that is not YYYY-MM-DD is shown as written.
function formatClubCardDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
  if (!match) return String(value || '').trim();
  return new Date(+match[1], +match[2] - 1, +match[3]).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function clubBoothLiveStatus(item) {
  const parseDay = (val) => {
    if (!val) return null;
    const d = /^\d{4}-\d{2}-\d{2}$/.test(val) ? new Date(`${val}T00:00:00`) : new Date(val);
    if (Number.isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseDay(item.boothOpenDate || item.date);
  const end = parseDay(item.boothCloseDate) || start;
  if (start && today >= start && (!end || today <= end)) return { key: 'open', label: 'Open Now' };
  if (start && start > today) return { key: 'upcoming', label: 'Upcoming' };
  return { key: 'scheduled', label: 'Booth' };
}

let clubDetailCarouselResizeHandler = null;

function openClubDetail(clubId) {
  const normalizedClubId = Number(clubId);
  const club = state.clubs.find((item) => Number(item.id) === normalizedClubId);
  if (!club) return;
  if (clubDetailCarouselResizeHandler) {
    window.removeEventListener('resize', clubDetailCarouselResizeHandler);
    clubDetailCarouselResizeHandler = null;
  }
  fetch(`/api/clubs/${encodeURIComponent(normalizedClubId)}/view`, { method: 'POST', cache: 'no-store' }).catch(() => {});
  state.selectedClub = club;
  window.mountClubProfile(clubDetail, club);

  clubDetail.querySelector('[data-action="apply-club"]').addEventListener('click', () => openApplicationForm(normalizedClubId));
  // Section tabs: jump to Overview / Events / Feed / Sponsors / Booths; hide tabs for empty sections.
  clubDetail.querySelectorAll('[data-club-tab]').forEach((tab) => {
    const type = tab.dataset.clubTab;
    const target = type ? clubDetail.querySelector(`[data-club-content-type="${type}"]`) : clubDetail.querySelector('.club-profile-overview');
    if (!target) { tab.remove(); return; }
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      clubDetail.querySelectorAll('[data-club-tab]').forEach((item) => item.classList.toggle('is-active', item === tab));
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  });
  // Long descriptions show three lines first; "Read more" opens the rest.
  const description = clubDetail.querySelector('.detail-description');
  const readMore = clubDetail.querySelector('[data-action="read-more"]');
  if (description && readMore) {
    description.classList.add('is-clamped');
    requestAnimationFrame(() => { readMore.hidden = description.scrollHeight <= description.clientHeight + 2; });
    readMore.addEventListener('click', () => {
      const open = description.classList.toggle('is-clamped') === false;
      readMore.textContent = open ? 'Show less' : 'Read more';
    });
  }
  const ratingDialog = clubDetail.querySelector('.club-rating-dialog');
  // Rating needs a signed-in student: guests go to sign in, then come straight back to this rating.
  clubDetail.querySelector('[data-action="rate-club"]').addEventListener('click', async () => {
    const session = await studentSessionState();
    if (session !== 'student') { window.location.assign(studentSignInUrl(`/?rate=${normalizedClubId}`, session === 'staff')); return; }
    ratingDialog.showModal();
  });
  clubDetail.querySelector('[data-action="close-rating"]').addEventListener('click', () => ratingDialog.close());
  ratingDialog.addEventListener('click', (event) => {
    if (event.target !== ratingDialog) return;
    const bounds = ratingDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) ratingDialog.close();
  });

  clubDetail.querySelectorAll('.detail-club-cards .club-card').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', event => {
      if (event.target.closest('button, a, input, select, textarea, video')) return;
      card.querySelector('.event-info-btn')?.click();
    });
  });
  clubDetail.querySelectorAll('.detail-content-section').forEach(section => {
    const track = section.querySelector('.detail-club-cards');
    const controls = section.querySelector('.detail-carousel-controls');
    const arrows = [...section.querySelectorAll('[data-carousel-direction]')];
    if (!track || !controls || arrows.length < 2) return;
    const updateControls = () => {
      const canScroll = track.scrollWidth > track.clientWidth + 2;
      controls.hidden = !canScroll;
      arrows[0].disabled = track.scrollLeft <= 1;
      arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-carousel-direction]');
      if (!button) return;
      track.scrollBy({ left: Number(button.dataset.carouselDirection) * track.clientWidth * 0.85, behavior: 'smooth' });
    });
    track.addEventListener('scroll', updateControls, { passive: true });
    requestAnimationFrame(updateControls);
  });
  clubDetailCarouselResizeHandler = () => {
    clubDetail.querySelectorAll('.detail-content-section').forEach(section => {
      const track = section.querySelector('.detail-club-cards');
      const controls = section.querySelector('.detail-carousel-controls');
      const arrows = [...section.querySelectorAll('[data-carousel-direction]')];
      if (!track || !controls || arrows.length < 2) return;
      controls.hidden = track.scrollWidth <= track.clientWidth + 2;
      arrows[0].disabled = track.scrollLeft <= 1;
      arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    });
  };
  window.addEventListener('resize', clubDetailCarouselResizeHandler, { passive: true });
  // Opens the site calendar filtered to this club: its events plus its approved year plan.
  clubDetail.querySelector('[data-action="show-year-plan"]').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.setAttribute('aria-busy', 'true');
    let plan = [];
    try {
      const response = await fetch(`/api/clubs/${encodeURIComponent(normalizedClubId)}/year-plan`, { cache: 'no-store' });
      if (response.ok) plan = (await response.json()).entries || [];
    } catch { /* Still open the calendar with the club's events. */ }
    button.removeAttribute('aria-busy');
    window.openClubCalendar?.(club, plan);
  });
  clubDetail.querySelectorAll('.event-info-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const section = CLUB_CONTENT_SECTIONS.find(section => section.key === btn.dataset.contentSection);
      const index = Number(btn.dataset.contentIndex);
      const item = section && club[section.key]?.[index];
      if (!item) return;
      // Each card opens its real page: the event page, the post on the Feed, or the Sponsors / Booths list.
      const href = {
        event: `/pages/event.html?club=${encodeURIComponent(club.id)}&event=${index}`,
        feed: item.feedKey ? `/pages/feed.html?entry=${encodeURIComponent(item.feedKey)}` : '/pages/feed.html',
        sponsor: '/pages/sponsors.html',
        booth: '/pages/booths.html'
      }[section.type];
      if (href) window.location.assign(href);
      else window.openClubContentInfoPopup(item, section.type, club, btn);
    });
  });

  showView('club');
}

// 'student', 'staff' (a staff account signed in with a password: it has no student identity) or 'none'.
async function studentSessionState() {
  try {
    const response = await fetch('/api/student-auth/session', { cache: 'no-store', credentials: 'same-origin' });
    if (response.ok) return 'student';
    const body = response.status === 401 ? await response.json().catch(() => ({})) : {};
    return body.code === 'STUDENT_SESSION_REQUIRED' ? 'staff' : 'none';
  } catch { return 'none'; }
}
// Staff accounts get &student=1: the sign-in page then explains that Google with the MIU email is
// needed, instead of signing the staff account in again and sending it straight back here (a loop).
const studentSignInUrl = (target, staff) => `/pages/applicant-login.html?redirect=${encodeURIComponent(target)}${staff ? '&student=1' : ''}`;

async function openApplicationForm(clubId, allowClosedClub = false) {
  await window.applicationEditor.open(clubId, allowClosedClub);
}
