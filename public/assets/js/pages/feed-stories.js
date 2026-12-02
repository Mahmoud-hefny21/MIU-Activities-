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
  const frames = club => club.stories.flatMap(story => story.media.map((src, index) => ({ club, story, src, key: frameKey(club, story, index) })));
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
    <div class="feed-story-stage">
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
    </div>`;
  document.body.append(viewer);
  const bars = viewer.querySelector('.feed-story-bars');
  const mediaBox = viewer.querySelector('.feed-story-media');
  const pauseButton = viewer.querySelector('.feed-story-pause');
  let clubIndex = 0, frameIndex = 0, timer = 0, startedAt = 0, elapsed = 0, paused = false, raf = 0;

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
    if (isVideo(frame.src)) {
      mediaBox.innerHTML = `<video src="${escapeHtml(frame.src)}" playsinline autoplay preload="auto"></video>`;
      const video = mediaBox.querySelector('video');
      video.muted = false;
      video.addEventListener('ended', next);
      video.play().catch(() => { video.muted = true; void video.play().catch(() => {}); });
    } else {
      mediaBox.innerHTML = `<img src="${escapeHtml(image(frame.src, 1080))}" alt="${escapeHtml(caption || club.name + ' story')}">`;
    }
    elapsed = 0; startedAt = performance.now(); paused = false; pauseButton.textContent = '❚❚'; pauseButton.setAttribute('aria-label', 'Pause story');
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

  async function load() {
    try {
      const response = await fetch('/api/club-stories', { cache: 'no-store' });
      if (!response.ok) return;
      clubs = (await response.json()).clubs || [];
      // Clubs with something new come first.
      clubs.sort((a, b) => Number(clubSeen(a)) - Number(clubSeen(b)));
      paintRow();
    } catch { /* The Feed works without stories. */ }
  }
  void load();
  window.siteStartup?.watch?.(load);
  window.MiuFeedStories = Object.freeze({ reload: load });
})();
