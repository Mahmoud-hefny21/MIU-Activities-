// Events calendar as a popup on any page (the home page has its own built-in copy).
// layout.js loads this file the first time someone clicks a "/#calendar" link
// outside the home page, so the calendar opens over the page they are on.
(() => {
  if (window.openSiteCalendar) return;
  const escapeHtml = value => window.MiuUI?.escapeHtml ? window.MiuUI.escapeHtml(value)
    : String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const MIU_LOGO = 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png';

  let modal, grid, title, dayModal, dayTitle, dayList, events = null, loading = null, year, month, selectedDay = null;

  function build() {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="calendar-modal hidden" id="calendarModal" role="dialog" aria-modal="true" aria-labelledby="calendarTitle">
        <div class="calendar-panel">
          <div class="calendar-head">
            <div class="calendar-head-title"><h2 id="calendarTitle">Events calendar</h2></div>
            <button id="calendarClose" class="calendar-close-btn" type="button" data-site-calendar-close aria-label="Close calendar">&times;</button>
          </div>
          <div class="calendar-grid" id="calendarGrid"></div>
        </div>
      </div>
      <div class="event-modal hidden" id="calendarDayEventsModal" role="dialog" aria-modal="true" aria-labelledby="calendarDayEventsTitle">
        <section class="event-modal-panel calendar-day-events-panel">
          <button class="calendar-close-btn event-modal-close" type="button" data-site-calendar-day-close aria-label="Close day events">&times;</button>
          <h2 id="calendarDayEventsTitle" class="calendar-day-events-title">Events</h2>
          <div id="calendarDayEventsList" class="calendar-day-events-list"></div>
        </section>
      </div>`);
    modal = document.getElementById('calendarModal');
    grid = document.getElementById('calendarGrid');
    title = document.getElementById('calendarTitle');
    dayModal = document.getElementById('calendarDayEventsModal');
    dayTitle = document.getElementById('calendarDayEventsTitle');
    dayList = document.getElementById('calendarDayEventsList');
    modal.querySelector('[data-site-calendar-close]').addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    dayModal.querySelector('[data-site-calendar-day-close]').addEventListener('click', closeDay);
    dayModal.addEventListener('click', event => { if (event.target === dayModal) closeDay(); });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (!dayModal.classList.contains('hidden')) closeDay();
      else if (!modal.classList.contains('hidden')) close();
    });
  }

  function show(element) {
    if (window.MiuUI?.modals?.open) window.MiuUI.modals.open(element);
    else element.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }
  function close() {
    if (window.MiuUI?.modals?.close) window.MiuUI.modals.close(modal);
    else modal.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }
  function closeDay() {
    dayModal.classList.add('hidden');
    if (modal.classList.contains('hidden')) document.body.classList.remove('modal-open');
  }

  const parseDate = value => {
    const plain = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = plain ? new Date(+plain[1], +plain[2] - 1, +plain[3]) : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const formatTime = value => {
    if (!value) return '';
    const formatted = window.formatSiteTime?.(value);
    if (formatted) return formatted;
    const clock = String(value).match(/^(\d{1,2}):(\d{2})/);
    return clock ? `${Number(clock[1]) % 12 || 12}:${clock[2]} ${Number(clock[1]) < 12 ? 'AM' : 'PM'}` : String(value);
  };

  // Same event list as the home page calendar: every club event plus MIU/faculty events.
  async function loadEvents() {
    const getJson = async url => {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) throw new Error('Events could not be loaded.');
      return response.json();
    };
    const [clubs, university] = await Promise.allSettled([getJson('/api/clubs?media=links'), getJson('/api/university-content')]);
    if (clubs.status === 'rejected' && university.status === 'rejected') throw clubs.reason;
    const clubList = clubs.status === 'fulfilled' && Array.isArray(clubs.value) ? clubs.value : [];
    const universityList = university.status === 'fulfilled' && Array.isArray(university.value) ? university.value : [];
    const clubEvents = clubList.flatMap(club => (Array.isArray(club.events) ? club.events : [])
      .map((event, eventIndex) => ({ ...event, clubId: club.id, clubName: club.name, clubImage: club.image, eventIndex })));
    const universityEvents = universityList.filter(item => item.type === 'event').map(event => ({
      ...event, clubId: 0, clubName: event.organization?.name || 'Misr International University',
      clubImage: event.organization?.image || MIU_LOGO, eventIndex: event.id, university: true, universityContentId: event.id
    }));
    return [...clubEvents, ...universityEvents].map(event => ({ ...event, parsed: parseDate(event.date) })).filter(event => event.parsed);
  }

  async function openEvent(event) {
    if (typeof window.openEventModal !== 'function') {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/assets/js/event-popup-loader.js?v=20261202registration';
        script.onload = resolve;
        script.onerror = reject;
        document.body.append(script);
      });
    }
    await window.openEventModal(event);
  }

  function openDay(dayEvents, day) {
    dayTitle.textContent = new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    dayList.replaceChildren(...dayEvents.map(event => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'calendar-day-event-option';
      if (window.miuEventPictures(event, 160).length) {
        const image = document.createElement('img');
        image.alt = '';
        window.showMiuEventPicture(image, event, 160);
        option.append(image);
      }
      const copy = document.createElement('span');
      copy.className = 'calendar-day-event-copy';
      const name = document.createElement('strong');
      name.textContent = event.title || 'Event';
      const meta = document.createElement('span');
      meta.textContent = [event.clubName, formatTime(event.time), event.location].filter(Boolean).join(' · ');
      copy.append(name, meta);
      option.append(copy);
      option.addEventListener('click', () => { closeDay(); openEvent(event).catch(() => {}); });
      return option;
    }));
    dayModal.classList.remove('hidden');
    document.body.classList.add('modal-open');
  }

  function render() {
    const monthDate = new Date(year, month, 1);
    year = monthDate.getFullYear();
    month = monthDate.getMonth();
    const label = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const inMonth = events.filter(event => event.parsed.getFullYear() === year && event.parsed.getMonth() === month);
    const firstDay = monthDate.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let html = `<div class="calendar-month-filter"><button type="button" data-shift="-1" aria-label="Previous month">&lsaquo;</button><strong aria-live="polite">${label}</strong><button type="button" data-shift="1" aria-label="Next month">&rsaquo;</button></div>`;
    html += `<div class="calendar-week">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => `<span>${day}</span>`).join('')}</div><div class="calendar-days">`;
    for (let i = 0; i < firstDay; i++) html += '<span></span>';
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = inMonth.filter(event => event.parsed.getDate() === day);
      const buttons = dayEvents.map((event, i) => {
        const picture = window.miuEventPictures(event, 120)[0];
        const thumbnail = picture ? `<img class="${picture.isLogo ? 'university-brand-image' : ''}" src="${escapeHtml(picture.src)}" alt="" loading="lazy" decoding="async" />` : '';
        const title = escapeHtml(event.title || '');
        return `<button type="button" class="calendar-event${i >= 1 ? ' extra' : ''}" data-idx="${events.indexOf(event)}" data-day="${day}" title="${title}">${thumbnail}${title}</button>`;
      }).join('');
      html += `<div class="calendar-day${selectedDay === day ? ' is-selected' : ''}" data-day="${day}"><strong>${day}</strong>${buttons}${dayEvents.length > 1 ? `<button type="button" class="calendar-more" data-day="${day}" data-more="${dayEvents.length - 1}" aria-expanded="false">See ${dayEvents.length - 1} more</button>` : ''}</div>`;
    }
    grid.innerHTML = html + '</div>';
    grid.querySelectorAll('[data-shift]').forEach(button => button.addEventListener('click', () => {
      selectedDay = null;
      month += Number(button.dataset.shift);
      render();
    }));
    grid.querySelectorAll('.calendar-event').forEach(button => button.addEventListener('click', () => {
      const event = events[Number(button.dataset.idx)];
      if (!event) return;
      selectedDay = Number(button.dataset.day);
      render();
      openEvent(event).catch(() => {});
    }));
    grid.querySelectorAll('.calendar-more').forEach(button => button.addEventListener('click', () => {
      const day = Number(button.dataset.day);
      openDay(inMonth.filter(event => event.parsed.getDate() === day), day);
    }));
  }

  window.openSiteCalendar = async () => {
    if (!modal) build();
    title.textContent = 'Events calendar';
    show(modal);
    const today = new Date();
    year = today.getFullYear();
    month = today.getMonth();
    selectedDay = null;
    if (!events) {
      grid.innerHTML = '<p class="calendar-month-prompt" role="status">Loading events...</p>';
      try {
        loading = loading || loadEvents();
        events = await loading;
      } catch {
        loading = null;
        grid.innerHTML = '<p class="calendar-month-prompt" role="status">Events could not be loaded. Close the calendar and try again.</p>';
        return;
      }
    }
    render();
  };
})();
