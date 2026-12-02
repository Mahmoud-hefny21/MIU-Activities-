// Club stories on the Feed: a row of club logos with a ring (burgundy-gold when there is something
// new, grey once watched). Tapping one opens a full-screen viewer like Instagram: progress bars,
// tap right / left for next / previous, hold to pause, swipe down or × to close. Stories come from
// /api/club-stories (approved through the normal steps, shown for 24 hours).
(() => {
  const row = document.getElementById('feedStories');
  if (!row) return;
  const escapeHtml = window.MiuUI.escapeHtml;
  const image = (src, width) => (window.miuImage || String)(src, width);
  const storyLogo = club => club.image
    ? `<img src="${escapeHtml(image(club.image, 192))}" alt="">`
    : `<b>${escapeHtml(club.name.charAt(0) || 'M')}</b>`;
  const isVideo = src => window.FeedMedia?.isVideo ? window.FeedMedia.isVideo(src) : /\/video\/upload\//.test(src);
  const SEEN_KEY = 'miu-seen-stories';
  const PHOTO_MS = 5000;
  let clubs = [];
  let viewing = [];
  const summaries = new Map();
  const pendingLikes = new Set();
  const summaryRequests = new Map();

  const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } };
  const markSeen = key => {
    const set = seen(); set.add(key);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set].slice(-400))); } catch { /* private mode: rings just stay new */ }
  };
  const frameKey = (club, story, index) => `${club.id}:${story.id}:${index}`;
  const frames = club => club.stories.flatMap(story => story.share
    ? [{ club, story, share: story.share, key: frameKey(club, story, 0) }]
    : story.media.map((src, index) => ({ club, story, src, key: frameKey(club, story, index) })));
  function ago(value) {
    const minutes = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 60000));
    return minutes < 1 ? 'now' : minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h`;
  }

  function paintRow() {
    const watched = seen();
    const groups = clubs.map(club => ({
      club,
      latestNew: Math.max(...frames(club).filter(frame => !watched.has(frame.key)).map(frame => Date.parse(frame.story.publishedAt)))
    })).sort((a, b) => a.latestNew === b.latestNew ? 0 : b.latestNew - a.latestNew);
    clubs = groups.map(group => group.club);
    row.hidden = !clubs.length;
    row.innerHTML = groups.map(({ club, latestNew }, index) => `
      <button type="button" class="feed-story-bubble${latestNew === -Infinity ? ' is-seen' : ''}" data-story-club="${index}" aria-label="View ${escapeHtml(club.name)} story">
        <span class="feed-story-ring"><span class="feed-story-logo">${storyLogo(club)}</span></span>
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
        <span class="feed-story-avatar feed-story-logo"></span>
        <span class="feed-story-who"><strong></strong><time></time></span>
        <button type="button" class="feed-story-pause" aria-label="Pause story">❚❚</button>
        <button type="button" class="feed-story-close" aria-label="Close story">&times;</button>
      </header>
      <div class="feed-story-media"></div>
      <button type="button" class="feed-story-nav is-prev" aria-label="Previous"></button>
      <button type="button" class="feed-story-nav is-next" aria-label="Next"></button>
      <div class="feed-story-footer">
      <section class="feed-story-comments" hidden aria-label="Story comments"><header><strong>Comments</strong><button type="button" data-story-comments-close aria-label="Close comments">&times;</button></header><ol></ol></section>
      <p class="feed-story-caption"></p>
      <form class="feed-story-reply" data-no-unsaved>
        <input type="text" maxlength="500" enterkeyhint="send" placeholder="Send a comment…" aria-label="Comment on this story">
        <button type="button" class="feed-story-icon" data-story-like aria-pressed="false" aria-label="Like story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg><span data-story-likes></span></button>
        <button type="button" class="feed-story-icon" data-story-comments aria-label="Comments"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/></svg><span data-story-comment-count></span></button>
        <button type="button" class="feed-story-icon" data-story-share aria-label="Share story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg></button>
      </form>
      </div>
    </div>`;
  document.body.append(viewer);
  const bars = viewer.querySelector('.feed-story-bars');
  const mediaBox = viewer.querySelector('.feed-story-media');
  const pauseButton = viewer.querySelector('.feed-story-pause');
  let clubIndex = 0, frameIndex = 0, startedAt = 0, elapsed = 0, paused = false, raf = 0;
  const stageEl = viewer.querySelector('.feed-story-stage');
  const replyForm = viewer.querySelector('.feed-story-reply');
  const replyInput = replyForm.querySelector('input');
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
    if (frame.share?.layout?.background) {
      mediaBox.querySelector('.feed-story-share')?.style.setProperty('background', frame.share.layout.background);
      return;
    }
    if (frame.share?.image) return;
    const src = frame.share ? frame.share.image : isVideo(frame.src) ? '' : frame.src;
    const colours = src ? await palette(src) : null;
    if (currentFrames()[frameIndex]?.key !== frame.key) return;
    const gradient = colours ? `linear-gradient(180deg, ${colours[0]}, ${colours[1]})` : '';
    stageEl.style.background = gradient;
    mediaBox.querySelector('.feed-story-share')?.style.setProperty('background', gradient);
  }

  // Likes, comments and share for the story on screen.
  function renderSummary() {
    const frame = currentFrames()[frameIndex];
    const key = frame && storyApi(frame);
    const data = summaries.get(key);
    likeButton.disabled = pendingLikes.has(key);
    likeButton.setAttribute('aria-pressed', String(data?.liked ?? false));
    replyForm.querySelector('[data-story-likes]').textContent = data?.likes || '';
    replyForm.querySelector('[data-story-comment-count]').textContent = data?.comments || '';
  }
  async function paintSummary(frame) {
    renderSummary();
    const key = storyApi(frame);
    if (pendingLikes.has(key)) return;
    const request = Symbol();
    summaryRequests.set(key, request);
    try {
      const response = await fetch(`${key}/summary`, { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok) return;
      const data = await response.json();
      if (summaryRequests.get(key) !== request) return;
      summaries.set(key, data);
      renderSummary();
    } catch { /* Keep the last confirmed totals. */ }
    finally { if (summaryRequests.get(key) === request) summaryRequests.delete(key); }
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
    if (!frame) return;
    const key = storyApi(frame);
    if (pendingLikes.has(key)) return;
    pendingLikes.add(key);
    summaryRequests.delete(key);
    renderSummary();
    let saved = false;
    try {
      const before = summaries.get(key) || await storyRequest(frame, '/summary');
      const liked = !before.liked;
      const data = await storyRequest(frame, '/like', { method: 'PUT', body: JSON.stringify({ liked }) });
      summaries.set(key, { ...data, comments: summaries.get(key)?.comments ?? data.comments });
      saved = true;
    } catch { /* Check whether the write reached the server. */ }
    finally {
      pendingLikes.delete(key);
      if (saved) renderSummary();
      else void paintSummary(frame);
    }
  });
  replyForm.addEventListener('submit', async event => {
    event.preventDefault();
    const body = replyInput.value.trim();
    if (!body) return;
    const frame = currentFrames()[frameIndex];
    if (!frame) return;
    const requestId = crypto.randomUUID?.() || ('00000000-0000-4000-8000-' + String(Date.now()).padStart(12, '0').slice(-12));
    replyInput.disabled = true;
    try {
      const data = await storyRequest(frame, '/comments', { method: 'POST', body: JSON.stringify({ body, requestId }) });
      const key = storyApi(frame);
      summaryRequests.delete(key);
      summaries.set(key, { ...data, ...summaries.get(key), comments: data.comments });
      renderSummary();
      if (currentFrames()[frameIndex]?.key !== frame.key) return;
      replyInput.value = '';
      replyInput.placeholder = 'Comment sent';
      if (!commentsPanel.hidden) await openComments();
    } catch (error) { if (error.message && currentFrames()[frameIndex]?.key === frame.key) replyInput.placeholder = error.message; }
    finally { replyInput.disabled = false; }
  });
  replyInput.addEventListener('focus', () => setPaused(true));
  replyInput.addEventListener('blur', () => { if (commentsPanel.hidden && !replyInput.value) setPaused(false); });
  async function openComments() {
    const frame = currentFrames()[frameIndex];
    if (!frame) return;
    setPaused(true);
    commentsPanel.hidden = false;
    const list = commentsPanel.querySelector('ol');
    list.innerHTML = '<li class="is-empty">Loading…</li>';
    try {
      const { comments } = await storyRequest(frame, '/comments');
      if (currentFrames()[frameIndex]?.key !== frame.key) return;
      list.innerHTML = comments.length ? comments.map(comment => `<li><strong>${escapeHtml(comment.name)}</strong> ${escapeHtml(comment.body)}<small>${escapeHtml(ago(comment.createdAt))}</small></li>`).join('')
        : '<li class="is-empty">No comments yet. Be the first.</li>';
    } catch (error) {
      if (currentFrames()[frameIndex]?.key === frame.key) list.innerHTML = `<li class="is-empty">${escapeHtml(error.message || '')}</li>`;
    }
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

  function currentFrames() { return viewing[clubIndex] || []; }
  function show() {
    cancelAnimationFrame(raf);
    const list = currentFrames();
    const frame = list[frameIndex];
    if (!frame) return close();
    const club = frame.club;
    markSeen(frame.key);
    bars.innerHTML = list.map((_, index) => `<i class="${index < frameIndex ? 'is-done' : ''}"><b></b></i>`).join('');
    viewer.querySelector('.feed-story-avatar').innerHTML = storyLogo(club);
    viewer.querySelector('.feed-story-who strong').textContent = club.name;
    viewer.querySelector('.feed-story-who time').textContent = ago(frame.story.publishedAt);
    const caption = frame.story.title && frame.story.title !== 'Story' ? frame.story.title : '';
    viewer.querySelector('.feed-story-caption').textContent = caption;
    viewer.querySelector('.feed-story-caption').hidden = !caption;
    if (frame.share) {
      const share = frame.share;
      const card = window.MiuStoryShareCard.markup(share, club.name);
      const content = share.layout ? `<div class="story-card-canvas"><div class="story-card-position">${card}</div></div>` : card;
      const backdrop = share.layout?.background ? '' : window.MiuStoryShareCard.backdrop(share);
      mediaBox.innerHTML = `<div class="feed-story-share"><div class="story-ambient" aria-hidden="true">${backdrop}</div>${content}</div>`;
      if (share.layout) window.MiuStoryShareCard.position(mediaBox.querySelector('.story-card-position'), share.layout);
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
    if (clubIndex < viewing.length - 1) { clubIndex += 1; frameIndex = 0; show(); return; }
    close();
  }
  function previous() {
    if (frameIndex > 0) { frameIndex -= 1; show(); return; }
    if (clubIndex > 0) { clubIndex -= 1; frameIndex = 0; show(); return; }
    show();
  }
  function open(index, storyId) {
    const watched = seen();
    viewing = clubs.map(club => frames(club).sort((a, b) => Number(watched.has(a.key)) - Number(watched.has(b.key))));
    clubIndex = index;
    frameIndex = Math.max(0, currentFrames().findIndex(frame => frame.story.id === storyId));
    viewer.showModal();
    show();
  }
  function close() {
    cancelAnimationFrame(raf);
    mediaBox.querySelector('video')?.pause();
    if (viewer.open) viewer.close();
  }
  viewer.addEventListener('close', () => { cancelAnimationFrame(raf); viewing = []; mediaBox.replaceChildren(); paintRow(); });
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
    if (event.target.closest('input')) return;
    if (event.key === 'ArrowRight') next();
    else if (event.key === 'ArrowLeft') previous();
    else if (event.key === ' ' && !event.target.closest('button, a')) { event.preventDefault(); setPaused(!paused); }
  });
  row.addEventListener('click', event => {
    const bubble = event.target.closest('[data-story-club]');
    if (bubble) open(Number(bubble.dataset.storyClub));
  });

  let linkedStory = new URLSearchParams(location.search).get('story');
  let loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    try {
      const response = await fetch('/api/club-stories', { cache: 'no-store' });
      if (!response.ok) return;
      clubs = (await response.json()).clubs || [];
      paintRow();
      if (linkedStory && !viewer.open) {
        const [clubId, storyId] = linkedStory.split('-').map(Number);
        linkedStory = null;
        const index = clubs.findIndex(club => club.id === clubId && club.stories.some(story => story.id === storyId));
        if (index >= 0) open(index, storyId);
      }
    } catch { /* The Feed works without stories. */ }
    finally { loading = false; }
  }
  void load();
  window.siteStartup?.watch?.(load);
  setInterval(() => { if (!document.hidden) void load(); }, 30000);
  window.MiuFeedStories = Object.freeze({ reload: load });
})();
