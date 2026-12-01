(() => {
  const saved = window.MiuSaved;
  const feedback = document.getElementById('savedFeedback');
  const groups = document.getElementById('savedGroups');
  const importButton = document.getElementById('importDeviceBookmarks');
  let revision = 0;

  function createRow(item, ids) {
    const row = document.createElement('li');
    const copy = document.createElement('div');
    copy.className = 'saved-item-copy';
    const heading = document.createElement('strong');
    if (item.unavailable) {
      heading.textContent = 'This item is no longer available.';
    } else {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.title;
      heading.append(link);
    }
    copy.append(heading);
    if (item.organizer) {
      const meta = document.createElement('span');
      const date = new Date(item.date?.length === 10 ? item.date + 'T12:00:00Z' : item.date);
      const label = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'Africa/Cairo' });
      meta.textContent = [item.organizer, label].filter(Boolean).join(' · ');
      copy.append(meta);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'secondary-btn saved-remove';
    remove.textContent = 'Remove';
    if (!item.unavailable) remove.setAttribute('aria-label', 'Remove ' + item.title);
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      try { for (const id of ids) await saved.set(id, false); }
      catch (error) { feedback.textContent = error.message; remove.disabled = false; }
    });
    row.append(copy, remove);
    return row;
  }

  async function render() {
    const ticket = ++revision;
    try {
      const items = await saved.items();
      if (ticket !== revision) return;
      const unique = new Map();
      for (const item of items) {
        const key = item.canonical || item.id;
        if (!unique.has(key)) unique.set(key, { item, ids: [] });
        unique.get(key).ids.push(item.id);
      }
      for (const [kind, suffix] of [['feed', 'Feed'], ['event', 'Events']]) {
        const rows = [...unique.values()].filter(({ item }) => item.kind === kind);
        const list = document.getElementById('saved' + suffix);
        list.replaceChildren(...rows.map(({ item, ids }) => createRow(item, ids)));
        document.getElementById('saved' + suffix + 'Empty').hidden = rows.length > 0;
      }
      groups.hidden = false;
      importButton.hidden = !saved.hasDeviceItems();
      feedback.textContent = '';
    } catch (error) {
      if (ticket === revision) feedback.textContent = error.message;
    }
  }

  window.addEventListener('miu:saved-changed', render);
  importButton.addEventListener('click', async () => {
    importButton.disabled = true;
    try { await saved.importDeviceItems(); }
    catch (error) { feedback.textContent = error.message; }
    finally { importButton.disabled = false; }
  });
  void saved.load().catch(error => { feedback.textContent = error.message; });
})();
