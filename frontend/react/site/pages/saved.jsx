// Source of public/pages/saved.html. `npm run build:react` renders this file into it; edit here, not the .html.
import { useCallback, useEffect, useRef, useState } from 'react';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>{"Saved · MIU Activities"}</title>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="stylesheet" href="/assets/css/pages/saved.css?v=20261202undo1" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/saved-content.js?v=20261202toast2" defer></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container saved-page" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
    </>
  );
}

// React logic: renders into <main data-react-root>. window.MiuSaved comes from /assets/js/saved-content.js.

function formatMeta(item) {
  const date = new Date(item.date?.length === 10 ? item.date + 'T12:00:00Z' : item.date);
  const label = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Cairo' });
  return [item.organizer, label].filter(Boolean).join(' · ');
}

function SavedRow({ item, ids, onError }) {
  const [busy, setBusy] = useState(false);
  async function remove() {
    setBusy(true);
    try { for (const id of ids) await window.MiuSaved.set(id, false); }
    catch (error) { onError(error.message); setBusy(false); }
  }
  return (
    <li>
      <div className="saved-item-copy">
        <strong>{item.unavailable ? 'This item is no longer available.' : <a href={item.href}>{item.title}</a>}</strong>
        {item.organizer && <span>{formatMeta(item)}</span>}
      </div>
      <button
        type="button"
        className="secondary-btn saved-remove"
        disabled={busy}
        aria-label={item.unavailable ? undefined : 'Remove ' + item.title}
        onClick={remove}
      >Remove</button>
    </li>
  );
}

function SavedGroup({ id, title, rows, emptyText, emptyLink, emptyHref, onError }) {
  return (
    <section className="saved-group" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>
        {rows.map(({ key, item, ids }) => <SavedRow key={key} item={item} ids={ids} onError={onError} />)}
      </ul>
      <p className="saved-empty" hidden={rows.length > 0}>{emptyText} <a href={emptyHref}>{emptyLink}</a></p>
    </section>
  );
}

export function App() {
  const [feedback, setFeedback] = useState('Loading saved items…');
  const [groups, setGroups] = useState(null);
  const [canImport, setCanImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const revision = useRef(0);

  const render = useCallback(async () => {
    const ticket = ++revision.current;
    try {
      const items = await window.MiuSaved.items();
      if (ticket !== revision.current) return;
      const unique = new Map();
      for (const item of items) {
        const key = item.canonical || item.id;
        if (!unique.has(key)) unique.set(key, { key, item, ids: [] });
        unique.get(key).ids.push(item.id);
      }
      const all = [...unique.values()];
      setGroups({ feed: all.filter(row => row.item.kind === 'feed'), event: all.filter(row => row.item.kind === 'event') });
      setCanImport(window.MiuSaved.hasDeviceItems());
      setFeedback('');
    } catch (error) {
      if (ticket === revision.current) setFeedback(error.message);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('miu:saved-changed', render);
    void window.MiuSaved.load().catch(error => setFeedback(error.message));
    return () => window.removeEventListener('miu:saved-changed', render);
  }, [render]);

  async function importDevice() {
    setImporting(true);
    try { await window.MiuSaved.importDeviceItems(); }
    catch (error) { setFeedback(error.message); }
    finally { setImporting(false); }
  }

  return (
    <>
      <header className="saved-heading">
        <h1>Saved</h1>
        <p>Find the posts and events you bookmarked.</p>
      </header>
      <p id="savedFeedback" role="status" aria-live="polite">{feedback}</p>
      <button id="importDeviceBookmarks" className="secondary-btn" type="button" hidden={!canImport} disabled={importing} onClick={importDevice}>
        Copy device bookmarks to my account
      </button>
      <div className="saved-groups" hidden={!groups}>
        <SavedGroup id="saved-feed-title" title="Feed posts" rows={groups?.feed || []} emptyText="No saved posts yet." emptyLink="Browse Feed" emptyHref="/pages/feed.html" onError={setFeedback} />
        <SavedGroup id="saved-events-title" title="Events" rows={groups?.event || []} emptyText="No saved events yet." emptyLink="Browse Events" emptyHref="/pages/events.html" onError={setFeedback} />
      </div>
    </>
  );
}
