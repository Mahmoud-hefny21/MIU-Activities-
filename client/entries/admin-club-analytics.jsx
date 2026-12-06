import { AdminClubAnalytics } from '../components/admin-club-analytics.jsx';
import { mountInHost } from '../mount.jsx';

window.mountAdminClubAnalytics = async (host, { read, ...props }) => {
  const [clubs, archived, applications, views] = await Promise.all([
    '/api/clubs?media=links', '/api/admin/clubs/archived', '/api/admin/applications', '/api/admin/club-views'
  ].map(read));
  mountInHost(host, <AdminClubAnalytics clubs={clubs} archived={archived} applications={applications} views={views} {...props} />);
};
