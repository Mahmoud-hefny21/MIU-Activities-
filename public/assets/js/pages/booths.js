// Booths page logic (public/pages/booths.html)
(function () {
  const listEl = document.getElementById('boothsList');
  const detailEl = document.getElementById('boothDetail');
  const backBtn = document.getElementById('boothBack');
  const detailImg = document.getElementById('detailImg');
  const detailClub = document.getElementById('detailClub');
  const detailTitle = document.getElementById('detailTitle');
  const detailMeta = document.getElementById('detailMeta');
  const detailDesc = document.getElementById('detailDesc');
  const searchEl = document.getElementById('miuBoothSearch');
  const filterBtns = [...document.querySelectorAll('[data-booth-filter]')];

  const parseDay = (value) => {
    if (!value) return null;
    const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const escapeHtml = window.MiuUI.escapeHtml;

  let items = [];
  let activeFilter = 'all';

  const nice = (value) => { const d = /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? new Date(`${value}T00:00:00`) : null; return d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : (value || ''); };
  const time = (value) => (value ? (window.formatSiteTime?.(value) || value) : '');
  const opens = (booth) => { const date = booth.boothOpenDate || booth.date; return date ? `Opens ${nice(date)}${booth.boothOpenTime ? ` · ${time(booth.boothOpenTime)}` : ''}` : ''; };

  function boothStatus(booth) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = parseDay(booth.boothOpenDate || booth.date);
    const end = parseDay(booth.boothCloseDate) || start;
    if (start && today >= start && (!end || today <= end)) return { key: 'open', label: 'Open Now' };
    if (start && start > today) return { key: 'upcoming', label: 'Upcoming' };
    return { key: 'scheduled', label: 'Campus Booth' };
  }

  function filteredBooths() {
    if (activeFilter === 'open') return items.filter(b => boothStatus(b).key === 'open');
    if (activeFilter === 'upcoming') return items.filter(b => boothStatus(b).key === 'upcoming');
    return items;
  }

  function renderList() {
    const booths = filteredBooths();
    if (!booths.length) {
      listEl.innerHTML = `<p class="events-empty">${searchEl?.value.trim() || activeFilter !== 'all' ? 'No booths match your filter.' : 'No approved booths right now.'}</p>`;
      return;
    }
    listEl.innerHTML = booths.map((booth) => {
      const status = boothStatus(booth);
      const clubImg = (window.miuImage || String)(booth.clubImage || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119897/miu-activities/static/brand/miu-logo.webp', 160);
      const previewImg = booth.image && booth.image !== booth.clubImage
        ? (window.miuImage || String)(booth.image, 900)
        : 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119896/miu-activities/static/brand/miu-campus.webp';
      return `
      <button type="button" class="miu-ref-booth-card booth-timeline-item" data-club="${booth.clubId}" data-idx="${booth.index}" aria-haspopup="dialog">
        <span class="miu-ref-booth-top">
          <span class="miu-ref-booth-club">
            <img src="${escapeHtml(clubImg)}" alt="" loading="lazy" decoding="async" />
            <span>${escapeHtml(booth.clubName || 'MIU Club')}</span>
          </span>
          <span class="miu-ref-booth-status is-${status.key}">${escapeHtml(status.label)}</span>
        </span>
        <span class="miu-ref-booth-info">
          <strong class="miu-ref-booth-title">${escapeHtml(booth.title || booth.boothName || 'Booth')}</strong>
          ${opens(booth) ? `<span class="miu-ref-booth-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>${escapeHtml(opens(booth))}</span>` : ''}
          ${booth.boothLocation ? `<span class="miu-ref-booth-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>${escapeHtml(booth.boothLocation)}</span>` : ''}
        </span>
        <span class="miu-ref-booth-visual">
          <img src="${escapeHtml(previewImg)}" alt="" loading="lazy" decoding="async" />
          <span class="miu-ref-booth-visual-label">${escapeHtml(booth.clubName || booth.title || 'MIU Booth')}</span>
        </span>
        <span class="miu-ref-booth-cta">View booth details <span aria-hidden="true">→</span></span>
      </button>`;
    }).join('');
    listEl.querySelectorAll('.booth-timeline-item').forEach((tile) => {
      tile.addEventListener('click', () => openDetail(Number(tile.dataset.club), Number(tile.dataset.idx)));
    });
  }

  function openDetail(clubId, idx) {
    const booth = items.find(item => Number(item.clubId) === Number(clubId) && Number(item.index) === Number(idx));
    const club = booth ? { name: booth.clubName, image: booth.clubImage } : null;
    if (!booth) return;
    detailImg.src = club.image || '';
    detailClub.textContent = club.name || '';
    detailTitle.textContent = booth.title || booth.boothName || 'Booth';
    const icons = {
      Location: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
      Opens: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
      Time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      Closes: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M9 15l6 0"/>'
    };
    const facts = [['Location', booth.boothLocation], ['Opens', nice(booth.boothOpenDate || booth.date)], ['Time', time(booth.boothOpenTime)], ['Closes', nice(booth.boothCloseDate)]].filter(([, value]) => value);
    document.getElementById('detailFacts').innerHTML = facts.map(([label, value]) => `<div><span class="booth-sheet-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[label]}</svg></span><span><dt>${label}</dt><dd>${escapeHtml(value)}</dd></span></div>`).join('');
    const status = boothStatus(booth);
    const statusEl = document.getElementById('detailStatus');
    statusEl.textContent = status.label;
    statusEl.className = `booth-sheet-status is-${status.key}`;
    document.getElementById('detailClubLink').href = `/?club=${encodeURIComponent(booth.clubId)}`;
    detailDesc.textContent = booth.boothDescription || booth.description || '';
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
    activeFilter = btn.dataset.boothFilter || 'all';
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

  const pager = window.MiuPagination.create({ section: 'booths', list: listEl, search: searchEl,
    render(rows, meta) {
      items = rows.map(row => ({ ...row.item, clubId: row.club.id, clubName: row.club.name, clubImage: row.club.image, index: row.index }));
      renderList();
    },
    onError(error) { if (!items.length) listEl.textContent = error.message; }
  });
  void pager.load();
  window.siteStartup.watch(() => pager.load());
})();
