import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

export function mount(target, element) {
  const root = createRoot(target);
  root.render(<StrictMode>{element}</StrictMode>);
  return root;
}

// Called by each page's generated bundle (see scripts/react-site/build.mjs) with the page's
// exports. App renders into the page's [data-react-root] element.
// A root marked data-embedded is an admin dashboard tool (services/admin-dashboard-pages.js):
// App renders with standalone = false there. `pageProps({ standalone })`, when a page exports
// it, gives App's props for its own root instead.
// A page that dashboards also embed exports `panel` (a global name such as
// "mountEventReports"): window[panel](root, ...args) renders App into root and returns a
// promise that settles once App calls onReady, as the old vanilla mount functions did.
// App's props come from `panelProps(...args)` when the page exports it, otherwise from
// window[panel](root, { standalone }).
export function startPage({ App, panel, panelProps, pageProps }) {
  const root = document.querySelector('[data-react-root]');
  const standalone = !root?.hasAttribute('data-embedded');
  if (panel) {
    window[panel] = (target, ...args) => new Promise(resolve => {
      const props = panelProps ? panelProps(...args) : { standalone: args[0]?.standalone === true };
      mount(target, <App onReady={resolve} {...props} />);
    });
  }
  if (root) mount(root, <App onReady={() => {}} {...(pageProps ? pageProps({ standalone }) : { standalone })} />);
}

// For the window.* mount functions that pages not yet React call (client/entries): renders element
// into host, replacing what host shows. Drawing into the same host again first gives React back the
// nodes it drew (the page may have refilled host with a "Loading…" line meanwhile), so the old root
// unmounts cleanly instead of failing.
const hosted = new WeakMap();
export function mountInHost(host, element) {
  const previous = hosted.get(host);
  if (previous) {
    host.replaceChildren(...previous.nodes);
    previous.root.unmount();
  }
  host.replaceChildren();
  const root = createRoot(host);
  flushSync(() => root.render(element));
  const entry = { root, nodes: [...host.childNodes] };
  hosted.set(host, entry);
  return entry;
}
