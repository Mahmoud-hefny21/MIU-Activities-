import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { StaffOverviewCard } from '../components/staff-overview-card.jsx';
import { StaffAttention } from '../components/staff-attention.jsx';

const root = createRoot(document.createDocumentFragment());
const role = document.querySelector('.committee-sidebar')?.dataset.unreadScope;
if (role) flushSync(() => root.render(<>
  {['pr', 'english', 'dean', 'supervisor'].includes(role) && <StaffOverviewCard />}
  <StaffAttention />
</>));
