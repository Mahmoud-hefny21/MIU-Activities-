import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { StaffOverviewCard } from '../components/staff-overview-card.jsx';

const root = createRoot(document.createDocumentFragment());
flushSync(() => root.render(<StaffOverviewCard />));
