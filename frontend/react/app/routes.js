// Pages that live inside the React app (one page load, client-side navigation between them).
// Key = the page's source under frontend/react/site (its URL is /<key>.html).
// `npm run build:react` gives each of these the app script and <html data-spa>; every other
// page keeps loading normally. Move a page in by adding it here once its logic is React (App).
export const spaPages = {
  'pages/saved': () => import('../site/pages/saved.jsx'),
  'pages/event-reports': () => import('../site/pages/event-reports.jsx'),
  'pages/miu-attendance': () => import('../site/pages/miu-attendance.jsx'),
  'pages/my-attendance-task': () => import('../site/pages/my-attendance-task.jsx'),
  'dashboards/supervisor-management': () => import('../site/dashboards/supervisor-management.jsx')
};

export const pathFor = name => `/${name}.html`;
