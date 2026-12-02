// Club stories on the Feed: a row of club logos with a ring (burgundy-gold when there is something
// new, grey once watched). Tapping one opens a full-screen viewer like Instagram: progress bars,
// tap right / left for next / previous, hold to pause, swipe down or × to close. Stories come from
// /api/club-stories (approved through the normal steps, shown for 24 hours).
(() => {
  const row = document.getElementById('feedStories');
  if (!row) return;
  const escapeHtml = window.MiuUI.escapeHtml;
  const image = (src, width) => (window.miuImage || String)(src, width);
  const isVideo = src => window.FeedMedia?.isVideo ? window.FeedMedia.isVideo(src) : /\/video\/upload\//.test(src);
  const SEEN_KEY = 'miu-seen-stories';
  const PHOTO_MS = 5000;
  let clubs = [];

  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } };
  const markSeen = key => {
    const set = seen(); set.add(key);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set].slice(-400))); } catch { /* private mode: rings just stay new */ }
  };
  const frameKey = (club, story, index) => `${club.id}:${story.id}:${index}`;
  const frames = club => club.stories.flatMap(story => story.share
    ? [{ club, story, share: story.share, key: frameKey(club, story, 0) }]
    : story.media.map((src, index) => ({ club, story, src, key: frameKey(club, story, index) })));
  const clubSeen = club => frames(club).every(frame => seen().has(frame.key));
  function ago(value) {
    const minutes = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 60000));
    return minutes < 1 ? 'now' : minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h`;
  }

  function paintRow() {
    row.hidden = !clubs.length;
    row.innerHTML = clubs.map((club, index) => `
      <button type="button" class="feed-story-bubble${clubSeen(club) ? ' is-seen' : ''}" data-story-club="${index}" aria-label="View ${escapeHtml(club.name)} story">
        <span class="feed-story-ring">${club.image ? `<img src="${escapeHtml(image(club.image, 160))}" alt="" loading="lazy">` : `<b>${escapeHtml(club.name.charAt(0) || 'M')}</b>`}</span>
        <span class="feed-story-name">${escapeHtml(club.name)}</span>
      </button>`).join('');
  }

  // Viewer
  const viewer = document.createElement('dialog');
  viewer.className = 'feed-story-viewer';
  viewer.setAttribute('aria-label', 'Club story');
  viewer.innerHTML = `
    <div class="feed-story-stage" tabindex="-1" autofocus>
      <div class="feed-story-bars" aria-hidden="true"></div>
      <header class="feed-story-head">
        <span class="feed-story-avatar"></span>
        <span class="feed-story-who"><strong></strong><time></time></span>
        <button type="button" class="feed-story-pause" aria-label="Pause story">❚❚</button>
        <button type="button" class="feed-story-close" aria-label="Close story">&times;</button>
      </header>
      <div class="feed-story-media"></div>
      <p class="feed-story-caption"></p>
      <button type="button" class="feed-story-nav is-prev" aria-label="Previous"></button>
      <button type="button" class="feed-story-nav is-next" aria-label="Next"></button>
      <section class="feed-story-comments" hidden aria-label="Story comments"><header><strong>Comments</strong><button type="button" data-story-comments-close aria-label="Close comments">&times;</button></header><ol></ol></section>
      <form class="feed-story-reply" data-no-unsaved>
        <input type="text" maxlength="500" placeholder="Send a comment…" aria-label="Comment on this story">
        <button type="button" class="feed-story-icon" data-story-like aria-pressed="false" aria-label="Like story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg><span data-story-likes></span></button>
        <button type="button" class="feed-story-icon" data-story-comments aria-label="Comments"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/></svg><span data-story-comment-count></span></button>
        <button type="button" class="feed-story-icon" data-story-share aria-label="Share story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg></button>
      </form>
    </div>`;
  document.body.append(viewer);
  const bars = viewer.querySelector('.feed-story-bars');
  const mediaBox = viewer.querySelector('.feed-story-media');
  const pauseButton = viewer.querySelector('.feed-story-pause');
  let clubIndex = 0, frameIndex = 0, timer = 0, startedAt = 0, elapsed = 0, paused = false, raf = 0;
  const stageEl = viewer.querySelector('.feed-story-stage');
  const replyForm = viewer.querySelector('.feed-story-reply');
  const replyInput = replyForm.querySelector('input');
  // The site's dark-mode input colours must not apply on top of the story.
  for (const [name, value] of [['background', 'transparent'], ['color', '#fff'], ['border', '1px solid rgba(255,255,255,.55)'], ['box-shadow', 'none']]) replyInput.style.setProperty(name, value, 'important');
  const likeButton = replyForm.querySelector('[data-story-like]');
  const commentsPanel = viewer.querySelector('.feed-story-comments');
  const storyApi = frame => `/api/club-stories/${frame.club.id}/${frame.story.id}`;

  // Background picked from the picture itself, like Instagram: the colours at its top and bottom
  // edges, as a gradient behind it (the MIU colours when the picture cannot be read).
  const palettes = new Map();
  function palette(src) {
    if (!palettes.has(src)) palettes.set(src, new Promise(resolve => {
      const probe = new Image();
      probe.crossOrigin = 'anonymous';
      probe.onload = () => {
        try {
          const canvas = document.createElement('canvas'); canvas.width = 12; canvas.height = 12;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(probe, 0, 0, 12, 12);
          const row = y => { const d = ctx.getImageData(0, y, 12, 1).data; const c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) c[k] += d[i + k]; return c.map(v => Math.round(v / 12 * 0.82)); };
          resolve([row(0), row(11)].map(c => `rgb(${c.join(',')})`));
        } catch { resolve(null); }
      };
      probe.onerror = () => resolve(null);
      probe.src = image(src, 200);
    }));
    return palettes.get(src);
  }
  async function paintBackground(frame) {
    const src = frame.share ? frame.share.image : isVideo(frame.src) ? '' : frame.src;
    const colours = src ? await palette(src) : null;
    if (currentFrames()[frameIndex]?.key !== frame.key) return;
    const gradient = colours ? `linear-gradient(180deg, ${colours[0]}, ${colours[1]})` : '';
    stageEl.style.background = gradient;
    mediaBox.querySelector('.feed-story-share')?.style.setProperty('background', gradient);
  }

  // Likes, comments and share for the story on screen.
  async function paintSummary(frame) {
    likeButton.setAttribute('aria-pressed', 'false');
    replyForm.querySelector('[data-story-likes]').textContent = '';
    replyForm.querySelector('[data-story-comment-count]').textContent = '';
    try {
      const response = await fetch(`${storyApi(frame)}/summary`, { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok || currentFrames()[frameIndex]?.key !== frame.key) return;
      const data = await response.json();
      likeButton.setAttribute('aria-pressed', String(data.liked));
      replyForm.querySelector('[data-story-likes]').textContent = data.likes || '';
      replyForm.querySelector('[data-story-comment-count]').textContent = data.comments || '';
    } catch { /* counts are optional */ }
  }
  async function storyRequest(frame, path, options) {
    const response = await fetch(`${storyApi(frame)}${path}`, { credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, ...options });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) { location.href = '/pages/applicant-login.html?redirect=' + encodeURIComponent(location.pathname + location.search); throw new Error(''); }
    if (!response.ok) throw new Error(data.message || 'Please try again.');
    return data;
  }
  likeButton.addEventListener('click', async event => {
    event.stopPropagation();
    const frame = currentFrames()[frameIndex];
    const liked = likeButton.getAttribute('aria-pressed') !== 'true';
    likeButton.setAttribute('aria-pressed', String(liked));
    try {
      const data = await storyRequest(frame, '/like', { method: 'PUT', body: JSON.stringify({ liked }) });
      replyForm.querySelector('[data-story-likes]').textContent = data.likes || '';
    } catch { likeButton.setAttribute('aria-pressed', String(!liked)); }
  });
  replyForm.addEventListener('submit', async event => {
    event.preventDefault();
    const body = replyInput.value.trim();
    if (!body) return;
    const frame = currentFrames()[frameIndex];
    const requestId = crypto.randomUUID?.() || ('00000000-0000-4000-8000-' + String(Date.now()).padStart(12, '0').slice(-12));
    replyInput.disabled = true;
    try {
      const data = await storyRequest(frame, '/comments', { method: 'POST', body: JSON.stringify({ body, requestId }) });
      replyInput.value = '';
      replyInput.placeholder = 'Comment sent';
      replyForm.querySelector('[data-story-comment-count]').textContent = data.comments || '';
      if (!commentsPanel.hidden) await openComments();
    } catch (error) { if (error.message) replyInput.placeholder = error.message; }
    finally { replyInput.disabled = false; }
  });
  replyInput.addEventListener('focus', () => setPaused(true));
  replyInput.addEventListener('blur', () => { if (commentsPanel.hidden && !replyInput.value) setPaused(false); });
  async function openComments() {
    const frame = currentFrames()[frameIndex];
    setPaused(true);
    commentsPanel.hidden = false;
    const list = commentsPanel.querySelector('ol');
    list.innerHTML = '<li class="is-empty">Loading…</li>';
    try {
      const { comments } = await storyRequest(frame, '/comments');
      list.innerHTML = comments.length ? comments.map(comment => `<li><strong>${escapeHtml(comment.name)}</strong> ${escapeHtml(comment.body)}<small>${escapeHtml(ago(comment.createdAt))}</small></li>`).join('')
        : '<li class="is-empty">No comments yet. Be the first.</li>';
    } catch (error) { list.innerHTML = `<li class="is-empty">${escapeHtml(error.message || '')}</li>`; }
  }
  replyForm.querySelector('[data-story-comments]').addEventListener('click', event => { event.stopPropagation(); void openComments(); });
  commentsPanel.querySelector('[data-story-comments-close]').addEventListener('click', () => { commentsPanel.hidden = true; setPaused(false); });
  replyForm.querySelector('[data-story-share]').addEventListener('click', async event => {
    event.stopPropagation();
    const frame = currentFrames()[frameIndex];
    const url = new URL('/pages/feed.html', location.origin);
    url.searchParams.set('story', `${frame.club.id}-${frame.story.id}`);
    setPaused(true);
    try { if (navigator.share) await navigator.share({ title: `${frame.club.name} story`, url: url.href }); else { await navigator.clipboard.writeText(url.href); replyInput.placeholder = 'Story link copied'; } }
    catch { /* cancelled */ }
    setPaused(false);
  });
  replyForm.addEventListener('pointerdown', event => event.stopPropagation());
  commentsPanel.addEventListener('pointerdown', event => event.stopPropagation());

  function currentFrames() { return frames(clubs[clubIndex]); }
  function show() {
    cancelAnimationFrame(raf); clearTimeout(timer);
    const list = currentFrames();
    const frame = list[frameIndex];
    if (!frame) return close();
    const club = frame.club;
    markSeen(frame.key);
    bars.innerHTML = list.map((_, index) => `<i class="${index < frameIndex ? 'is-done' : ''}"><b></b></i>`).join('');
    viewer.querySelector('.feed-story-avatar').innerHTML = club.image ? `<img src="${escapeHtml(image(club.image, 120))}" alt="">` : '';
    viewer.querySelector('.feed-story-who strong').textContent = club.name;
    viewer.querySelector('.feed-story-who time').textContent = ago(frame.story.publishedAt);
    const caption = frame.story.title && frame.story.title !== 'Story' ? frame.story.title : '';
    viewer.querySelector('.feed-story-caption').textContent = caption;
    viewer.querySelector('.feed-story-caption').hidden = !caption;
    if (frame.share) {
      // A shared post / event / booth / sponsor: its card on the MIU colours, with a link to open it.
      const share = frame.share;
      const meta = [share.date, share.location].filter(Boolean).join(' · ');
      mediaBox.innerHTML = `<div class="feed-story-share"><article class="feed-story-share-card">
        ${share.image ? `<img src="${escapeHtml(image(share.image, 900))}" alt="">` : ''}
        <div class="feed-story-share-copy"><span>${escapeHtml(share.kind || 'Post')}</span><h3>${escapeHtml(share.title)}</h3>${meta ? `<p>${escapeHtml(meta)}</p>` : ''}
        <small>${escapeHtml(club.name)}</small></div></article>
        ${share.link ? `<a class="feed-story-share-link" href="${escapeHtml(share.link)}">View ${escapeHtml((share.kind || 'post').toLowerCase())} <span aria-hidden="true">→</span></a>` : ''}</div>`;
    } else if (isVideo(frame.src)) {
      mediaBox.innerHTML = `<video src="${escapeHtml(frame.src)}" playsinline autoplay preload="auto"></video>`;
      const video = mediaBox.querySelector('video');
      video.muted = false;
      video.addEventListener('ended', next);
      video.play().catch(() => { video.muted = true; void video.play().catch(() => {}); });
    } else {
      mediaBox.innerHTML = `<img src="${escapeHtml(image(frame.src, 1080))}" alt="${escapeHtml(caption || club.name + ' story')}">`;
    }
    elapsed = 0; startedAt = performance.now(); paused = false; pauseButton.textContent = '❚❚'; pauseButton.setAttribute('aria-label', 'Pause story');
    commentsPanel.hidden = true; replyInput.value = ''; replyInput.placeholder = 'Send a comment…';
    stageEl.style.background = '';
    void paintBackground(frame);
    void paintSummary(frame);
    tick();
  }
  function duration() {
    const video = mediaBox.querySelector('video');
    return video && Number.isFinite(video.duration) && video.duration > 0 ? video.duration * 1000 : PHOTO_MS;
  }
  function tick() {
    const bar = bars.children[frameIndex]?.firstElementChild;
    const video = mediaBox.querySelector('video');
    const spent = video ? video.currentTime * 1000 : elapsed + (paused ? 0 : performance.now() - startedAt);
    const share = Math.min(1, spent / duration());
    if (bar) bar.style.width = `${share * 100}%`;
    if (!video && share >= 1) { next(); return; }
    raf = requestAnimationFrame(tick);
  }
  function setPaused(value) {
    if (paused === value) return;
    const video = mediaBox.querySelector('video');
    if (value) { elapsed += performance.now() - startedAt; video?.pause(); }
    else { startedAt = performance.now(); void video?.play().catch(() => {}); }
    paused = value;
    pauseButton.textContent = value ? '▶' : '❚❚';
    pauseButton.setAttribute('aria-label', value ? 'Play story' : 'Pause story');
  }
  function next() {
    if (frameIndex < currentFrames().length - 1) { frameIndex += 1; show(); return; }
    if (clubIndex < clubs.length - 1) { clubIndex += 1; frameIndex = 0; show(); return; }
    close();
  }
  function previous() {
    if (frameIndex > 0) { frameIndex -= 1; show(); return; }
    if (clubIndex > 0) { clubIndex -= 1; frameIndex = 0; show(); return; }
    show();
  }
  function open(index) {
    clubIndex = index;
    // Start at the first story this person has not watched yet.
    const list = currentFrames();
    const firstNew = list.findIndex(frame => !seen().has(frame.key));
    frameIndex = firstNew < 0 ? 0 : firstNew;
    viewer.showModal();
    show();
  }
  function close() {
    cancelAnimationFrame(raf); clearTimeout(timer);
    mediaBox.querySelector('video')?.pause();
    if (viewer.open) viewer.close();
  }
  viewer.addEventListener('close', () => { cancelAnimationFrame(raf); mediaBox.replaceChildren(); paintRow(); });
  viewer.querySelector('.feed-story-close').addEventListener('click', close);
  viewer.querySelector('.is-next').addEventListener('click', next);
  viewer.querySelector('.is-prev').addEventListener('click', previous);
  pauseButton.addEventListener('click', () => setPaused(!paused));
  // Hold to pause; swipe down to close.
  let downY = null, holdTimer = 0, held = false;
  const stage = viewer.querySelector('.feed-story-stage');
  stage.addEventListener('pointerdown', event => {
    downY = event.clientY; held = false;
    holdTimer = setTimeout(() => { held = true; setPaused(true); }, 220);
  });
  stage.addEventListener('pointerup', event => {
    clearTimeout(holdTimer);
    if (downY !== null && event.clientY - downY > 90) close();
    else if (held) setPaused(false);
    downY = null;
  });
  stage.addEventListener('click', event => { if (held) { event.stopPropagation(); event.preventDefault(); held = false; } }, true);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') next();
    else if (event.key === 'ArrowLeft') previous();
    else if (event.key === ' ') { event.preventDefault(); setPaused(!paused); }
  });
  row.addEventListener('click', event => {
    const bubble = event.target.closest('[data-story-club]');
    if (bubble) open(Number(bubble.dataset.storyClub));
  });

  let linkedStory = new URLSearchParams(location.search).get('story');
  async function load() {
    try {
      const response = await fetch('/api/club-stories', { cache: 'no-store' });
      if (!response.ok) return;
      clubs = (await response.json()).clubs || [];
      // Clubs with something new come first (MIU stays first).
      clubs.sort((a, b) => Number(b.id === 0) - Number(a.id === 0) || Number(clubSeen(a)) - Number(clubSeen(b)));
      paintRow();
      if (linkedStory && !viewer.open) {
        const [clubId, storyId] = linkedStory.split('-').map(Number);
        linkedStory = null;
        const index = clubs.findIndex(club => club.id === clubId);
        if (index >= 0) {
          open(index);
          const at = currentFrames().findIndex(frame => frame.story.id === storyId);
          if (at > 0) { frameIndex = at; show(); }
        }
      }
    } catch { /* The Feed works without stories. */ }
  }
  void load();
  window.siteStartup?.watch?.(load);
  window.MiuFeedStories = Object.freeze({ reload: load });
})();
