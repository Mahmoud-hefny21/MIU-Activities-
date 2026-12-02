// Events page logic (public/pages/events.html)
// "All Events" uses the same card as MIU Hub (cover, type pill, Upcoming badge, details, publisher
// footer) with a sort menu; the page buttons stay under this list.
(function () {
  const listEl = document.getElementById('eventsList');
  const saveFeedback = document.getElementById('eventSavedFeedback');
  const saved = window.MiuSaved;
  const allHeadEl = document.getElementById('allEventsHead');
  const sortEl = document.getElementById('eventsSort');
  const search = document.getElementById('miuEventSearch');

  const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value || '') ? `${value}T12:00:00` : value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const escapeHtml = window.MiuUI.escapeHtml;
  const image = (value, width) => (window.miuImage || String)(value, width);

  let eventItems = [];
  const flatten = row => ({ ...row.item, clubId: row.club.id, clubName: row.item.organization?.name || row.club.name,
    clubImage: row.item.organization?.image || row.club.image, feedKey: row.feedKey,
    eventIndex: row.index, university: row.university, universityContentId: row.university ? row.item.id : undefined });

  const icons = {
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    place: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>'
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

  const campusDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });
  const eventDay = (event, date) => /^\d{4}-\d{2}-\d{2}$/.test(event.date) ? event.date : campusDate.format(date);
  function sortAll(entries) {
    const mode = sortEl?.value || 'upcoming';
    const today = campusDate.format(new Date());
    const date = entry => parseDate(entry.event.date);
    return [...entries].sort((a, b) => {
      if (mode === 'title') return String(a.event.title || '').localeCompare(String(b.event.title || ''));
      const ta = date(a), tb = date(b);
      if (ta == null && tb == null) return 0;
      if (ta == null) return 1;
      if (tb == null) return -1;
      if (mode === 'latest') return tb - ta;
      const aUpcoming = eventDay(a.event, ta) >= today;
      const bUpcoming = eventDay(b.event, tb) >= today;
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      return aUpcoming ? ta - tb : tb - ta;
    });
  }

  const legacyKey = event => `event:${event.clubId}-${event.eventIndex}`;
  const saveKey = event => event.university ? `event:u${event.universityContentId || event.id}` : event.feedKey ? 'event:' + event.feedKey : legacyKey(event);
  const aliases = event => event.university ? [] : [legacyKey(event)];

  const isUpcoming = event => {
    const date = parseDate(event.date);
    return Boolean(date) && eventDay(event, date) >= campusDate.format(new Date());
  };

  // All Events card: the MIU Hub card (same markup and classes as pages/miu-hub.js).
  function allCard({ event, index }) {
    const time = timeOf(event);
    const date = parseDate(event.date);
    const kind = event.university ? ((event.organization?.type === 'faculty' || event.publisherType === 'faculty') ? 'Faculty Event' : 'MIU Event') : 'Club Event';
    const dateText = date ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Date to be announced';
    const logo = image(organizerLogo(event), 160);
    const pictures = window.miuEventPictures(event);
    const cover = pictures.length ? eventImage(pictures, `miu-hub-media${pictures[0].isLogo ? ' university-brand-image' : ''}`) : '';
    const membersOnly = event.registrationEnabled !== false && event.attendanceAudience === 'members';
    const notes = [event.attendanceEnabled === true && 'Attendance taken', membersOnly && (event.university ? 'MIU club members only' : 'Club members only')].filter(Boolean);
    const title = escapeHtml(event.title || 'Event');
    return `<article class="miu-hub-card miu-hub-event" data-event-card="${index}">
      <div class="miu-hub-cover">
        ${cover}
        <span class="miu-hub-type-pill is-event">${kind}</span>
        ${isUpcoming(event) ? '<span class="miu-hub-upcoming">Upcoming</span>' : ''}
      </div>
      <div class="miu-hub-card-body">
        <h3 class="miu-hub-title">${title}</h3>
        <div class="miu-hub-meta-list">
          <div class="miu-save-row"><p class="miu-hub-meta">${icons.calendar}<span>${escapeHtml([dateText, time].filter(Boolean).join(' · '))}</span></p><button type="button" class="miu-save-btn" data-event-save="${escapeHtml(saveKey(event))}" aria-pressed="${saved.has(saveKey(event), aliases(event))}" aria-label="Save ${title}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg></button></div>
          <p class="miu-hub-meta">${icons.place}<span>${escapeHtml(event.location || 'MIU Campus')}</span></p>
          ${notes.length ? `<p class="miu-hub-meta">${icons.check}<span>${escapeHtml(notes.join(' · '))}</span></p>` : ''}
        </div>
        ${event.description ? `<p class="miu-hub-description">${escapeHtml(event.description)}</p>` : ''}
        <div class="miu-hub-card-footer">
          <header class="miu-hub-publisher">${logo ? `<img src="${escapeHtml(logo)}" alt="" width="36" height="36" loading="lazy" decoding="async">` : ''}<div><strong>${escapeHtml(event.clubName || (event.university ? 'Misr International University' : 'Club'))}</strong><span>${kind}</span></div></header>
          <button type="button" class="miu-hub-circle-btn" data-event-open="${index}" aria-haspopup="dialog" aria-label="View details for ${title}"><span aria-hidden="true">→</span></button>
        </div>
      </div>
    </article>`;
  }

  function bindOpeners(host, events) {
    host.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      const fallback = img.dataset.eventImageFallback;
      if (!fallback) { img.remove(); return; }
      delete img.dataset.eventImageFallback;
      img.classList.add('university-brand-image');
      img.src = fallback;
    }));
    // Tapping an event photo (not a logo) enlarges it, as on MIU Hub.
    host.querySelectorAll('.miu-hub-cover img.miu-hub-media').forEach(img => img.addEventListener('click', click => {
      if (img.classList.contains('university-brand-image') || !window.openMiuEventPhoto) return;
      click.stopPropagation();
      const event = events[Number(img.closest('[data-event-card]').dataset.eventCard)];
      window.openMiuEventPhoto(window.miuEventPictures(event, 1400)[0], event.title);
    }));
    host.querySelectorAll('[data-event-save]').forEach(button => button.addEventListener('click', async clickEvent => {
      clickEvent.stopPropagation();
      const event = events[Number(button.closest('[data-event-card]').dataset.eventCard)];
      const id = button.dataset.eventSave;
      button.disabled = true;
      try {
        await saved.set(id, !saved.has(id, aliases(event)), aliases(event));
        saveFeedback.textContent = '';
        saveFeedback.hidden = true;
      } catch (error) { saveFeedback.textContent = error.message; saveFeedback.hidden = false; }
      finally { button.disabled = false; }
    }));
    host.querySelectorAll('[data-event-open]').forEach(button => button.addEventListener('click', (clickEvent) => {
      clickEvent.stopPropagation();
      window.openEventModal(events[Number(button.dataset.eventOpen)]);
    }));
    // The whole card opens the event too (its arrow button stays the keyboard target).
    host.querySelectorAll('[data-event-card]').forEach(card => card.addEventListener('click', click => {
      if (click.target.closest('a, button, input, select, textarea, label') || window.getSelection?.().toString()) return;
      window.openEventModal(events[Number(card.dataset.eventCard)]);
    }));
  }


  function renderList() {
    const events = eventItems;
    const searching = Boolean(search?.value.trim());
    if (!events.length) {
      if (allHeadEl) allHeadEl.hidden = true;
      listEl.innerHTML = `<p class="events-empty">${searching ? 'No events match your search.' : 'No events are available right now.'}</p>`;
      return;
    }

    // All Events: every event (the timeline above only highlights the next ones).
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
  window.addEventListener('miu:saved-changed', () => {
    listEl.querySelectorAll('[data-event-save]').forEach(button => {
      const event = eventItems[Number(button.closest('[data-event-card]').dataset.eventCard)];
      if (event) button.setAttribute('aria-pressed', String(saved.has(button.dataset.eventSave, aliases(event))));
    });
  });
  void saved.load().catch(() => {});

  const pager = window.MiuPagination.create({ section: 'events', list: listEl, search,
    render(rows) { eventItems = rows.map(flatten); renderList(); },
    onError(error) { if (!eventItems.length) listEl.textContent = error.message; }
  });
  void pager.load();
  window.siteStartup.watch(() => pager.load());
})();
