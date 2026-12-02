(() => {
  // A post holds up to 10 photos/videos, shown as a swipeable carousel on the Feed (like Instagram).
  // The first item is saved as `image` (+ `videoPublicId`); the rest go in `images`.
  const MAX_ITEMS = 10;
  const input = document.getElementById('imageInput');
  const preview = document.getElementById('feedMediaPreview');
  const feedback = document.getElementById('formFeedback');
  let items = []; // { url, publicId } once uploaded, or { file, previewUrl } before upload

  // Post or Story: a story shows at the top of the Feed for 24 hours; its caption is optional.
  const formatInputs = [...document.querySelectorAll('input[name="feedFormat"]')];
  const titleInput = document.getElementById('titleInput');
  const format = () => formatInputs.find(input => input.checked)?.value === 'story' ? 'story' : 'post';
  function syncFormat() {
    const story = format() === 'story';
    titleInput.required = !story;
    document.getElementById('titleLabel').textContent = story ? 'Caption (optional)' : 'Title';
  }
  formatInputs.forEach(input => input.addEventListener('change', syncFormat));
  syncFormat();
  const isVideoFile = file => ['video/mp4', 'video/webm'].includes(file.type);
  const release = item => { if (item.previewUrl) URL.revokeObjectURL(item.previewUrl); };

  function render() {
    preview.replaceChildren(...items.map((item, index) => {
      const tile = document.createElement('div');
      tile.className = 'feed-form-tile';
      const video = item.file ? isVideoFile(item.file) : window.FeedMedia.isVideo(item.url);
      const media = document.createElement(video ? 'video' : 'img');
      media.className = 'feed-form-media';
      media.src = item.previewUrl || item.url;
      if (video) { media.muted = true; media.playsInline = true; media.preload = 'metadata'; } else media.alt = `Post media ${index + 1}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'feed-form-remove';
      remove.setAttribute('aria-label', `Remove item ${index + 1}`);
      remove.textContent = '×';
      remove.addEventListener('click', () => { release(item); items.splice(index, 1); render(); });
      tile.append(media, remove);
      if (index === 0) { const badge = document.createElement('span'); badge.className = 'feed-form-first'; badge.textContent = 'Cover'; tile.append(badge); }
      return tile;
    }));
    input.disabled = items.length >= MAX_ITEMS;
  }

  input.multiple = true;
  input.addEventListener('change', () => {
    feedback.textContent = '';
    const files = [...input.files];
    input.value = '';
    for (const file of files) {
      if (items.length >= MAX_ITEMS) { feedback.textContent = `A post can have up to ${MAX_ITEMS} photos or videos.`; break; }
      const video = isVideoFile(file);
      if ((!video && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) || file.size > (video ? 50 : 10) * 1024 * 1024 || !file.size) {
        feedback.textContent = 'Choose PNG, JPG or WebP images up to 10 MB, or MP4 / WebM videos up to 50 MB.';
        continue;
      }
      items.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    render();
  });

  ContentStudio.init({
    type: 'feed', pageTitle: 'Feed Studio', formTitle: 'New feed post',
    collect: async () => {
      const payload = {
        format: format(),
        title: titleInput.value.trim() || (format() === 'story' ? 'Story' : ''),
        date: document.getElementById('dateInput').value,
        time: document.getElementById('timeInput').value,
        description: document.getElementById('descInput').value
      };
      const waiting = items.filter(item => item.file);
      if (waiting.length) {
        input.disabled = true;
        try {
          for (const [step, item] of waiting.entries()) {
            const video = isVideoFile(item.file);
            feedback.textContent = `Uploading ${video ? 'video' : 'photo'} ${step + 1} of ${waiting.length}…`;
            const uploaded = video ? await window.uploadFeedVideo(item.file) : await window.uploadImageToCloudinary(item.file, 'feed');
            release(item);
            delete item.file; delete item.previewUrl;
            item.url = uploaded.url; item.publicId = video ? uploaded.publicId : '';
          }
          feedback.textContent = '';
        } finally { render(); }
      }
      const [first, ...rest] = items;
      return { ...payload, image: first?.url || '', videoPublicId: first?.publicId || '',
        images: rest.map(item => ({ url: item.url, ...(item.publicId ? { publicId: item.publicId } : {}) })) };
    },
    fill: item => {
      items.forEach(release);
      formatInputs.forEach(input => { input.checked = input.value === (item.format === 'story' ? 'story' : 'post'); });
      syncFormat();
      for (const [id, key] of [['titleInput', 'title'], ['dateInput', 'date'], ['timeInput', 'time'], ['descInput', 'description']]) document.getElementById(id).value = item[key] || '';
      items = [item.image, ...(Array.isArray(item.images) ? item.images : [])].filter(Boolean).map(url => ({ url, publicId: '' }));
      render();
    },
    resetExtras: () => { items.forEach(release); items = []; input.value = ''; render(); formatInputs.forEach(input => { input.checked = input.value === 'post'; }); syncFormat(); }
  });
  window.addEventListener('pagehide', () => items.forEach(release));
})();
