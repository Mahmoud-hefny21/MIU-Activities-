// Events page logic (public/pages/events.html)
// Top: "Upcoming Events" (the next three events, home-page card style, the first one featured).
// Below: "All Events" (MIU Hub card style with a sort menu); the page buttons stay under this list.
(function () {
  const listEl = document.getElementById('eventsList');
  const upcomingEl = document.getElementById('upcomingEventsGrid');
  const featuredEl = document.getElementById('featuredEventBanner');
  const upcomingHeadEl = document.getElementById('upcomingEventsHead');
  const allHeadEl = document.getElementById('allEventsHead');
  const sortEl = document.getElementById('eventsSort');
  const search = document.getElementById('miuEventSearch');

  // The old full-width "Featured" banner is replaced by the Featured tag on the first upcoming card.
  if (featuredEl) { featuredEl.innerHTML = ''; featuredEl.hidden = true; }

  const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value || '') ? `${value}T12:00:00` : value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const escapeHtml = window.MiuUI.escapeHtml;
  const image = (value, width) => (window.miuImage || String)(value, width);

  let eventItems = [];
  const flatten = row => ({ ...row.item, clubId: row.club.id, clubName: row.item.organization?.name || row.club.name,
    clubImage: row.item.organization?.image || row.club.image,
    eventIndex: row.index, university: row.university, universityContentId: row.university ? row.item.id : undefined });

  function formatDateForTimeline(dateStr) {
    const date = parseDate(dateStr);
    if (!date) return '';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  const icons = {
    org: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 4a3 3 0 0 1 0 6M21 20v-1a5 5 0 0 0-3-4.6"/></svg>',
    place: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    time: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  const dateBadge = (event, className) => {
    const date = parseDate(event.date);
    return date
      ? `<span class="${className}" role="img" aria-label="${escapeHtml(formatDateForTimeline(event.date))}"><span>${date.toLocaleDateString('en-US', { month: 'short' })}</span><strong>${String(date.getDate()).padStart(2, '0')}</strong><span>${date.toLocaleDateString('en-US', { weekday: 'short' })}</span></span>`
      : `<span class="${className} is-tba"><span>TBA</span><strong>—</strong></span>`;
  };
  const organizerLogo = event => {
    const logo = event.organization?.image || event.clubImage;
    if (!window.isMiuEventLogo(logo)) return logo;
    return event.university ? logo : '';
  };
  function eventImage(pictures, className) {
    const [picture, fallback] = pictures;
    if (!picture) return '';
    return `<img class="${className}" src="${escapeHtml(picture.src)}"${fallback ? ` data-event-image-fallback="${escapeHtml(fallback.src)}"` : ''} alt="" loading="lazy" decoding="async" />`;
  }
  const timeOf = event => event.time && (window.formatSiteTime?.(event.time) || event.time);

  // Upcoming = dated today or later, soonest first.
  function upcomingOf(events) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return events
      .map((event, index) => ({ event, index, date: parseDate(event.date) }))
      .filter(entry => entry.date && entry.date >= today)
      .sort((a, b) => a.date - b.date);
  }

  function sortAll(entries) {
    const mode = sortEl?.value || 'upcoming';
    const time = entry => parseDate(entry.event.date)?.getTime();
    return [...entries].sort((a, b) => {
      if (mode === 'title') return String(a.event.title || '').localeCompare(String(b.event.title || ''));
      const ta = time(a), tb = time(b);
      if (ta == null && tb == null) return 0;
      if (ta == null) return 1;
      if (tb == null) return -1;
      return mode === 'latest' ? tb - ta : ta - tb;
    });
  }

  // Upcoming Events: same card as "What's Happening at MIU?" on the home page.
  function upcomingCard({ event, index }, position) {
    const time = timeOf(event);
    const pictures = window.miuEventPictures(event, 200);
    const meta = [event.location, time].filter(Boolean).join(' · ');
    const membersOnly = event.registrationEnabled !== false && event.attendanceAudience === 'members';
    return `
      <article class="ev-feat-card" data-event-card="${index}">
        ${dateBadge(event, 'ev-feat-date')}
        <div class="ev-feat-copy">
          ${position === 0 ? '<span class="ev-feat-tag">Featured</span>' : ''}
          <h3>${escapeHtml(event.title || 'Event')}</h3>
          ${event.clubName ? `<span class="ev-feat-club">${escapeHtml(event.clubName)}</span>` : ''}
          ${meta ? `<span class="ev-feat-meta">${escapeHtml(meta)}</span>` : ''}
          ${event.attendanceEnabled === true ? '<span class="ev-pill">Attendance taken</span>' : ''}
          ${membersOnly ? `<span class="ev-pill is-members">${event.university ? 'MIU club members only' : 'Club members only'}</span>` : ''}
          <button type="button" class="ev-feat-cta" data-event-open="${index}" aria-haspopup="dialog">View Event <span aria-hidden="true">→</span></button>
        </div>
        ${pictures.length ? `<button type="button" class="ev-feat-logo ev-event-image-trigger" data-event-photo="${index}" aria-label="Enlarge event image" aria-haspopup="dialog">${eventImage(pictures, 'ev-event-picture')}</button>` : ''}
      </article>`;
  }

  // Bookmarks are kept on this device only.
  const SAVED_KEY = 'miu-saved-events';
  const saveKey = event => event.university ? `u${event.universityContentId || event.id}` : `${event.clubId}-${event.eventIndex}`;
  const savedEvents = () => { try { const v = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

  // All Events: navy cover with the club logo, white details panel, View Details button.
  function allCard({ event, index }) {
    const time = timeOf(event);
    const date = parseDate(event.date);
    const kind = event.university ? ((event.organization?.type === 'faculty' || event.publisherType === 'faculty') ? 'Faculty Event' : 'MIU Event') : 'Club Event';
    const dateText = date ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Date to be announced';
    const logo = image(organizerLogo(event), 200);
    const pictures = window.miuEventPictures(event);
    const calendarIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';
    return `
      <article class="ev-card" data-event-card="${index}">
        <div class="ev-card-cover">
          ${eventImage(pictures, 'ev-card-cover-bg')}
          ${pictures.length ? `<button type="button" class="ev-card-cover-logo ev-event-image-trigger${pictures[0].isLogo ? '' : ' is-event-photo'}" data-event-photo="${index}" aria-label="Enlarge event image" aria-haspopup="dialog">${eventImage(pictures, 'ev-event-picture')}</button>` : ''}
          <span class="ev-card-type">${calendarIcon}${kind}</span>
          <button type="button" class="ev-card-save" data-event-save="${escapeHtml(saveKey(event))}" aria-pressed="${savedEvents().includes(saveKey(event))}" aria-label="Save ${escapeHtml(event.title || 'event')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>
        </div>
        <div class="ev-card-body">
          <h3>${escapeHtml(event.title || 'Event')}</h3>
          <p class="ev-card-desc">${escapeHtml(event.description || '')}</p>
          <div class="ev-card-chips">
            <span class="ev-card-chip">${calendarIcon}<span>${escapeHtml([dateText, time].filter(Boolean).join(' · '))}</span></span>
            <span class="ev-card-chip">${icons.place}<span>${escapeHtml(event.location || 'MIU Campus')}</span></span>
            ${event.attendanceEnabled === true ? '<span class="ev-pill">Attendance taken</span>' : '<span class="ev-pill is-empty" aria-hidden="true">Attendance taken</span>'}
          </div>
          <div class="ev-card-footer">
            <span class="ev-card-club">${logo ? eventImage([{ src: logo, isLogo: true }], 'ev-card-organizer-logo') : ''}<span><strong>${escapeHtml(event.clubName || (event.university ? 'Misr International University' : 'Club'))}</strong><small>${kind}</small></span></span>
            <button type="button" class="ev-card-btn" data-event-open="${index}" aria-haspopup="dialog">View Details <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </article>`;
  }

  function bindOpeners(host, events) {
    host.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const fallback = img.dataset.eventImageFallback;
      const trigger = img.closest('[data-event-photo]');
      if (!fallback) { (trigger || img).remove(); return; }
      delete img.dataset.eventImageFallback;
      if (trigger) {
        trigger.classList.remove('is-event-photo');
        trigger.dataset.showingFallback = 'true';
      }
      img.src = fallback;
    }));
    host.querySelectorAll('[data-event-photo]').forEach(button => button.addEventListener('click', click => {
      click.stopPropagation();
      const event = events[Number(button.dataset.eventPhoto)];
      const pictures = window.miuEventPictures(event, 1400);
      window.openMiuEventPhoto(pictures[button.dataset.showingFallback === 'true' ? 1 : 0], event.title);
    }));
    host.querySelectorAll('[data-event-save]').forEach(button => button.addEventListener('click', (clickEvent) => {
      clickEvent.stopPropagation();
      const key = button.dataset.eventSave;
      const list = savedEvents();
      const next = list.includes(key) ? list.filter(item => item !== key) : [...list, key];
      try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch {}
      button.setAttribute('aria-pressed', String(next.includes(key)));
    }));
    host.querySelectorAll('[data-event-open]').forEach(button => button.addEventListener('click', (clickEvent) => {
      clickEvent.stopPropagation();
      window.openEventModal(events[Number(button.dataset.eventOpen)]);
    }));
    // The whole upcoming card opens the event too (its button stays the keyboard target).
    host.querySelectorAll('[data-event-card]').forEach(card => card.addEventListener('click', () => {
      window.openEventModal(events[Number(card.dataset.eventCard)]);
    }));
  }


  // Upcoming Events slide like the home page timeline: arrows, dots, autoplay.
  let upcomingTimer = null;
  function setupUpcomingTimeline() {
    clearInterval(upcomingTimer);
    const dots = document.getElementById('upcomingDots');
    const cards = [...upcomingEl.querySelectorAll('.ev-feat-card')];
    const pages = () => { const perView = Math.max(1, Math.round(upcomingEl.clientWidth / (cards[0]?.offsetWidth || 1))); return Math.max(1, Math.ceil(cards.length / perView)); };
    const go = (page) => { const n = pages(); const p = ((page % n) + n) % n; upcomingEl.scrollTo({ left: p * upcomingEl.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
    const current = () => Math.round(upcomingEl.scrollLeft / Math.max(1, upcomingEl.clientWidth));
    const sync = () => {
      if (!dots) return;
      const n = pages();
      if (dots.childElementCount !== n) dots.innerHTML = n > 1 ? Array.from({ length: n }, (_, i) => `<button type="button" aria-label="Show page ${i + 1} of ${n}"></button>`).join('') : '';
      [...dots.children].forEach((dot, i) => { dot.setAttribute('aria-current', String(i === current())); dot.onclick = () => go(i); });
      document.querySelectorAll('[data-upcoming-step]').forEach(b => { b.hidden = n < 2; });
    };
    document.querySelectorAll('[data-upcoming-step]').forEach(b => { b.onclick = () => go(current() + Number(b.dataset.upcomingStep)); });
    upcomingEl.onscroll = sync;
    sync();
    let paused = false;
    upcomingEl.onpointerenter = () => { paused = true; }; upcomingEl.onpointerleave = () => { paused = false; };
    if (cards.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      upcomingTimer = setInterval(() => { if (!paused && !document.hidden) go(current() + 1); }, 2500);
    }
  }
  addEventListener('resize', () => setupUpcomingTimeline());

  function renderList() {
    const events = eventItems;
    const searching = Boolean(search?.value.trim());
    if (!events.length) {
      if (upcomingHeadEl) upcomingHeadEl.hidden = true;
      if (upcomingEl) { upcomingEl.innerHTML = ''; upcomingEl.hidden = true; }
      if (allHeadEl) allHeadEl.hidden = true;
      listEl.innerHTML = `<p class="events-empty">${searching ? 'No events match your search.' : 'No events are available right now.'}</p>`;
      return;
    }

    // Upcoming cards are hidden while searching, so the results appear in one list.
    const upcoming = searching ? [] : upcomingOf(events).slice(0, 12);
    if (upcomingHeadEl) upcomingHeadEl.hidden = !upcoming.length;
    if (upcomingEl) {
      upcomingEl.hidden = !upcoming.length;
      upcomingEl.innerHTML = upcoming.map(upcomingCard).join('');
      setupUpcomingTimeline();
      bindOpeners(upcomingEl, events);
    }

    // All Events: every event (the timeline above only highlights the next ones).
    const shown = new Set(upcoming.map(entry => entry.index));
    const rest = sortAll(events.map((event, index) => ({ event, index })));
    if (allHeadEl) {
      allHeadEl.hidden = !rest.length && !searching;
      allHeadEl.querySelector('h2').textContent = searching ? 'Search results' : 'All Events';
    }
    listEl.innerHTML = rest.length
      ? rest.map(allCard).join('')
      : (searching ? '<p class="events-empty">No events match your search.</p>' : '');
    bindOpeners(listEl, events);
  }

  sortEl?.addEventListener('change', renderList);

  const pager = window.MiuPagination.create({ section: 'events', list: listEl, search,
    render(rows) { eventItems = rows.map(flatten); renderList(); },
    onError(error) { if (!eventItems.length) listEl.textContent = error.message; }
  });
  void pager.load();
  window.siteStartup.watch(() => pager.load());
})();
