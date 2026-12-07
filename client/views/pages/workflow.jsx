// The page at /pages/workflow.html, served by Express (services/react-pages.js) from this file.
import { useEffect, useState } from 'react';
import { Board, Detail, request } from '../../components/workflow.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Request workflow · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261207confirm1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261207clean1" />
      <link rel="stylesheet" href="/assets/css/pages/workflow.css?v=20261207clean1" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261207ui1" defer></script>
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1" defer></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261207ui1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261207clean1" />
      <script defer src="/assets/js/pwa-register.js?v=20261207ui3"></script>
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      <main className="app-container workflow-page" data-react-root></main>
      <div id="site-footer"></div>
    </>
  );
}

// React logic: renders into <main data-react-root>. ?kind=&id= opens one request; otherwise the
// approval board for the signed-in account (client/components/workflow.jsx).
export const panel = 'mountWorkflowBoard';

export function App({ standalone = true } = {}) {
  const [context, setContext] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    request('/api/workflow/context').then(setContext).catch(failure => setError(failure.message));
  }, []);
  const params = new URLSearchParams(location.search);
  const showDetail = standalone && params.has('kind') && params.has('id');
  return (
    <>
      {standalone ? <a href={context?.dashboardUrl || '/club-dashboard'} className="secondary-btn" data-history-back="">Back to dashboard</a> : null}
      <h1>Approval requests</h1>
      <p>Review approvals and requested changes.</p>
      <div id="workflowWorkspace" aria-live="polite">
        {error ? error : !context ? <p>Loading your requests…</p>
          : showDetail ? <Detail kind={params.get('kind')} id={params.get('id')} onError={failure => setError(failure.message)} />
            : <Board context={context} />}
      </div>
    </>
  );
}
