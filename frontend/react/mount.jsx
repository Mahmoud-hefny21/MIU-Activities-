import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Renders a page component into an element the page's HTML already has, so the
// shared header, footer and CSS (layout.js, theme.js) keep working as before.
export function mount(selector, element) {
  const target = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!target) throw new Error(`React mount point ${selector} is missing.`);
  const root = createRoot(target);
  root.render(<StrictMode>{element}</StrictMode>);
  return root;
}

// For a component that dashboards also embed: sets window[globalName](root, ...args),
// which renders into root and returns a promise that settles once its data has loaded,
// as the old vanilla mount functions did. On its own page (main[data-react-page=name])
// it mounts itself.
export function registerPanel(name, globalName, render) {
  window[globalName] = (root, ...args) => new Promise(resolve => {
    mount(root, render({ onReady: resolve, args }));
  });
  const page = document.querySelector(`main[data-react-page="${name}"]`);
  if (page) window[globalName](page, { standalone: true });
}
