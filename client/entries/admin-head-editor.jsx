import { AdminHeadEditor, AdminHeadList } from '../components/admin-head-editor.jsx';
import { mountInHost } from '../mount.jsx';

window.renderAdminHeadEditor = async ({ data, request, read, saveForm }) => {
  const params = new URLSearchParams(location.search);
  const selected = params.get('email');
  const selectedClub = Number(params.get('club'));
  const clubs = await read('/api/clubs?media=links');
  const host = document.getElementById('toolContent');
  if (!selected) {
    mountInHost(host, <AdminHeadList heads={data} request={request} />);
    return;
  }
  const head = data.find(head => head.email === selected && (!selectedClub || head.clubId === selectedClub));
  if (selected !== 'new' && !head) throw new Error('Committee head not found.');
  mountInHost(host, <AdminHeadEditor head={head} clubs={clubs} request={request} saveForm={saveForm} />);
};
