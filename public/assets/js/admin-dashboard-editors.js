(() => {
  const root = () => document.getElementById('toolContent');
  const field = (escape, name, label, value = '', type = 'text', required = true, extra = '') => `<label>${label}<input name="${name}" type="${type}" value="${escape(value)}" ${required ? 'required' : ''} ${extra}></label>`;
  window.renderAdminClubEditor = async ({ data, request, read, escape, list, record, saveForm }) => {
    const selected = new URLSearchParams(location.search).get('club');
    if (!selected) {
      const rank = club => ({ open: 0, 'opening-soon': 1, full: 2, closed: 3 }[club.status] ?? 3);
      const pinned = club => club.status === 'open' && club.pinned === true;
      const sameGroup = (a, b) => b && rank(a) === rank(b) && pinned(a) === pinned(b);
      let ordered = [...data].sort((a, b) => rank(a) - rank(b) || Number(pinned(b)) - Number(pinned(a)) || (a.sortOrder ?? a.id) - (b.sortOrder ?? b.id));
      let busy = false;
      const render = () => {
        root().innerHTML = '<a class="v2-action" href="/admin/clubs?club=new">Add club</a><p class="v2-panel-note">Use the arrows to reorder. Changes save automatically.</p><div id="clubManagementList">' + list(ordered.map((club, index) => record(club.name,
          `${club.category || 'Club'} · ${club.status || 'closed'}${pinned(club) ? ' · Pinned' : ''}`,
          [-1, 1].map(direction => `<button type="button" class="v2-club-order-button" data-move-club="${escape(club.id)}" data-direction="${direction}" aria-label="Move ${escape(club.name)} ${direction < 0 ? 'up' : 'down'}" title="Move ${direction < 0 ? 'up' : 'down'}" ${busy || !sameGroup(club, ordered[index + direction]) ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction < 0 ? 'M12 20V4m-7 7 7-7 7 7' : 'M12 4v16m-7-7 7 7 7-7'}"/></svg></button>`).join('') +
          `<a href="/admin/clubs?club=${encodeURIComponent(club.id)}">Edit club</a><button type="button" data-archive-club="${escape(club.id)}" ${busy ? 'disabled' : ''}>Archive</button>`))) + '</div>';
      };
      render();
      root().onclick = async event => {
        const button = event.target.closest('[data-move-club], [data-archive-club]');
        if (!button || busy || button.disabled) return;
        const feedback = document.getElementById('toolFeedback');
        if (button.hasAttribute('data-move-club')) {
          const index = ordered.findIndex(club => String(club.id) === button.dataset.moveClub);
          const target = index + Number(button.dataset.direction);
          if (index < 0 || !sameGroup(ordered[index], ordered[target])) return;
          const next = [...ordered];
          [next[index], next[target]] = [next[target], next[index]];
          busy = true; root().dataset.v2Saving = 'true'; render(); feedback.textContent = 'Saving home page order…';
          try {
            const saved = await request('/api/admin/clubs/order', { method: 'PUT', body: JSON.stringify({ ids: next.map(club => club.id) }) });
            const savedById = new Map((Array.isArray(saved) ? saved : []).map(club => [String(club.id), club]));
            ordered = next.map((club, position) => ({ ...club, ...savedById.get(String(club.id)), sortOrder: position + 1 }));
            feedback.classList.remove('is-error');
            feedback.textContent = 'Home page order saved.';
          } catch (error) { feedback.textContent = error.message; feedback.classList.add('is-error'); }
          finally {
            busy = false; delete root().dataset.v2Saving; render();
            [...root().querySelectorAll('[data-move-club]')].find(candidate => candidate.dataset.moveClub === button.dataset.moveClub && candidate.dataset.direction === button.dataset.direction && !candidate.disabled)?.focus();
          }
          return;
        }
        if (!await window.miuConfirmAction('Archive this club? It will leave the active website and can be restored from Archived clubs.')) return;
        busy = true; render();
        const clubId = button.dataset.archiveClub;
        const archivedClub = ordered.find(club => String(club.id) === clubId);
        const archivedIndex = ordered.findIndex(club => String(club.id) === clubId);
        try {
          await request(`/api/admin/clubs/${encodeURIComponent(clubId)}/archive`, { method: 'POST', headers: { 'X-Miu-Silent': '1' }, body: '{}' });
          ordered = ordered.filter(club => String(club.id) !== clubId);
          feedback.textContent = 'Club archived.';
          window.showSavedToast?.({
            title: 'Club archived',
            undoLabel: 'Undo',
            undoneTitle: 'Club restored',
            onUndo: async () => {
              await request(`/api/admin/clubs/${encodeURIComponent(clubId)}/restore`, { method: 'POST', headers: { 'X-Miu-Silent': '1' }, body: '{}' });
              if (archivedClub && !ordered.some(club => String(club.id) === clubId)) {
                ordered.splice(Math.max(0, archivedIndex), 0, archivedClub);
                render();
              }
              feedback.textContent = 'Club restored.';
            }
          });
        } catch (error) { feedback.textContent = error.message; window.showSavedToast?.({ title: error.message || 'Could not archive club', variant: 'error' }); }
        finally { busy = false; render(); }
      };
      return;
    }
    let current = data.find(club => String(club.id) === selected);
    if (selected !== 'new' && !current) throw new Error('Club not found. Return to the club list and choose an active club.');
    const archivedClubs = selected === 'new' ? await read('/api/admin/clubs/archived').catch(() => []) : [];
    if (current) current = { ...current, ...await read(`/api/admin/dashboard-clubs/${encodeURIComponent(current.id)}`) };
    const club = current || {};
    const categories = [...new Set(data.map(item => String(item.category || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const statusLabels = { open: 'Open for recruitment', 'opening-soon': 'Opening soon', full: 'Full', closed: 'Closed' };
    const socialText = (Array.isArray(club.socialLinks) ? club.socialLinks : []).join('\n');
    root().innerHTML = `<form id="clubEditorForm" class="v2-form v2-club-editor" autocomplete="off">
      <section class="v2-club-section">
        <header class="v2-club-section-head">
          <h3>Club profile</h3>
          <p>Shown on the clubs directory card and the club’s public page.</p>
        </header>
        <div class="v2-club-section-grid">
          ${field(escape, 'name', 'Club name', club.name, 'text', true, 'maxlength="80" placeholder="e.g., MIU-MUNAL"')}
          <label>Category<input name="category" type="text" value="${escape(club.category)}" required maxlength="80" list="clubCategorySuggestions" placeholder="e.g., Technology, Cultural, Media"><datalist id="clubCategorySuggestions">${categories.map(cat => `<option value="${escape(cat)}"></option>`).join('')}</datalist></label>
          <label class="v2-wide">Tagline<input name="tagline" type="text" value="${escape(club.tagline)}" required maxlength="140" placeholder="One short sentence shown under the club name"></label>
          <label class="v2-wide">About the club<textarea name="description" required maxlength="1200" rows="4" placeholder="What the club does, activities, and mission">${escape(club.description)}</textarea></label>
          <div class="v2-wide v2-club-logo-picker">
            <div class="v2-club-logo-thumb" id="clubLogoPreviewBox">${club.image ? `<img class="v2-club-preview" src="${escape(club.image)}" alt="Current club logo">` : '<span>No logo</span>'}</div>
            <label class="v2-club-logo-input">Club logo${current ? ' (optional)' : ''}<input name="photo" type="file" accept="image/png,image/jpeg,image/webp" ${current ? '' : 'required'}><small>${current ? 'Leave empty to keep the current logo. PNG, JPG or WebP.' : 'Upload a square club logo (PNG, JPG or WebP).'}</small></label>
          </div>
        </div>
      </section>

      <section class="v2-club-section">
        <header class="v2-club-section-head">
          <h3>Registration &amp; links</h3>
          <p>Control how students apply and connect to the club.</p>
        </header>
        <div class="v2-club-section-grid">
          <label>Registration status<select name="status">${['open', 'opening-soon', 'full', 'closed'].map(status => `<option value="${status}" ${(status === (club.status || 'open')) ? 'selected' : ''}>${escape(statusLabels[status])}</option>`).join('')}</select></label>
          <label>Main committee <span class="v2-opt">(optional)</span><input name="committee" type="text" value="${escape(club.committee && club.committee !== club.category ? club.committee : '')}" maxlength="100" placeholder="Defaults to category if left empty"></label>
          <label class="v2-wide v2-checkbox v2-club-pin"><input type="checkbox" name="pinned" ${club.pinned ? 'checked' : ''}><span><strong>Pin club on homepage</strong><small>Keep this club near the top while registration is open.</small></span></label>
          <label class="v2-wide">Application introduction <span class="v2-opt">(optional)</span><textarea name="applicationIntro" maxlength="240" rows="2" placeholder="Short note shown to students before the application questions">${escape(club.applicationIntro)}</textarea></label>
          <label class="v2-wide">Social media links <span class="v2-opt">(optional)</span><textarea name="socialLinks" rows="3" placeholder="One https:// link per line (Instagram, TikTok, Facebook, LinkedIn, Website)">${escape(socialText)}</textarea><small>Shown as icons next to the club name on the club profile.</small></label>
        </div>
      </section>

      ${current ? '' : `<section id="clubInitialAccount" class="v2-club-section">
        <header class="v2-club-section-head">
          <h3>Leadership accounts <span class="v2-opt">(optional)</span></h3>
          <p>Assign a President and/or Supervisor now, or leave empty to set them up later in Staff &amp; access.</p>
        </header>
        <div class="v2-club-section-grid">
          ${field(escape, 'clubLoginEmail', 'President MIU Google email (optional)', '', 'email', false, 'maxlength="254" pattern="[a-zA-Z0-9._%+-]+@miuegypt[.]edu[.]eg" placeholder="name@miuegypt.edu.eg" autocomplete="section-club-president email" autocapitalize="none" spellcheck="false"')}
          ${field(escape, 'supervisorEmail', 'Supervisor / Faculty Advisor MIU email (optional)', '', 'email', false, 'maxlength="254" pattern="[a-zA-Z0-9._%+-]+@miuegypt[.]edu[.]eg" placeholder="advisor@miuegypt.edu.eg" autocomplete="section-club-supervisor email" autocapitalize="none" spellcheck="false"')}
        </div>
      </section>`}

      <div class="v2-club-editor-actions">
        <a class="v2-secondary" href="/admin/clubs">← Back to clubs</a>
        <button class="v2-action" type="submit">${current ? 'Save changes' : 'Create club'}</button>
      </div>
    </form>`;
    const clubForm = document.getElementById('clubEditorForm');
    clubForm.elements.photo?.addEventListener('change', event => {
      const file = event.target.files?.[0];
      const box = document.getElementById('clubLogoPreviewBox');
      if (!file || !box) return;
      const previewUrl = URL.createObjectURL(file);
      box.innerHTML = `<img class="v2-club-preview" src="${escape(previewUrl)}" alt="Selected club logo">`;
    });
    clubForm.addEventListener('submit', event => saveForm(event, async form => {
      const formData = Object.fromEntries(new FormData(form));
      const payload = {
        ...current,
        ...formData,
        imageFit: 'contain',
        pinned: form.elements.pinned.checked,
        socialLinks: String(formData.socialLinks || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      };
      delete payload.photo;
      delete payload.imagePublicId; delete payload.imageUrl;
      delete payload.applicants; delete payload.members; delete payload.seats;
      if (!current) {
        const normalizeName = value => String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-US');
        const requestedName = normalizeName(payload.name);
        const duplicate = [...data, ...archivedClubs].find(existing => normalizeName(existing.name) === requestedName);
        if (duplicate) {
          throw new Error(duplicate.archivedAt
            ? `“${duplicate.name}” already exists in Archived clubs. Restore or edit it there instead of creating a duplicate.`
            : `“${duplicate.name}” already exists. Open it from Club management to edit it instead of creating a duplicate.`);
        }
      }
      const image = form.elements.photo.files[0];
      if (image) { const uploaded = await window.uploadImageToCloudinary(image, 'club'); payload.imageUrl = uploaded.url; payload.imagePublicId = uploaded.publicId; }
      const saved = await request(current ? `/api/admin/clubs/${current.id}` : '/api/admin/clubs', { method: current ? 'PATCH' : 'POST', body: JSON.stringify(payload) });
      current = saved.club || saved;
      const url = new URL(location.href); url.searchParams.set('club', current.id); history.replaceState(history.state, '', url);
      document.getElementById('clubInitialAccount')?.remove(); form.elements.photo.value = ''; form.elements.photo.required = false;
      return current ? 'Club saved.' : 'Club created.';
    }));
  };
})();
