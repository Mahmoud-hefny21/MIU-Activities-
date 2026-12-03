// "Share to story" panel, used in Feed Studio (clubs) and on the MIU Events dashboard.
// Clubs share already-published posts/events/booths/sponsors (no new approval).
// MIU Events can also upload photos/videos as an MIU Hub story, or share an MIU Hub post.
// <div data-story-share="club|miu"> marks where the panel goes.
(() => {
  const host = document.querySelector('[data-story-share]');
  if (!host) return;
  const mode = host.dataset.storyShare === 'miu' ? 'miu' : 'club';
  const base = mode === 'miu' ? '/api/miu-events/stories' : '/api/club/stories';
  const escapeHtml = window.MiuUI.escapeHtml;
  const image = (src, width) => (window.miuImage || String)(src, width);
  let data = { shareable: [], stories: [], canPost: mode === 'club' };

  async function request(url, options = {}) {
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, ...options });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'Stories are temporarily unavailable.');
    return body;
  }
  const ago = value => { const h = Math.floor((Date.now() - Date.parse(value)) / 3600000); return h < 1 ? 'Less than an hour ago' : `${h} h ago`; };
  const status = message => { const box = host.querySelector('[data-story-status]'); if (box) box.textContent = message; };

  function render() {
    const live = data.stories.length
      ? data.stories.map(story => `<li class="story-share-live"><span>${escapeHtml(story.share ? `${story.share.kind}: ${story.share.title}` : `${story.mediaCount} photo${story.mediaCount === 1 ? '' : 's'} / video${story.mediaCount === 1 ? '' : 's'}`)}</span>
          <small>${escapeHtml(ago(story.publishedAt))} · disappears after 24 h</small>
          ${mode === 'miu' || story.removable ? `<button type="button" class="secondary-btn" data-story-remove="${escapeHtml(story.id)}">Remove</button>` : ''}</li>`).join('')
      : '<li class="story-share-empty">Nothing on your story right now.</li>';
    const upload = mode === 'miu' && data.canPost ? `
      <section class="story-share-section">
        <h3>New MIU story</h3>
        <div class="story-share-upload">
          <label>Photos or videos <small>Up to 10 files</small>
            <input id="storyMediaInput" type="file" multiple accept="image/png,image/jpeg,image/webp,video/mp4,video/webm">
          </label>
          <label>Caption <small>Optional</small>
            <input id="storyCaptionInput" maxlength="140" placeholder="Write a caption">
          </label>
        </div>
        <button type="button" class="primary-btn" data-story-upload>Post to story</button>
      </section>` : '';
    const items = data.shareable.length ? data.shareable.map((item, index) => `
      <li class="story-share-item">
        ${item.image ? `<img src="${escapeHtml(image(item.image, 160))}" alt="" loading="lazy">` : '<i class="story-share-thumb" aria-hidden="true"></i>'}
        <span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.kind)}${item.date ? ' · ' + escapeHtml(item.date) : ''}</small></span>
        ${data.canPost ? `<button type="button" class="secondary-btn" data-story-share-item="${index}">Share to story</button>` : ''}
      </li>`).join('') : '<li class="story-share-empty">Nothing published yet.</li>';
    host.innerHTML = `
      <header class="story-share-heading"><h2>Stories</h2><p>Stories are visible on the Feed for 24 hours.</p></header>
      <section class="story-share-section"><h3>On your story now</h3><ul class="story-share-list">${live}</ul></section>
      ${upload}
      <section class="story-share-section"><h3>${mode === 'miu' ? 'Share an MIU Hub post' : 'Share published content'}</h3>
        <ul class="story-share-list" data-collapse-after="5">${items}</ul></section>
      <p data-story-status role="status"></p>`;
  }

  async function load() {
    try { data = { canPost: mode === 'club', ...await request(base) }; host.hidden = false; render(); }
    catch { host.hidden = true; }
  }

  host.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    try {
      if (button.dataset.storyShareItem !== undefined) {
        const item = data.shareable[Number(button.dataset.storyShareItem)];
        const payload = mode === 'miu' ? { shareId: item?.id } : { collection: item?.collection, index: item?.index };
        window.MiuStoryLayoutEditor.open(item, data.author || '', async layout => {
          await request(mode === 'miu' ? base : `${base}/share`, { method: 'POST',
            body: JSON.stringify({ ...payload, layout }) });
          await load();
          status('Shared to your story.');
        });
      } else if (button.dataset.storyRemove !== undefined) {
        if (!button.dataset.confirming) { button.dataset.confirming = '1'; button.textContent = 'Press again to remove'; return; }
        button.disabled = true;
        await request(`${base}/${button.dataset.storyRemove}`, { method: 'DELETE' });
        await load(); status('Story removed.');
      } else if (button.dataset.storyUpload !== undefined) {
        const files = [...host.querySelector('#storyMediaInput').files].slice(0, 10);
        if (!files.length) { status('Choose at least one photo or video.'); return; }
        button.disabled = true;
        const media = [];
        for (const [step, file] of files.entries()) {
          status(`Uploading ${step + 1} of ${files.length}…`);
          const video = ['video/mp4', 'video/webm'].includes(file.type);
          const uploaded = video ? await window.uploadFeedVideo(file) : await window.uploadImageToCloudinary(file, 'feed');
          media.push(video ? { url: uploaded.url, publicId: uploaded.publicId } : { url: uploaded.url });
        }
        await request(base, { method: 'POST', body: JSON.stringify({ media, caption: host.querySelector('#storyCaptionInput').value }) });
        await load(); status('Posted to the MIU story.');
      }
    } catch (error) { status(error.message); button.disabled = false; }
  });
  void load();
})();
