// window.MiuWorkflow for the dashboards that are not React yet (the admin dashboard's workflow
// tools): the same functions as the old workflow-ui.js, each rendering
// the React components of client/components/workflow.jsx into the host element and resolving
// once the first data has loaded. Built as /assets/react/workflow.js (scripts/react-site/build.mjs).
import { mountInHost } from '../mount.jsx';
import { AdminWorkflows, BlockedRequests, Board, Detail, Notifications } from '../components/workflow.jsx';

// Drawing into the same host again (the admin page refreshing its data) replaces the earlier tool cleanly.
const mountInto = (host, render) => new Promise((resolve, reject) => { mountInHost(host, render(resolve, reject)); });

window.MiuWorkflow = {
  mountAdmin: host => mountInto(host, done => <AdminWorkflows onReady={done} />),
  board: (host, context = {}) => mountInto(host, done => <Board context={context} onReady={done} />),
  detail: (host, kind, id) => mountInto(host, (done, fail) => <Detail kind={kind} id={id} onReady={done} onError={fail} />),
  notifications: (host, admin = false) => mountInto(host, done => <Notifications admin={admin} wrap={false} onReady={done} />),
  blockedRequests: host => mountInto(host, done => <BlockedRequests onReady={done} />)
};
