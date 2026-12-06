import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Renders a page component into an element the page's HTML already has, so the
// shared header, footer and CSS (layout.js, theme.js) keep working as before.
export function mount(selector, element) {
  const target = document.querySelector(selector);
  if (!target) throw new Error(`React mount point ${selector} is missing.`);
  createRoot(target).render(<StrictMode>{element}</StrictMode>);
}
