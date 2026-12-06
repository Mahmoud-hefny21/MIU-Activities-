// Every React-rendered page, keyed by the data-react-page value on its <main>.
// The build pre-renders each page into its HTML file; the browser bundle hydrates it.
import HelpPage from './pages/HelpPage.jsx';

export const pages = {
  help: { component: HelpPage, html: 'public/pages/help.html' }
};
