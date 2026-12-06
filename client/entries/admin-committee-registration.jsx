import { AdminCommitteeRegistration, committeeAvailabilityUrl } from '../components/admin-committee-registration.jsx';
import { mountInHost } from '../mount.jsx';

window.mountAdminCommitteeRegistration = async (host, club, { read, request, saveForm }) => {
  const committees = await read(committeeAvailabilityUrl(club));
  mountInHost(host, <AdminCommitteeRegistration club={club} committees={committees} request={request} saveForm={saveForm} />);
};
