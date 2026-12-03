(function () {
  const list = document.getElementById('communityFeedList');
  const status = document.getElementById('communityFeedStatus');
  const filters = [...document.querySelectorAll('.feed-filter')];
  const gallery = document.getElementById('feedGallery');
  const engagement = window.FeedEngagement;
  const escapeHtml = window.MiuUI.escapeHtml;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const params = new URLSearchParams(window.location.search);
  const requestedPost = Number(params.get('post'));
  let sharedKey = params.get('entry');
  let sharedEntry;
  let focusedSharedPost = false;
  let entries = [];
  let displayed = [];
  let photos = [];
  let photoIndex = 0;

  const icons = {
    heart: '<path d="M20.7 4.8a5.3 5.3 0 0 0-7.5 0L12 6l-1.2-1.2a5.3 5.3 0 0 0-7.5 7.5l1.2 1.2L12 21l7.5-7.5 1.2-1.2a5.3 5.3 0 0 0 0-7.5Z"/>',
    comments: '<path d="M20 11a8 8 0 0 1-8 8H4l2.1-3.2A8 8 0 1 1 20 11Z"/><path d="M8.5 11h7"/>',
    share: '<path d="M13 4v4c-5.4.5-8.2 3.3-9 9 2.8-2.9 5.7-4 9-4v4l7-6.5L13 4Z"/>',
    menu: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
    send: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4 18-7Z"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4V3Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'
  };
  const saved = window.MiuSaved;
  const saveKey = entry => (entry.isEvent ? 'event:' : 'feed:') + entry.feedKey;
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  const parseDate = (value) => {
    if (!value) return null;
    const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  function publicationLabel(date) {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes >= 0 && minutes < 1) return 'Just now';
    const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    if (minutes > 0 && minutes < 60) return relative.format(-minutes, 'minute');
    if (minutes >= 60 && minutes < 1440) return relative.format(-Math.floor(minutes / 60), 'hour');
    if (minutes >= 1440 && minutes < 10080) return relative.format(-Math.floor(minutes / 1440), 'day');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(date.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' }) });
  }

  function describe(row) {
    const item = row.item;
    const isEvent = row.collection === 'events';
    const galleryImages = Array.isArray(item.images) ? item.images : [];
    const cover = item.image === row.club.image || (isEvent && !row.university && window.isMiuEventLogo(item.image)) ? [] : [item.image];
    const media = [...new Set([...cover, ...galleryImages].filter(Boolean))];
    let logoFallback = '';
    if (!media.length) {
      const fallback = isEvent
        ? window.miuEventPictures({ ...item, university: row.university, clubImage: row.club.image }, 1400)[0]
        : { src: row.club.image, isLogo: true };
      if (fallback?.src) {
        media.push(fallback.src);
        if (fallback.isLogo) logoFallback = fallback.src;
      }
    }
    const announcement = row.university || /announcement|notice/.test(String(item.type || item.category || item.kind || '').toLowerCase());
    return {
      ...row, isEvent, media, logoFallback,
      eventDate: isEvent ? parseDate(item.date) : null,
      publishedAt: parseDate(item.publishedAt || item.createdAt || item.submittedAt || item.date),
      label: row.university ? 'University Announcement' : announcement ? 'Announcement' : ''
    };
  }

  function renderMedia(entry, title) {
    const sources = entry.media;
    if (!sources.length) return '';
    // Instagram-style carousel: one photo at a time, swipe sideways, dots and a 1/N counter.
    const slides = sources.map((source, index) => window.FeedMedia.isVideo(source)
      ? window.FeedMedia.render(source, title, 'feed-photo')
      : '<button class="feed-photo" type="button" data-feed-photo="' + index +
      '" aria-label="View photo ' + (index + 1) + ' of ' + sources.length + '"><img' +
      (source === entry.logoFallback ? ' class="university-brand-image"' : '') + ' src="' +
      escapeHtml((window.miuImage || String)(source, 1000)) + '" alt="" loading="lazy" decoding="async" /></button>').join('');
    if (sources.length === 1) return '<div class="feed-carousel"><div class="feed-carousel-track">' + slides + '</div></div>';
    return '<div class="feed-carousel" data-feed-carousel><div class="feed-carousel-track">' + slides + '</div>' +
      '<span class="feed-carousel-count" aria-hidden="true">1/' + sources.length + '</span>' +
      '<button class="feed-carousel-arrow is-prev" type="button" data-carousel-step="-1" aria-label="Previous photo" hidden>&lsaquo;</button>' +
      '<button class="feed-carousel-arrow is-next" type="button" data-carousel-step="1" aria-label="Next photo">&rsaquo;</button>' +
      '<span class="feed-carousel-dots" aria-hidden="true">' + sources.map((_, index) => '<i' + (index === 0 ? ' class="is-on"' : '') + '></i>').join('') + '</span></div>';
  }

  function renderCard(entry, index) {
    const { club, item, isEvent, publishedAt, feedKey } = entry;
    const title = String(item.title || '').trim();
    const message = String(item.text || item.description || '').trim();
    const date = publishedAt ? '<time datetime="' + publishedAt.toISOString() + '" title="' + escapeHtml(publishedAt.toLocaleString()) +
      '">' + escapeHtml(publicationLabel(publishedAt)) + '</time>' : '';
    const avatar = club.image && !(isEvent && !entry.university && window.isMiuEventLogo(club.image))
      ? '<img src="' + escapeHtml((window.miuImage || String)(club.image, 160)) + '" alt="" class="feed-author-image" loading="lazy" />'
      : '<span class="feed-author-image feed-author-initial" aria-hidden="true">' + escapeHtml(String(club.name || 'MIU').charAt(0)) + '</span>';
    const eventDate = entry.eventDate?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const meta = isEvent ? [eventDate, item.time && (window.formatSiteTime?.(item.time) || item.time), item.location].filter(Boolean).join(' · ') : '';
    const menu = feedKey ? '<details class="feed-post-menu"><summary aria-label="Post options">' + icon('menu') +
      '</summary><button type="button" data-feed-action="copy">Copy post link</button></details>' : '';
    const savedKey = feedKey ? saveKey(entry) : '';
    const isSaved = saved.has(savedKey, isEvent ? ['event:' + club.id + '-' + entry.index] : []);
    const shareButton = '<button class="feed-share" type="button" data-feed-action="share" aria-haspopup="dialog" aria-label="Share post">' + icon('send') + '</button>';
    const actions = feedKey ? '<div class="feed-social-actions">' +
      '<button class="feed-like" type="button" aria-label="Like post" aria-pressed="false" data-feed-action="like">' + icon('heart') + '<span>0</span></button>' +
      '<button type="button" data-feed-action="comments" aria-haspopup="dialog" aria-label="Comments">' + icon('comments') + '<span data-comment-count>0</span></button>' +
      shareButton +
      '<button class="feed-save" type="button" data-feed-save="' + escapeHtml(savedKey) + '" aria-pressed="' + isSaved + '" aria-label="Save post">' + icon('bookmark') + '</button>' +
      '</div><p class="feed-interaction-status" role="status"></p>' :
      entry.university ? '<div class="feed-social-actions">' + shareButton + '</div><p class="feed-interaction-status" role="status"></p>' : '';
    const interaction = entry.university && window.studentFeedbackForm ? window.studentFeedbackForm('university', item.id, item.interaction, item.question, item.options) : '';
    const postDate = publishedAt ? '<span class="feed-author-date">' + icon('calendar') + '<time datetime="' + publishedAt.toISOString() + '">' +
      escapeHtml(publishedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) + '</time></span>' : '';
    const heading = title || (entry.label || club.name || 'MIU');
    return '<article class="feed-post-card feed-social-card" data-feed-index="' + index + '"' +
      (feedKey ? ' data-feed-key="' + escapeHtml(feedKey) + '"' : '') +
      (entry.university ? ' data-university-content-id="' + escapeHtml(item.id) + '"' : '') + '>' +
      '<header class="feed-author">' + avatar + '<div class="feed-author-copy"><strong>' + escapeHtml(club.name || 'MIU') + '</strong>' +
      postDate + (entry.label ? '<span class="feed-author-label">' + escapeHtml(entry.label) + '</span>' : '') + '</div>' + menu + '</header>' +
      // Card order: photos, actions row, then the title, a 2-line description and "Read more".
      '<div class="feed-social-body">' + renderMedia(entry, title || 'Club post') + '</div>' +
      actions +
      '<div class="feed-post-text">' +
      '<h2 class="feed-timeline-title">' + escapeHtml(heading) + '</h2>' +
      (message && message !== title ? '<p class="feed-caption" data-feed-caption>' + escapeHtml(message) + '</p>' +
        '<button class="feed-read-more" type="button" data-feed-more hidden>Read more <span aria-hidden="true">→</span></button>' : '') +
      interaction + '</div></article>';
  }

  function render() {
    displayed = sharedEntry ? [sharedEntry, ...entries.filter(entry => entry.feedKey !== sharedEntry.feedKey)] : entries;
    list.innerHTML = displayed.map(renderCard).join('');
    status.hidden = displayed.length > 0;
    status.textContent = activeFilter === 'all' ? 'No club updates have been published yet.' : 'No posts match this filter yet.';
    void engagement.refresh();
    // Show "more" only on captions that are actually cut off.
    (window.requestAnimationFrame || (callback => callback()))(() => list.querySelectorAll?.('[data-feed-caption]').forEach(caption => {
      const more = caption.nextElementSibling;
      if (more?.matches('[data-feed-more]')) more.hidden = caption.scrollHeight <= caption.clientHeight + 2;
    }));
    if (focusedSharedPost) return;
    const requested = sharedKey ? [...list.children].find(card => card.dataset.feedKey === sharedKey)
      : Number.isSafeInteger(requestedPost) && requestedPost > 0 ? list.querySelector(`[data-university-content-id="${requestedPost}"]`) : null;
    if (!requested) return;
    focusedSharedPost = true;
    requested.tabIndex = -1;
    requested.scrollIntoView({ block: 'start' });
    requested.focus({ preventScroll: true });
  }

  function showPhoto() {
    const image = document.getElementById('feedGalleryImage');
    image.src = (window.miuImage || String)(photos[photoIndex], 1400);
    image.alt = 'Photo ' + (photoIndex + 1) + ' of ' + photos.length;
    document.getElementById('feedGalleryPosition').textContent = (photoIndex + 1) + ' / ' + photos.length;
    document.getElementById('feedGalleryPrevious').disabled = photoIndex === 0;
    document.getElementById('feedGalleryNext').disabled = photoIndex === photos.length - 1;
    gallery.querySelector('.feed-gallery-controls').hidden = photos.length < 2;
  }

  // "Read more" opens the post on its own (full caption, all photos, like / comment / save), like an
  // Instagram post page; the address bar gets the post's link so it can be shared.
  let postView, postViewBody;
  let postViewReturn = '';
  function ensurePostView() {
  if (postView) return;
  postView = document.createElement('dialog');
  postView.className = 'feed-post-view';
  postView.setAttribute('aria-label', 'Post');
  // The card sits in a copy of the Feed list wrapper so it gets exactly the Feed's card styles.
  postView.innerHTML = '<header class="feed-dialog-heading"><h2>Post</h2><form method="dialog"><button class="feed-dialog-close" type="submit" aria-label="Close post">&times;</button></form></header>'
    + '<div id="feedPostViewBody" class="feed-post-view-body"><div id="communityFeedList" class="' + escapeHtml(list.className) + '" data-post-view></div></div>';
  (list.closest('.social-feed-page') || document.body).append(postView);
  postViewBody = postView.querySelector('[data-post-view]');
  postView.addEventListener('close', () => {
    if (postViewReturn) history.replaceState(null, '', postViewReturn);
    postViewReturn = '';
    postViewBody.replaceChildren();
  });
  postView.addEventListener('click', event => { if (event.target === postView) postView.close(); });
  postViewBody.addEventListener('click', handleCardClick);
  postViewBody.addEventListener('scroll', syncCarousel, true);
  }
  function openPost(entry, index) {
    ensurePostView();
    postViewBody.innerHTML = renderCard(entry, index);
    postViewBody.querySelector('[data-feed-caption]')?.classList.add('is-expanded');
    postViewBody.querySelector('[data-feed-more]')?.remove();
    if (entry.feedKey) {
      postViewReturn = location.href;
      const url = new URL(location.href);
      url.searchParams.set('entry', entry.feedKey);
      history.replaceState(null, '', url);
    }
    void engagement.refresh();
    postView.showModal();
    postView.scrollTop = 0;
  }

  async function handleCardClick(event) {
    const card = event.target.closest('[data-feed-index]');
    const entry = displayed[Number(card?.dataset.feedIndex)];
    if (!entry) return;
    const save = event.target.closest('[data-feed-save]');
    if (save) {
      const feedback = card.querySelector('.feed-interaction-status');
      const id = save.dataset.feedSave;
      const aliases = entry.isEvent ? ['event:' + entry.club.id + '-' + entry.index] : [];
      save.disabled = true;
      try { await saved.set(id, !saved.has(id, aliases), aliases); feedback.textContent = ''; }
      catch (error) { feedback.textContent = error.message; }
      finally { save.disabled = false; }
      return;
    }
    const step = event.target.closest('[data-carousel-step]');
    if (step) {
      const track = step.closest('[data-feed-carousel]').querySelector('.feed-carousel-track');
      track.scrollBy({ left: Number(step.dataset.carouselStep) * track.clientWidth, behavior: 'smooth' });
      return;
    }
    const more = event.target.closest('[data-feed-more]');
    if (more) { openPost(entry, Number(card.dataset.feedIndex)); return; }
    const photo = event.target.closest('[data-feed-photo]');
    if (photo) {
      const source = entry.media[Number(photo.dataset.feedPhoto)];
      if (source && source === entry.logoFallback) {
        window.openMiuEventPhoto({ src: source, isLogo: true }, entry.item.title || entry.club.name);
        return;
      }
      photos = entry.media.filter(source => !window.FeedMedia.isVideo(source));
      photoIndex = photos.indexOf(entry.media[Number(photo.dataset.feedPhoto)]);
      showPhoto();
      gallery.showModal();
      return;
    }
    const button = event.target.closest('[data-feed-event]');
    if (!button) return;
    button.disabled = true;
    try {
      await window.openEventModal({ ...entry.item, clubId: entry.club.id, clubName: entry.club.name, clubImage: entry.club.image,
        eventIndex: entry.index, university: entry.university === true, universityContentId: entry.item.id });
    } catch (error) { button.textContent = error.message; }
    finally { button.disabled = false; }
  }
  list.addEventListener('click', handleCardClick);
  // Keep each carousel's counter, dots and arrows in step with its scroll position.
  const syncCarousel = event => {
    const track = event.target;
    if (!track.classList?.contains('feed-carousel-track')) return;
    const carousel = track.closest('[data-feed-carousel]');
    if (!carousel) return;
    const total = track.children.length;
    const current = Math.min(total - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
    carousel.querySelector('.feed-carousel-count').textContent = (current + 1) + '/' + total;
    carousel.querySelectorAll('.feed-carousel-dots i').forEach((dot, index) => dot.classList.toggle('is-on', index === current));
    carousel.querySelector('.is-prev').hidden = current === 0;
    carousel.querySelector('.is-next').hidden = current === total - 1;
  };
  list.addEventListener('scroll', syncCarousel, true);
  document.getElementById('feedGalleryPrevious').onclick = () => { photoIndex--; showPhoto(); };
  document.getElementById('feedGalleryNext').onclick = () => { photoIndex++; showPhoto(); };
  window.addEventListener('miu:saved-changed', () => {
    document.querySelectorAll('#communityFeedList [data-feed-save], #feedPostViewBody [data-feed-save]').forEach(button => {
      const entry = displayed[Number(button.closest('[data-feed-index]').dataset.feedIndex)];
      const aliases = entry?.isEvent ? ['event:' + entry.club.id + '-' + entry.index] : [];
      button.setAttribute('aria-pressed', String(saved.has(button.dataset.feedSave, aliases)));
    });
  });
  void saved.load().catch(() => {});

  function markFilter() {
    filters.forEach(button => {
      const selected = button.dataset.filter === activeFilter;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  const pager = window.MiuPagination.create({
    section: 'feed', list, post: requestedPost,
    render(rows) { entries = rows.map(describe); render(); },
    onError(error) {
      status.hidden = false;
      status.textContent = error.message;
    }
  });
  let activeFilter = pager.filter;
  markFilter();
  filters.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    markFilter();
    const menu = button.closest('details');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus({ preventScroll: true });
    }
    if (sharedKey) {
      sharedKey = null;
      sharedEntry = null;
      const url = new URL(location.href);
      url.searchParams.delete('entry');
      history.replaceState(null, '', url);
    }
    void pager.setFilter(activeFilter);
  }));
  const firstPage = pager.load();
  if (sharedKey && /^[1-9]\d{0,15}\.(posts|events)\.(r[1-9]\d{0,15}|h[0-9a-f]{32})$/.test(sharedKey)) {
    const key = sharedKey;
    void firstPage.then(async () => {
      if (sharedKey !== key || entries.some(entry => entry.feedKey === key)) return;
      const row = await engagement.request('/api/feed-interactions/' + key + '/post');
      if (sharedKey === key) {
        sharedEntry = describe(row);
        render();
      }
    }).catch(error => {
      if (sharedKey !== key || focusedSharedPost) return;
      status.hidden = false;
      status.textContent = error.message;
    });
  }
  window.siteStartup.watch(async () => { await pager.load(); await engagement.refresh(); });
})();
