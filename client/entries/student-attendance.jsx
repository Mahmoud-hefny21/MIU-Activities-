// window.MiuStudentAttendance for the admin dashboard's Student attendance tool (not React yet):
// mount(host) renders client/components/student-attendance.jsx into host, as student-attendance.js did.
// Built as /assets/react/student-attendance.js (scripts/react-site/build.mjs).
import { mountInHost } from '../mount.jsx';
import { StudentAttendance } from '../components/student-attendance.jsx';

function mount(host) {
  if (!host) return;
  // Already showing: keep it. The admin page refills the host with "Loading…" when its data refreshes;
  // the tool is drawn again then (the old script left the host blank).
  if (host.dataset.saMounted && host.querySelector('.sa-panel')) return;
  host.dataset.saMounted = 'true';
  mountInHost(host, <StudentAttendance />);
}

window.MiuStudentAttendance = { mount };
