// Events page logic (public/pages/events.html)
// Top: "Upcoming Events" (the next four events as tall cards, the first one featured).
// Below: "All Events" (compact cards with a sort menu); the page buttons stay under this list.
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
  const flatten = row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image,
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
  const eventPhoto = event => (event.image && event.image !== event.clubImage ? event.image : '');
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

  function upcomingCard({ event, index }, position) {
    const photo = eventPhoto(event);
    const time = timeOf(event);
    const membersOnly = event.registrationEnabled !== false && event.attendanceAudience === 'members';
    return `
      <article class="miu-up-card" data-event-card="${index}">
        <div class="miu-up-media${photo ? ' has-photo' : ''}">
          <img src="${escapeHtml(image(photo || event.clubImage || '/assets/img/brand/miu-logo.webp', 640))}" alt="" loading="lazy" decoding="async" />
          ${dateBadge(event, 'miu-up-date')}
          ${position === 0 ? '<span class="miu-up-featured">Featured</span>' : ''}
        </div>
        <div class="miu-up-body">
          <h3>${escapeHtml(event.title || 'Event')}</h3>
          ${event.clubName ? `<p class="miu-up-row">${icons.org}<span>${position === 0 ? 'Organized by' : 'By'} ${escapeHtml(event.clubName)}</span></p>` : ''}
          <p class="miu-up-row">
            ${event.location ? `<span class="miu-up-inline">${icons.place}<span>${escapeHtml(event.location)}</span></span>` : ''}
            ${time ? `<span class="miu-up-inline">${icons.time}<span>${escapeHtml(time)}</span></span>` : ''}
            ${!event.location && !time ? `<span class="miu-up-inline">${icons.time}<span>${escapeHtml(formatDateForTimeline(event.date) || 'Date to be announced')}</span></span>` : ''}
          </p>
          ${membersOnly ? `<span class="miu-up-note">${event.university ? 'MIU club members only' : 'Club members only'}</span>` : ''}
          <button type="button" class="miu-up-cta" data-event-open="${index}" aria-haspopup="dialog">Reserve Your Spot <span aria-hidden="true">→</span></button>
        </div>
      </article>`;
  }

  function allCard({ event, index }) {
    const photo = eventPhoto(event);
    return `
      <button type="button" class="miu-all-card" data-event-open="${index}" aria-haspopup="dialog">
        ${dateBadge(event, 'miu-all-date')}
        <span class="miu-all-thumb${photo ? ' has-photo' : ''}"><img src="${escapeHtml(image(photo || event.clubImage || '/assets/img/brand/miu-logo.webp', 320))}" alt="" loading="lazy" decoding="async" /></span>
        <span class="miu-all-copy">
          <strong>${escapeHtml(event.title || 'Event')}</strong>
          ${event.clubName ? `<span class="miu-up-row">${icons.org}<span>By ${escapeHtml(event.clubName)}</span></span>` : ''}
          ${event.attendanceEnabled === true ? '<span class="miu-all-pill">Attendance taken</span>' : ''}
        </span>
      </button>`;
  }

  function bindOpeners(host, events) {
    host.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.remove(), { once: true }));
    host.querySelectorAll('[data-event-open]').forEach(button => button.addEventListener('click', (clickEvent) => {
      clickEvent.stopPropagation();
      window.openEventModal(events[Number(button.dataset.eventOpen)]);
    }));
    // The whole upcoming card opens the event too (its button stays the keyboard target).
    host.querySelectorAll('[data-event-card]').forEach(card => card.addEventListener('click', () => {
      window.openEventModal(events[Number(card.dataset.eventCard)]);
    }));
  }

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
    const upcoming = searching ? [] : upcomingOf(events).slice(0, 4);
    if (upcomingHeadEl) upcomingHeadEl.hidden = !upcoming.length;
    if (upcomingEl) {
      upcomingEl.hidden = !upcoming.length;
      upcomingEl.innerHTML = upcoming.map(upcomingCard).join('');
      bindOpeners(upcomingEl, events);
    }

    // All Events: everything not already shown above.
    const shown = new Set(upcoming.map(entry => entry.index));
    const rest = sortAll(events.map((event, index) => ({ event, index })).filter(entry => !shown.has(entry.index)));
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
