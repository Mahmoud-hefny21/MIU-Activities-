(() => {
  const escapeHtml = window.MiuUI.escapeHtml;

  function markup(share, author, { preview = false } = {}) {
    const meta = [share.date, share.location].filter(Boolean).join(' · ');
    const kind = share.kind || 'Post';
    const source = share.image && (window.miuImage?.(share.image, 900) || share.image);
    const label = `View ${escapeHtml(kind.toLowerCase())} <span aria-hidden="true">→</span>`;
    return `<article class="feed-story-share-card">
      ${source ? `<img src="${escapeHtml(source)}" alt="">` : ''}
      <div class="feed-story-share-copy"><span>${escapeHtml(kind)}</span><h3>${escapeHtml(share.title)}</h3>
        ${meta ? `<p>${escapeHtml(meta)}</p>` : ''}<small>${escapeHtml(author)}</small></div>
      </article>
      ${preview ? `<span class="feed-story-share-link">${label}</span>` : share.link ? `<a class="feed-story-share-link" href="${escapeHtml(share.link)}">${label}</a>` : ''}`;
  }

  function position(card, layout) {
    card.style.setProperty('--story-card-x', `${layout.x}%`);
    card.style.setProperty('--story-card-y', `${layout.y}%`);
    card.style.setProperty('--story-card-scale', layout.scale);
  }

  function backdrop(share) {
    const source = share.image && (window.miuImage?.(share.image, 480) || share.image);
    return source ? `<img src="${escapeHtml(source)}" alt="" draggable="false">` : '';
  }

  window.MiuStoryShareCard = { markup, position, backdrop };
})();
