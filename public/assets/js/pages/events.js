// Events page logic (public/pages/events.html)
(function () {
  const listEl = document.getElementById('eventsList');
  const search = document.getElementById('miuEventSearch');

  const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value || '') ? `${value}T12:00:00` : value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const escapeHtml = window.MiuUI.escapeHtml;

  let eventItems = [];
  const flatten = row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image,
    eventIndex: row.index, university: row.university, universityContentId: row.university ? row.item.id : undefined });
  const dayLabel = (value) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = parseDate(value);
    if (!day) return '';
    day.setHours(0, 0, 0, 0);
    if (day.getTime() === today.getTime()) return 'Today';
    if (day.getTime() === tomorrow.getTime()) return 'Tomorrow';
    return '';
  };

  function formatDateForTimeline(dateStr) {
    const date = parseDate(dateStr);
    if (!date) return '';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderList() {
    const events = eventItems;
    if (!events.length) {
      listEl.innerHTML = `<p class="events-empty">${search?.value.trim() ? 'No events match your search.' : 'No events are available right now.'}</p>`;
      return;
    }
    listEl.innerHTML = events.map((event, index) => {
      const label = dayLabel(event.date);
      const date = parseDate(event.date);
      const image = event.image && event.image !== event.clubImage ? event.image : '';
      return `
      <button type="button" class="miu-event-card${index === 0 && image ? ' is-spotlight' : ''}" data-event-open="${index}" aria-haspopup="dialog">
        <span class="miu-event-cover${image ? ' has-photo' : ''}">
          ${image ? `<img src="${escapeHtml((window.miuImage || String)(image, 900))}" alt="" loading="lazy" decoding="async" />`
            : `<img src="${escapeHtml((window.miuImage || String)(event.clubImage || '/assets/img/brand/miu-logo.webp', 320))}" alt="" loading="lazy" decoding="async" />`}
        </span>
        <span class="miu-event-card-body">
          ${date ? `<span class="miu-slide-date" role="img" aria-label="${formatDateForTimeline(event.date)}"><span>${date.toLocaleDateString('en-US', { month: 'short' })}</span><strong>${String(date.getDate()).padStart(2, '0')}</strong><span>${date.toLocaleDateString('en-US', { weekday: 'short' })}</span></span>` : ''}
          <span class="miu-event-card-copy">
            <strong class="miu-event-card-title">${escapeHtml(event.title || 'Event')}</strong>
            <span class="miu-event-card-meta">${escapeHtml(event.clubName || '')}</span>
            <span class="miu-event-card-meta">${[date ? label : 'Date to be announced', event.location, event.time && (window.formatSiteTime?.(event.time) || event.time)].filter(Boolean).map(escapeHtml).join(' · ')}</span>
            ${event.registrationEnabled !== false && event.attendanceAudience === 'members' ? `<span class="event-timeline-location">${event.university ? 'MIU club members only' : 'Club members only'}</span>` : ''}
            ${event.attendanceEnabled === true ? '<span class="event-attendance-status">Attendance taken</span>' : ''}
            <span class="miu-event-card-cta">View event details <span aria-hidden="true">→</span></span>
          </span>
        </span>
      </button>`;
    }).join('');
    listEl.querySelectorAll('[data-event-open]').forEach(button => button.addEventListener('click', () => {
      window.openEventModal(events[Number(button.dataset.eventOpen)]);
    }));
  }

  const pager = window.MiuPagination.create({ section: 'events', list: listEl, search,
    render(rows) { eventItems = rows.map(flatten); renderList(); },
    onError(error) { if (!eventItems.length) listEl.textContent = error.message; }
  });
  void pager.load();
  window.siteStartup.watch(() => pager.load());
})();
