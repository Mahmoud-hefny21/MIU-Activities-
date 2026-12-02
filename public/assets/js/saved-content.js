(() => {
  const storage = { feed: 'miu-saved-posts', event: 'miu-saved-events' };
  const feedEvent = /^\d+\.events\./;
  let account;
  let accountKeys = [];
  let reading;

  function stored(kind) {
    try {
      const values = JSON.parse(localStorage.getItem(storage[kind]) || '[]');
      return Array.isArray(values) ? values.filter(value => typeof value === 'string') : [];
    } catch { return []; }
  }
  function deviceKeys() {
    return [...stored('event').map(key => 'event:' + key), ...stored('feed').map(key => (feedEvent.test(key) ? 'event:' : 'feed:') + key)];
  }
  function writeDeviceKeys(entries) {
    for (const kind of Object.keys(storage)) {
      localStorage.setItem(storage[kind], JSON.stringify(entries.filter(id => id.startsWith(kind + ':')).map(id => id.slice(kind.length + 1))));
    }
  }
  const keys = () => [...new Set(account === true ? accountKeys : deviceKeys())];
  function changed() { window.dispatchEvent(new Event('miu:saved-changed')); }
  async function request(url, options) {
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Saved items could not be loaded.');
    return data;
  }
  function load() {
    if (!reading) reading = request('/api/saved').then(data => {
      account = data.authenticated === true;
      accountKeys = account ? data.keys : [];
      changed();
    }).finally(() => { reading = null; });
    return reading;
  }
  async function store(id, saved, aliases = []) {
    if (account === undefined) await load();
    let canonical = id;
    if (account) {
      const data = await request('/api/saved', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, saved }) });
      canonical = data.id;
      accountKeys = [ ...(saved ? [data.id] : []), ...accountKeys.filter(key => key !== data.id && key !== id) ];
    } else {
      const targets = new Set([id, ...aliases]);
      const next = keys().filter(candidate => !targets.has(candidate));
      if (saved) next.unshift(id);
      writeDeviceKeys(next);
    }
    changed();
    return canonical;
  }
  let toastTimer;
  function toast(saved) {
    let box = document.getElementById('miuSavedToast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'miuSavedToast';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.className = 'miu-saved-toast';
      document.body.append(box);
    }
    const link = saved && location.pathname !== '/pages/saved.html'
      ? '<a href="/pages/saved.html">View saved</a>' : '';
    box.innerHTML = '<span>' + (saved ? 'Saved' : 'Removed from saved') + '</span>' + link;
    requestAnimationFrame(() => box.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('is-visible'), 3500);
  }
  async function set(id, saved, aliases = []) {
    const canonical = await store(id, saved, aliases);
    toast(saved);
    return canonical;
  }
  window.MiuSaved = {
    load, set, keys,
    hasDeviceItems: () => account === true && deviceKeys().some(id => !accountKeys.includes(id)),
    async importDeviceItems() {
      let failed = false;
      const imported = new Map();
      for (const id of new Set(deviceKeys())) {
        if (accountKeys.includes(id)) continue;
        try { imported.set(id, await store(id, true)); }
        catch { failed = true; }
      }
      writeDeviceKeys([...new Set(deviceKeys().map(id => imported.get(id) || id))]);
      changed();
      if (failed) throw new Error('Some device bookmarks could not be copied. They are still saved on this device.');
    },
    has: (id, aliases = []) => keys().some(key => key === id || aliases.includes(key)),
    async items() {
      const all = keys();
      const batches = Array.from({ length: Math.ceil(all.length / 30) }, (_, index) => all.slice(index * 30, (index + 1) * 30));
      const result = await Promise.all(batches.map(entries => request('/api/saved/items?' + new URLSearchParams({ entries: entries.join(',') }))));
      return result.flatMap(batch => batch.items);
    }
  };
  window.addEventListener('storage', event => { if (Object.values(storage).includes(event.key)) changed(); });
  window.addEventListener('pageshow', event => { if (event.persisted) void load().catch(() => {}); });
})();
