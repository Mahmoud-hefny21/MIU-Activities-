// The page at /pages/booth-form.html, served by Express (services/react-pages.js) from this file.
import { ContentStudio, PickerInput, readFields, writeFields } from '../../components/content-studio.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <title>{"Booth Studio · MIU Activities"}</title>
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <link rel="stylesheet" href="/assets/css/pages/content-form.css?v=20261202undo1" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1"></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      {' '}
      <main className="app-container" data-react-root></main>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/layout.js?v=20261207gesture1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>.
const FIELDS = { boothName: 'boothNameInput', boothPurpose: 'boothPurposeInput', boothDescription: 'boothDescInput', boothLocation: 'boothLocationInput', boothSize: 'boothSizeInput', boothEquipment: 'boothEquipmentInput', boothSetupDate: 'boothSetupDateInput', boothOpenDate: 'boothOpenDateInput', boothCloseDate: 'boothCloseDateInput', boothContact: 'boothContactInput', boothNotes: 'boothNotesInput' };

export function App() {
  return (
    <ContentStudio type="booth" pageTitle="Booth Studio" label="BOOTH MODULE" formTitle="New booth request" listTitle="Your booths"
      collect={form => readFields(form, FIELDS)} fill={(form, item) => writeFields(form, FIELDS, item)}>
      <label>Booth Name</label>
      {' '}
      <input id="boothNameInput" required />
      {' '}
      <label>Booth Purpose</label>
      {' '}
      <textarea id="boothPurposeInput" />
      {' '}
      <label>Description</label>
      {' '}
      <textarea id="boothDescInput" />
      {' '}
      <label>Preferred Location</label>
      {' '}
      <input id="boothLocationInput" placeholder="e.g. Main hall, Gate area" />
      {' '}
      <label>Booth Size</label>
      {' '}
      <input id="boothSizeInput" type="text" placeholder="e.g. 3x3 meters" />
      {' '}
      <label>Required Equipment</label>
      {' '}
      <textarea id="boothEquipmentInput" placeholder="List required equipment" />
      {' '}
      <label htmlFor="boothSetupDateInput">Setup Date</label>
      {' '}
      <PickerInput id="boothSetupDateInput" label="Setup Date" />
      {' '}
      <label htmlFor="boothOpenDateInput">Opening Date</label>
      {' '}
      <PickerInput id="boothOpenDateInput" label="Opening Date" />
      {' '}
      <label htmlFor="boothCloseDateInput">Closing Date</label>
      {' '}
      <PickerInput id="boothCloseDateInput" label="Closing Date" />
      {' '}
      <label>Contact Person</label>
      {' '}
      <input id="boothContactInput" />
      {' '}
      <label>Additional Notes</label>
      {' '}
      <textarea id="boothNotesInput" />
    </ContentStudio>
  );
}
