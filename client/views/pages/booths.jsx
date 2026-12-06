// The page at /pages/booths.html, served by Express (services/react-pages.js) from this file.
import { useCallback, useState } from 'react';
import { DetailSheet, HubCard, Meta, MIU_LOGO, Pagination, SearchBox, FilterPills, image, siteTime, usePagedContent } from '../../components/public-content.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <script src="/assets/js/public-live-data.js?v=20261206unwatch1"></script>
      <title>{"Booths - MIU Activities"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/pages/events.css?v=20261202pill1" />
      <link rel="stylesheet" href="/assets/css/pages/public-listings.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/event-modal.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/content-pagination.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/booths.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
      <link rel="stylesheet" href="/assets/css/pages/miu-hub.css?v=20261202fixedcard2" />
      <link rel="stylesheet" href="/assets/css/pages/portal-details.css?v=20261202undo1" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div className="page-shell">
        <div id="site-header"></div>
        {' '}
        <main className="app-container catalog-page miu-hub-page miu-booths-page" data-react-root></main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207gesture1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>.
const FILTERS = [['all', 'All Booths'], ['open', 'Open Now'], ['upcoming', 'Upcoming']];

const parseDay = value => {
  if (!value) return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};
const nice = value => { const d = /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? new Date(`${value}T00:00:00`) : null; return d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : (value || ''); };
const opens = booth => { const date = booth.boothOpenDate || booth.date; return date ? `Opens ${nice(date)}${booth.boothOpenTime ? ` · ${siteTime(booth.boothOpenTime)}` : ''}` : ''; };

function boothStatus(booth) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseDay(booth.boothOpenDate || booth.date);
  const end = parseDay(booth.boothCloseDate) || start;
  if (start && today >= start && (!end || today <= end)) return { key: 'open', label: 'Open Now' };
  if (start && start > today) return { key: 'upcoming', label: 'Upcoming' };
  return { key: 'scheduled', label: 'Campus Booth' };
}

function BoothCard({ booth, onOpen }) {
  const status = boothStatus(booth);
  const hasPhoto = booth.image && booth.image !== booth.clubImage;
  // Same card as MIU Hub and Events. Booth images are usually club logos, so the cover shows
  // them whole on white, like logo covers there.
  return (
    <HubCard className="booth-timeline-item" data-club={booth.clubId} data-idx={booth.index} onOpen={onOpen}
      cover={<img className={'miu-hub-media' + (hasPhoto ? '' : ' university-brand-image')} src={image(hasPhoto ? booth.image : (booth.clubImage || MIU_LOGO), 900)} alt="" loading="lazy" decoding="async" />}
      pill="Booth" badge={status.key === 'scheduled' ? '' : status.label} title={booth.title || booth.boothName || 'Booth'}
      meta={<><Meta icon="calendar">{opens(booth) || 'Date to be announced'}</Meta><Meta icon="place">{booth.boothLocation || 'MIU Campus'}</Meta></>}
      description={booth.boothDescription || booth.description || ''}
      publisher={{ image: image(booth.clubImage || MIU_LOGO, 160), name: booth.clubName || 'MIU Club', role: 'Club Booth' }} />
  );
}

export function App() {
  const pager = usePagedContent('booths', { search: true });
  const [activeFilter, setActiveFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const items = (pager.rows || []).map(row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image, index: row.index }));
  const booths = activeFilter === 'all' ? items : items.filter(b => boothStatus(b).key === activeFilter);
  const status = open ? boothStatus(open) : null;

  let list;
  if (!pager.rows) list = pager.error ? pager.error.message : null;
  else if (!booths.length) list = <p className="events-empty">{pager.searching || activeFilter !== 'all' ? 'No booths match your filter.' : 'No approved booths right now.'}</p>;
  else list = booths.map(booth => <BoothCard key={`${booth.clubId}-${booth.index}`} booth={booth} onOpen={() => setOpen(booth)} />);

  return (
    <section className="events-page">
      <div className="miu-ref-hero">
        <div className="miu-ref-hero-copy">
          <span className="admin-eyebrow">MIU Hub · Campus booths</span>
          {' '}
          <h1 className="miu-ref-hero-title is-burgundy">Booths</h1>
          {' '}
          <p className="miu-ref-hero-sub">
            Reserved campus booths sorted by date. Pick a booth to see its full schedule and details.
          </p>
        </div>
      </div>
      {' '}
      <div className="miu-ref-toolbar">
        <FilterPills id="boothFilterPills" label="Filter booths" options={FILTERS} value={activeFilter} onChange={setActiveFilter} attr="data-booth-filter" />
        {' '}
        <SearchBox id="miuBoothSearch" label="Search booths" placeholder="Search booths…" pager={pager} />
      </div>
      {' '}
      <header className="miu-ref-section-head">
        <h2>Available Booths</h2>
        {' '}
        <a className="miu-ref-section-meta" href="/#calendar">
          Calendar
          {' '}
          <span aria-hidden="true">→</span>
        </a>
      </header>
      {' '}
      <div id="boothsList" className="miu-hub-list" ref={pager.listRef} aria-busy={String(pager.busy)}>{list}</div>
      <Pagination pager={pager} label="booths pages" />
      {' '}
      <DetailSheet id="boothDetail" item={open} onClose={close} closeId="boothBack" closeLabel="Close booth details"
        logo={open?.clubImage || ''} club={open?.clubName || ''} title={open?.title || open?.boothName || 'Booth'}
        status={status?.label || ''} statusId="detailStatus" withMeta statusClass={'booth-sheet-status' + (status ? ` is-${status.key}` : '')}
        facts={open ? [['Location', open.boothLocation, 'place'], ['Opens', nice(open.boothOpenDate || open.date), 'calendar'], ['Time', siteTime(open.boothOpenTime), 'time'], ['Closes', nice(open.boothCloseDate), 'closes']].filter(([, value]) => value) : []}
        aboutTitle="About this booth" about={open ? open.boothDescription || open.description || '' : ''} clubId={open?.clubId} />
    </section>
  );
}
