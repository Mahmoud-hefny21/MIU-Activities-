import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export function mount(target, element) {
  const root = createRoot(target);
  root.render(<StrictMode>{element}</StrictMode>);
  return root;
}

// Called by each page's generated bundle (see scripts/react-site/build.mjs) with the page's
// exports. App renders into the page's [data-react-root] element.
// A page that dashboards also embed exports `panel` (a global name such as
// "mountEventReports"): window[panel](root) renders App into root and returns a promise
// that settles once App calls onReady, as the old vanilla mount functions did.
export function startPage({ App, panel }) {
  const root = document.querySelector('[data-react-root]');
  if (panel) {
    window[panel] = (target, options = {}) => new Promise(resolve => {
      mount(target, <App onReady={resolve} standalone={options.standalone === true} />);
    });
    if (root) window[panel](root, { standalone: true });
  } else if (root) {
    mount(root, <App />);
  }
}
