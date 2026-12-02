// Official announcements and events from MIU and its faculties.
(function () {
  'use strict';

  const list = document.getElementById('miuHubList');
  if (!list) return;

  const status = document.getElementById('miuHubStatus');
  const more = document.getElementById('miuHubMore');
  const search = document.getElementById('miuHubSearch');
  const clearSearch = document.getElementById('miuHubSearchClear');
  const filters = [...document.querySelectorAll('[data-hub-filter]')];
  const escapeHtml = window.MiuUI.escapeHtml;
  const defaultPublisher = { name: 'Misr International University', image: 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png' };

  let type = '';
  let nextPage = 1;
  let items = [];
  let loading = false;
  let loadId = 0;
  let searchTimer;
  let searchTerm = '';
  let focusedHash = '';
  const saved = window.MiuSaved;
  const saveKey = item => (item.type === 'event' ? 'event:u' : 'feed:u') + item.id;

  function saveButton(item) {
    if (!saved) return '';
    const key = saveKey(item);
    return `<button type="button" class="miu-save-btn" data-hub-save="${escapeHtml(key)}" aria-pressed="${saved.has(key)}" aria-label="Save ${escapeHtml(item.title || 'post')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg></button>`;
  }

  function publisherOf(item) {
    return { ...defaultPublisher, ...item.organization };
  }

  function publisherLine(publisher, label, imageSource = publisher.image) {
    const image = imageSource && window.miuImage(imageSource, 160);
    return `<header class="miu-hub-publisher">
      ${image ? `<img src="${escapeHtml(image)}" alt="" width="36" height="36" loading="lazy" decoding="async">` : ''}
      <div><strong>${escapeHtml(publisher.name || defaultPublisher.name)}</strong><span>${escapeHtml(label)}</span></div>
    </header>`;
  }

  function postedDate(value) {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function eventDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function mediaFor(item, publisher) {
    if (!item.image || item.image === publisher.image) return '';
    return window.FeedMedia.render(item.image, item.title, 'miu-hub-media');
  }

  function renderEvent(item, publisher) {
    const date = eventDate(item.date);
    const time = item.time && (window.formatSiteTime?.(item.time) || item.time);
    const picture = window.miuEventPictures({ ...item, university: true })[0];
    const media = picture ? window.FeedMedia.render(picture.src, item.title, picture.isLogo ? 'miu-hub-media university-brand-image' : 'miu-hub-media') : '';
    const kind = publisher.type === 'faculty' ? 'Faculty Event' : 'MIU Event';
    const formattedDate = date
      ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
      : 'Date to be announced';
    const whenText = [formattedDate, time].filter(Boolean).join(' · ');
    const whereText = item.location || publisher.name || 'MIU Campus';
    return `<article class="miu-hub-card miu-hub-event" id="post-${escapeHtml(item.id)}">
      <div class="miu-hub-cover">
        ${media}
        <span class="miu-hub-type-pill is-event">${escapeHtml(kind)}</span>
        ${item.upcoming ? '<span class="miu-hub-upcoming">Upcoming</span>' : ''}
      </div>
      <div class="miu-hub-card-body">
        <h3 class="miu-hub-title">${escapeHtml(item.title || 'University event')}</h3>
        <div class="miu-hub-meta-list">
          <div class="miu-save-row"><p class="miu-hub-meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg><span>${escapeHtml(whenText)}</span></p>${saveButton(item)}</div>
          <p class="miu-hub-meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg><span>${escapeHtml(whereText)}</span></p>
        </div>
        ${item.description ? `<p class="miu-hub-description">${escapeHtml(item.description)}</p>` : ''}
        <div class="miu-hub-card-footer">
          ${publisherLine(publisher, kind)}
          <button class="miu-hub-circle-btn" type="button" data-hub-event="${escapeHtml(item.id)}" aria-haspopup="dialog" aria-label="View event details for ${escapeHtml(item.title || 'University event')}"><span aria-hidden="true">→</span></button>
        </div>
        <p class="miu-hub-event-error" data-hub-event-error role="status" hidden></p>
      </div>
    </article>`;
  }

  function renderAnnouncement(item, publisher) {
    const label = { poll: 'Poll', evaluation: 'Evaluation' }[item.interaction] || 'Announcement';
    const stamp = postedDate(item.publishedAt || item.createdAt);
    const media = mediaFor(item, publisher);
    const canRespond = ['poll', 'evaluation'].includes(item.interaction);
    const interaction = canRespond && window.studentFeedbackForm
      ? window.studentFeedbackForm('university', item.id, item.interaction, item.question, item.options) : '';
    // The response form opens on demand so every card keeps the same compact height.
    const respond = interaction ? `<details class="miu-hub-respond"><summary>${item.interaction === 'poll' ? 'Vote in this poll' : 'Give your evaluation'}</summary>${interaction}</details>` : '';
    return `<article class="miu-hub-card miu-hub-announcement" id="post-${escapeHtml(item.id)}">
      <div class="miu-hub-cover${media ? '' : ' miu-hub-cover-campus'}">
        ${media}
        <span class="miu-hub-type-pill is-announcement">${escapeHtml(label)}</span>
      </div>
      <div class="miu-hub-card-body">
        <h3 class="miu-hub-title">${escapeHtml(item.title || label)}</h3>
        <div class="miu-hub-meta-list">
          <div class="miu-save-row"><p class="miu-hub-meta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M3 10 12 4l9 6M5 10v9M19 10v9M3 21h18"/></svg><span>${escapeHtml([publisher.name, stamp].filter(Boolean).join(' · '))}</span></p>${saveButton(item)}</div>
        </div>
        ${item.description ? `<p class="miu-hub-description">${escapeHtml(item.description)}</p>` : ''}
        ${respond}
        <div class="miu-hub-card-footer">${publisherLine(publisher, label)}</div>
      </div>
    </article>`;
  }

  function card(item) {
    const publisher = publisherOf(item);
    return item.type === 'event' ? renderEvent(item, publisher) : renderAnnouncement(item, publisher);
  }

  function focusLinkedPost() {
    const hash = location.hash;
    if (hash === focusedHash || !/^#post-\d+$/.test(hash)) return;
    const target = document.getElementById(hash.slice(1));
    if (!list.contains(target)) return;
    focusedHash = hash;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }

  async function load({ reset = false, quiet = false } = {}) {
    if (loading && !reset) return;

    const id = ++loadId;
    const page = reset ? 1 : nextPage;
    loading = true;
    more.disabled = true;
    list.setAttribute('aria-busy', 'true');
    if (reset && !quiet) {
      items = [];
      nextPage = 1;
      list.replaceChildren();
      status.hidden = false;
      status.textContent = searchTerm ? 'Searching…' : 'Loading official updates…';
      more.hidden = true;
    }

    try {
      const query = new URLSearchParams({ page });
      if (type) query.set('type', type);
      if (searchTerm) query.set('q', searchTerm);
      const response = await fetch(`/api/miu-hub?${query}`, { cache: 'no-cache', siteStartupNonBlocking: quiet });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !Array.isArray(data.items)) throw new Error(data.message || 'MIU Hub could not be loaded. Please try again.');
      if (id !== loadId) return;
      const known = new Set(reset ? [] : items.map(item => item.id));
      const added = data.items.filter(item => !known.has(item.id));
      if (reset) {
        if (!quiet || JSON.stringify(items) !== JSON.stringify(added)) list.innerHTML = added.map(card).join('');
        items = added;
      } else {
        items.push(...added);
        list.insertAdjacentHTML('beforeend', added.map(card).join(''));
      }
      const actualPage = data.pagination?.page || page;
      nextPage = actualPage + 1;
      more.textContent = 'Show more';
      more.hidden = actualPage >= (data.pagination?.totalPages || 1);
      status.hidden = items.length > 0;
      status.textContent = searchTerm ? `No ${type ? (type === 'event' ? 'events' : 'announcements') : 'official updates'} match “${searchTerm}”. Try fewer or different words, or clear the search.` : ({
        event: 'No official events have been published yet.',
        announcement: 'No official announcements have been published yet.'
      }[type] || 'No official university updates have been published yet.');
      focusLinkedPost();
    } catch (error) {
      if (id !== loadId || quiet) return;
      status.hidden = false;
      status.textContent = error.message;
      more.textContent = 'Try again';
      more.hidden = false;
    } finally {
      if (id === loadId) {
        loading = false;
        more.disabled = false;
        list.setAttribute('aria-busy', 'false');
      }
    }
  }

  // The whole event card opens the details popup; links, buttons and form fields
  // inside the card keep their own behaviour.
  list.addEventListener('click', async (event) => {
    const save = event.target.closest('[data-hub-save]');
    if (save) {
      event.stopPropagation();
      const id = save.dataset.hubSave;
      const errorStatus = save.closest('.miu-hub-card')?.querySelector('[data-hub-event-error]');
      save.disabled = true;
      try { await saved.set(id, !saved.has(id)); if (errorStatus) errorStatus.hidden = true; }
      catch (error) { if (errorStatus) { errorStatus.textContent = error.message; errorStatus.hidden = false; } }
      finally { save.disabled = false; }
      return;
    }
    const photo = event.target.closest('.miu-hub-cover img.miu-hub-media:not(.university-brand-image)');
    if (photo && window.openMiuEventPhoto) {
      const item = items.find(entry => 'post-' + entry.id === photo.closest('.miu-hub-card')?.id);
      if (item?.image) {
        window.openMiuEventPhoto({ src: window.miuImage(item.image, 1400), isLogo: false }, item.title || 'MIU photo');
        return;
      }
    }
    let button = event.target.closest('[data-hub-event]');
    if (!button) {
      const eventCard = event.target.closest('.miu-hub-event');
      if (!eventCard || event.target.closest('a, button, input, select, textarea, label, video, form, summary')) return;
      if (window.getSelection?.().toString()) return;
      button = eventCard.querySelector('[data-hub-event]');
    }
    if (!button || button.disabled) return;
    const item = items.find(entry => String(entry.id) === button.dataset.hubEvent);
    if (!item) return;
    const publisher = publisherOf(item);
    const errorStatus = button.closest('.miu-hub-card-body')?.querySelector('[data-hub-event-error]');
    if (errorStatus) errorStatus.hidden = true;
    button.disabled = true;
    try {
      await window.openEventModal({ ...item, clubId: 0, clubName: publisher.name, clubImage: publisher.image,
        eventIndex: item.id, university: true, universityContentId: item.id });
    } catch (error) {
      if (errorStatus) {
        errorStatus.textContent = error.message;
        errorStatus.hidden = false;
      }
    } finally {
      button.disabled = false;
    }
  });

  filters.forEach(button => button.addEventListener('click', () => {
    type = button.dataset.hubFilter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    void load({ reset: true });
  }));
  // Search: one request per pause in typing (debounced); spaces are collapsed so "a  b" and "a b" are the same query.
  const applySearch = () => {
    clearTimeout(searchTimer);
    if (clearSearch) clearSearch.hidden = !search.value;
    const nextTerm = search.value.replace(/\s+/g, ' ').trim();
    if (nextTerm === searchTerm) return;
    searchTerm = nextTerm;
    void load({ reset: true });
  };
  search?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    if (clearSearch) clearSearch.hidden = !search.value;
    searchTimer = setTimeout(applySearch, 300);
  });
  search?.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); applySearch(); }
    if (event.key === 'Escape' && search.value) { search.value = ''; applySearch(); }
  });
  clearSearch?.addEventListener('click', () => { search.value = ''; applySearch(); search.focus(); });
  more.addEventListener('click', () => { void load(); });
  window.addEventListener('hashchange', focusLinkedPost);
  window.addEventListener('miu:saved-changed', () => {
    list.querySelectorAll('[data-hub-save]').forEach(button => button.setAttribute('aria-pressed', String(saved.has(button.dataset.hubSave))));
  });
  void saved?.load().catch(() => {});
  void load({ reset: true });
  window.siteStartup?.watch?.(() => {
    if (loading || nextPage > 2 || list.contains(document.activeElement)) return;
    return load({ reset: true, quiet: true });
  });
})();
