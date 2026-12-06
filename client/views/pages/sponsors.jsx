// The page at /pages/sponsors.html, served by Express (services/react-pages.js) from this file.
import { useCallback, useState } from 'react';
import { DetailSheet, HubCard, Meta, MIU_LOGO, Pagination, SearchBox, FilterPills, image, usePagedContent } from '../../components/public-content.jsx';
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
      <title>{"Sponsors - MIU Activities"}</title>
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
        <main className="app-container catalog-page miu-hub-page miu-sponsors-page" data-react-root></main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207gesture1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>.
const FILTERS = [['all', 'All'], ['with-logo', 'Featured Brands'], ['with-company', 'Organizations']];

function sponsorDescription(sponsor) {
  const description = sponsor.sponsorDescription || sponsor.description || '';
  const normalized = description.trim().replace(/\s+/g, ' ').toLowerCase();
  return /^i don'?t know anyth(?:ing|img) blabla$/.test(normalized) ? '' : description;
}

function SponsorCard({ sponsor, onOpen }) {
  const title = sponsor.title || sponsor.sponsorName || 'Sponsor';
  const desc = sponsorDescription(sponsor);
  const company = String(sponsor.sponsorCompany || '').trim();
  // Same card as MIU Hub and Events; the sponsor logo is shown whole.
  return (
    <HubCard className="sponsor-timeline-item" data-club={sponsor.clubId} data-idx={sponsor.index} onOpen={onOpen}
      cover={<img className="miu-hub-media university-brand-image" src={image(sponsor.sponsorLogo || sponsor.clubImage || MIU_LOGO, 900)} alt="" loading="lazy" decoding="async" />}
      pill="Sponsor" title={title}
      meta={<><Meta icon="company">{company || 'Company not listed'}</Meta><Meta icon="people">Supports {sponsor.clubName || 'MIU student activities'}</Meta></>}
      description={desc && desc.trim().toLowerCase() !== company.toLowerCase() ? desc : ''}
      publisher={{ image: image(sponsor.clubImage || MIU_LOGO, 160), name: sponsor.clubName || 'MIU Club', role: 'Club Sponsor' }} />
  );
}

export function App() {
  const pager = usePagedContent('sponsors', { search: true });
  const [activeFilter, setActiveFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const items = (pager.rows || []).map(row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image, index: row.index }));
  const sponsors = activeFilter === 'with-logo' ? items.filter(s => Boolean(s.sponsorLogo))
    : activeFilter === 'with-company' ? items.filter(s => Boolean((s.sponsorCompany || '').trim())) : items;

  let list;
  if (!pager.rows) list = pager.error ? pager.error.message : null;
  else if (!sponsors.length) list = <p className="events-empty">{pager.searching || activeFilter !== 'all' ? 'No sponsors match your filter.' : 'No approved sponsors right now.'}</p>;
  else list = sponsors.map(sponsor => <SponsorCard key={`${sponsor.clubId}-${sponsor.index}`} sponsor={sponsor} onOpen={() => setOpen(sponsor)} />);

  return (
    <section className="events-page">
      <div className="miu-ref-hero">
        <div className="miu-ref-hero-copy">
          <span className="admin-eyebrow">MIU Hub · Partners</span>
          {' '}
          <h1 className="miu-ref-hero-title is-burgundy">Sponsors</h1>
          {' '}
          <p className="miu-ref-hero-sub">
            Approved partners and sponsors supporting student activities at MIU.
          </p>
        </div>
      </div>
      {' '}
      <div className="miu-ref-toolbar">
        <FilterPills id="sponsorFilterPills" label="Filter sponsors" options={FILTERS} value={activeFilter} onChange={setActiveFilter} attr="data-sponsor-filter" />
        {' '}
        <SearchBox id="miuSponsorSearch" label="Search sponsors" placeholder="Search sponsors…" pager={pager} />
      </div>
      {' '}
      <header className="miu-ref-section-head">
        <h2>Our Sponsors</h2>
        {' '}
        <a className="miu-ref-section-meta" href="/clubs">
          Explore Clubs
          {' '}
          <span aria-hidden="true">→</span>
        </a>
      </header>
      {' '}
      <div id="sponsorsList" className="miu-hub-list" ref={pager.listRef} aria-busy={String(pager.busy)}>{list}</div>
      <Pagination pager={pager} label="sponsors pages" />
      {' '}
      <DetailSheet id="sponsorDetail" item={open} onClose={close} closeId="sponsorBack" closeLabel="Close sponsor details"
        logo={open?.sponsorLogo || open?.clubImage || ''} club={open?.clubName || ''} title={open?.title || open?.sponsorName || 'Sponsor'}
        status="Sponsor" facts={open ? [['Company', open.sponsorCompany, 'company'], ['Supported club', open.clubName, 'people']].filter(([, value]) => String(value || '').trim()) : []}
        aboutTitle="About this sponsor" about={open ? sponsorDescription(open) : ''} clubId={open?.clubId} />
    </section>
  );
}
