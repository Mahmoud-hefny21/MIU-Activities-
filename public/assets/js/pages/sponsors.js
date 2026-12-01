// Sponsors page logic (public/pages/sponsors.html)
(function () {
  const listEl = document.getElementById('sponsorsList');
  const detailEl = document.getElementById('sponsorDetail');
  const backBtn = document.getElementById('sponsorBack');
  const detailImg = document.getElementById('detailImg');
  const detailClub = document.getElementById('detailClub');
  const detailTitle = document.getElementById('detailTitle');
  const detailDesc = document.getElementById('detailDesc');
  const searchEl = document.getElementById('miuSponsorSearch');
  const filterBtns = [...document.querySelectorAll('[data-sponsor-filter]')];

  const escapeHtml = window.MiuUI.escapeHtml;

  let items = [];
  let activeFilter = 'all';

  function sponsorDescription(sponsor) {
    const description = sponsor.sponsorDescription || sponsor.description || '';
    const normalized = description.trim().replace(/\s+/g, ' ').toLowerCase();
    return /^i don'?t know anyth(?:ing|img) blabla$/.test(normalized) ? '' : description;
  }

  function filteredSponsors() {
    if (activeFilter === 'with-logo') return items.filter(s => Boolean(s.sponsorLogo));
    if (activeFilter === 'with-company') return items.filter(s => Boolean((s.sponsorCompany || '').trim()));
    return items;
  }

  function renderList() {
    const sponsors = filteredSponsors();
    if (!sponsors.length) {
      listEl.innerHTML = `<p class="events-empty">${searchEl?.value.trim() || activeFilter !== 'all' ? 'No sponsors match your filter.' : 'No approved sponsors right now.'}</p>`;
      return;
    }
    listEl.innerHTML = sponsors.map((sponsor) => {
      const logo = sponsor.sponsorLogo || sponsor.clubImage || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp';
      const title = sponsor.title || sponsor.sponsorName || 'Sponsor';
      const desc = sponsorDescription(sponsor) || sponsor.sponsorCompany || `Supporting ${sponsor.clubName || 'MIU student activities'}.`;
      const company = String(sponsor.sponsorCompany || '').trim();
      const clubImg = (window.miuImage || String)(sponsor.clubImage || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp', 160);
      const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">${path}</svg>`;
      // Same card as the Booths page so the whole site reads as one design.
      return `
      <button type="button" class="miu-ref-booth-card sponsor-timeline-item" data-club="${sponsor.clubId}" data-idx="${sponsor.index}" aria-haspopup="dialog">
        <span class="miu-ref-booth-top">
          <span class="miu-ref-booth-club">
            <img src="${escapeHtml(clubImg)}" alt="" loading="lazy" decoding="async" />
            <span>${escapeHtml(sponsor.clubName || 'MIU Club')}</span>
          </span>
          <span class="miu-ref-booth-status is-scheduled">Sponsor</span>
        </span>
        <span class="miu-ref-booth-info">
          <strong class="miu-ref-booth-title">${escapeHtml(title)}</strong>
          ${company ? `<span class="miu-ref-booth-row">${icon('<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18"/>')}${escapeHtml(company)}</span>` : ''}
          ${desc && desc.trim().toLowerCase() !== company.toLowerCase() ? `<span class="miu-ref-booth-row">${icon('<path d="M4 6h16M4 12h16M4 18h10"/>')}${escapeHtml(desc)}</span>` : ''}
        </span>
        <span class="miu-ref-booth-visual is-logo">
          <img src="${escapeHtml((window.miuImage || String)(logo, 900))}" alt="" loading="lazy" decoding="async" />
          <span class="miu-ref-booth-visual-label">${escapeHtml(title)}</span>
        </span>
        <span class="miu-ref-booth-cta">View sponsor details <span aria-hidden="true">→</span></span>
      </button>`;
    }).join('');
    listEl.querySelectorAll('.sponsor-timeline-item').forEach((tile) => {
      tile.addEventListener('click', () => openDetail(Number(tile.dataset.club), Number(tile.dataset.idx)));
    });
  }

  function openDetail(clubId, idx) {
    const sponsor = items.find(item => Number(item.clubId) === Number(clubId) && Number(item.index) === Number(idx));
    const club = sponsor ? { name: sponsor.clubName, image: sponsor.clubImage } : null;
    if (!sponsor) return;
    detailImg.src = sponsor.sponsorLogo || club.image || '';
    detailClub.textContent = club.name || '';
    detailTitle.textContent = sponsor.title || sponsor.sponsorName || 'Sponsor';
    const icons = {
      Company: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18"/>',
      'Supported club': '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>'
    };
    const facts = [['Company', sponsor.sponsorCompany], ['Supported club', club.name]].filter(([, value]) => String(value || '').trim());
    document.getElementById('detailFacts').innerHTML = facts.map(([label, value]) => `<div><span class="booth-sheet-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[label]}</svg></span><span><dt>${label}</dt><dd>${escapeHtml(value)}</dd></span></div>`).join('');
    document.getElementById('detailClubLink').href = `/?club=${encodeURIComponent(sponsor.clubId)}`;
    detailDesc.textContent = sponsorDescription(sponsor);
    document.getElementById('detailAbout').hidden = !detailDesc.textContent;
    detailEl.classList.remove('hidden');
    detailEl.querySelector('.event-modal-panel').scrollTop = 0;
    document.body.classList.add('modal-open');
  }

  function showList() {
    detailEl.classList.add('hidden');
    document.body.classList.remove('modal-open');
  }

  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    activeFilter = btn.dataset.sponsorFilter || 'all';
    filterBtns.forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderList();
  }));

  if (backBtn) backBtn.addEventListener('click', showList);
  if (detailEl) {
    detailEl.addEventListener('click', (event) => { if (event.target === detailEl) showList(); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !detailEl.classList.contains('hidden')) showList();
    });
  }

  const pager = window.MiuPagination.create({ section: 'sponsors', list: listEl, search: searchEl,
    render(rows, meta) {
      items = rows.map(row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image, index: row.index }));
      renderList();
    },
    onError(error) { if (!items.length) listEl.textContent = error.message; }
  });
  void pager.load();
  window.siteStartup.watch(() => pager.load());
})();
