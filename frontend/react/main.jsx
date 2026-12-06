// Browser entry: hydrate the pre-rendered page so React owns it without changing what is shown.
import { hydrateRoot } from 'react-dom/client';
import { pages } from './registry.jsx';

const root = document.querySelector('main[data-react-page]');
const page = root && pages[root.dataset.reactPage];
if (page) hydrateRoot(root, <page.component />);
