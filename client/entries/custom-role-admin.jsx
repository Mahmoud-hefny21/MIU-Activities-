import { mountInHost } from '../mount.jsx';
import { CustomRoleAdmin, requestCustomRoles } from '../components/custom-role-admin.jsx';

window.MiuCustomRoles = {
  async mount(host) {
    const data = await requestCustomRoles();
    mountInHost(host, <CustomRoleAdmin initialData={data} />);
  }
};
