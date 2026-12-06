import { AdminEventAnalytics } from '../components/admin-event-analytics.jsx';
import { mountInHost } from '../mount.jsx';

window.mountAdminEventAnalytics = async (host, { read, ...props }) => {
  const result = await read('/api/admin/event-analytics');
  mountInHost(host, <AdminEventAnalytics result={result} {...props} />);
};
