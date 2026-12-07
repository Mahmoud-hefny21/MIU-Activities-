// The page at /pages/feed-form.html, served by Express (services/react-pages.js) from this file.
import { useEffect, useRef, useState } from 'react';
import { ContentStudio, PickerInput } from '../../components/content-studio.jsx';
import { StorySharePanel } from '../../components/story-share-panel.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261207confirm1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <title>{"Feed Studio · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/content-form.css?v=20261202story1" />
      <link rel="stylesheet" href="/assets/css/story-share-card.css?v=20261202sharemenu" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207dt11" />
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1" defer></script>
      <script src="/assets/js/story-share-card.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/story-layout-editor.js?v=20261202sharemenu" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207origin1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>.
// A post holds up to 10 photos/videos, shown as a swipeable carousel on the Feed (like Instagram).
// The first item is saved as `image` (+ `videoPublicId`); the rest go in `images`.
// A story shows at the top of the Feed for 24 hours; its caption is optional.
const MAX_ITEMS = 10;
const isVideoFile = file => ['video/mp4', 'video/webm'].includes(file.type);
const release = item => { if (item.previewUrl) URL.revokeObjectURL(item.previewUrl); };
const mediaUrl = entry => (typeof entry === 'string' ? entry : entry?.url || '');

export function App() {
  const [format, setFormat] = useState('post');
  // { url, publicId } once uploaded, or { file, previewUrl } before upload.
  const [items, setItems] = useState([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => () => itemsRef.current.forEach(release), []);
  const story = format === 'story';

  function add(event, say) {
    const input = event.currentTarget;
    say('');
    const files = [...input.files];
    input.value = '';
    const next = [...itemsRef.current];
    for (const file of files) {
      if (next.length >= MAX_ITEMS) { say(`A post can have up to ${MAX_ITEMS} photos or videos.`); break; }
      const video = isVideoFile(file);
      if ((!video && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) || file.size > (video ? 50 : 10) * 1024 * 1024 || !file.size) {
        say('Choose PNG, JPG or WebP images up to 10 MB, or MP4 / WebM videos up to 50 MB.');
        continue;
      }
      next.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    setItems(next);
  }
  async function collect(form, say) {
    const value = id => form.elements[id].value;
    const payload = { format, title: value('titleInput').trim() || (story ? 'Story' : ''), date: value('dateInput'), time: value('timeInput'), description: value('descInput') };
    const list = itemsRef.current.map(item => ({ ...item }));
    const waiting = list.filter(item => item.file);
    if (waiting.length) {
      const input = form.elements.imageInput;
      input.disabled = true;
      try {
        for (const [step, item] of waiting.entries()) {
          const video = isVideoFile(item.file);
          say(`Uploading ${video ? 'video' : 'photo'} ${step + 1} of ${waiting.length}…`);
          const uploaded = video ? await window.uploadFeedVideo(item.file) : await window.uploadImageToCloudinary(item.file, 'feed');
          release(item);
          delete item.file; delete item.previewUrl;
          item.url = uploaded.url; item.publicId = video ? uploaded.publicId : '';
        }
        say('');
      } finally { input.disabled = list.length >= MAX_ITEMS; itemsRef.current = list; setItems(list); }
    }
    const [first, ...rest] = list;
    return { ...payload, image: first?.url || '', videoPublicId: first?.publicId || '', images: rest.map(item => ({ url: item.url, ...(item.publicId ? { publicId: item.publicId } : {}) })) };
  }
  function fill(form, item) {
    itemsRef.current.forEach(release);
    setFormat(item.format === 'story' ? 'story' : 'post');
    for (const [id, key] of [['titleInput', 'title'], ['dateInput', 'date'], ['timeInput', 'time'], ['descInput', 'description']]) form.elements[id].value = item[key] || '';
    const rest = Array.isArray(item.images) ? item.images : [];
    setItems([item.image, ...rest].map(mediaUrl).filter(Boolean).map((url, index) => ({ url, publicId: index ? (rest[index - 1]?.publicId || '') : (item.videoPublicId || '') })));
  }
  function reset() { itemsRef.current.forEach(release); setItems([]); setFormat('post'); }

  return (
    <ContentStudio type="feed" pageTitle="Feed Studio" label="FEED MODULE" formTitle="New feed post" listTitle="Your feed"
      collect={collect} fill={fill} reset={reset} after={ready => <>{' '}<StorySharePanel mode="club" enabled={ready} /></>}>
      {say => <>
        <fieldset className="feed-format-choice">
          <legend>Share as</legend>
          {' '}
          <label>
            <input type="radio" name="feedFormat" value="post" checked={!story} onChange={() => setFormat('post')} />
            {' '}
            <span>
              <strong>Post</strong>
              {' '}
              <small>Stays on the Feed</small>
            </span>
          </label>
          {' '}
          <label>
            <input type="radio" name="feedFormat" value="story" checked={story} onChange={() => setFormat('story')} />
            {' '}
            <span>
              <strong>Story</strong>
              {' '}
              <small>Shows at the top of the Feed for 24 hours</small>
            </span>
          </label>
        </fieldset>
        {' '}
        <label htmlFor="titleInput" id="titleLabel">{story ? 'Caption (optional)' : 'Title'}</label>
        {' '}
        <input id="titleInput" required={!story} />
        {' '}
        <label htmlFor="dateInput">Post date</label>
        {' '}
        <PickerInput id="dateInput" label="Post date" aria-describedby="dateHint" />
        {' '}
        <small id="dateHint" className="meta">
          Optional. The saved format is YYYY-MM-DD, for example 2026-10-20.
        </small>
        {' '}
        <label htmlFor="timeInput">Time</label>
        {' '}
        <PickerInput id="timeInput" type="time" label="Time" />
        {' '}
        <label>Description</label>
        {' '}
        <textarea id="descInput" />
        {' '}
        <label htmlFor="imageInput">Photos or videos (required for review)</label>
        {' '}
        <input id="imageInput" type="file" multiple accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" aria-describedby="feedMediaHint" disabled={items.length >= MAX_ITEMS} onChange={event => add(event, say)} />
        {' '}
        <small id="feedMediaHint" className="meta">
          Add up to 10 photos or videos (images up to 10 MB, MP4 / WebM videos up to 50 MB). The first one is the cover; people swipe to see the rest. Drafts can be saved without media.
        </small>
        {' '}
        <div id="feedMediaPreview">
          {items.map((item, index) => {
            const video = item.file ? isVideoFile(item.file) : window.FeedMedia.isVideo(item.url);
            const src = item.previewUrl || item.url;
            return (
              <div className="feed-form-tile" key={src}>
                {video ? <video className="feed-form-media" src={src} muted playsInline preload="metadata" /> : <img className="feed-form-media" src={src} alt={`Post media ${index + 1}`} />}
                <button type="button" className="feed-form-remove" aria-label={`Remove item ${index + 1}`} onClick={() => { release(item); setItems(list => list.filter(entry => entry !== item)); }}>×</button>
                {index === 0 && <span className="feed-form-first">Cover</span>}
              </div>
            );
          })}
        </div>
      </>}
    </ContentStudio>
  );
}
