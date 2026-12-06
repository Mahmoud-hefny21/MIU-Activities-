import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AdminCardLayout } from '../components/admin-card-layout.jsx';

const root = createRoot(document.createDocumentFragment());
flushSync(() => root.render(<AdminCardLayout />));
