// The page at /pages/event-form.html, served by Express (services/react-pages.js) from this file.
import { useRef } from 'react';
import { ContentStudio, PickerInput } from '../../components/content-studio.jsx';
import { asset, AppIcons, FontNoscript, FontPreload, PageMeta } from '../../components/page-head.jsx';
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <PageMeta />
      <script src={asset('/assets/js/shared.js')}></script>
      <script src={asset('/assets/js/search-text.js')}></script>
      <script src={asset('/assets/js/site-loading.js')}></script>
      <title>{"Event Studio · MIU Activities"}</title>
      <FontPreload />
      <script src={asset('/assets/js/inline-actions.js')} defer></script>
      <FontNoscript />
      <link rel="stylesheet" href={asset('/assets/css/base.css')} />
      <link rel="stylesheet" href={asset('/assets/css/responsive.css')} />
      <link rel="stylesheet" href={asset('/assets/css/dark.css')} />
      <link rel="stylesheet" href={asset('/assets/css/features.css')} />
      <AppIcons />
      <link rel="stylesheet" href={asset('/assets/css/pages/content-form.css')} />
      <script defer src={asset('/assets/js/pwa-register.js')}></script>
      <link rel="stylesheet" href={asset('/assets/css/modal-controls.css')} />
      <script src={asset('/assets/js/feed-media.js')}></script>
      <link rel="stylesheet" href={asset('/assets/css/site-polish.css')} />
      <link rel="stylesheet" href={asset('/assets/css/redesign.css')} />
      <script src={asset('/assets/js/cloudinary-upload.js')} defer></script>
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
      <script src="/assets/js/layout.js?v=20261207ui1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}

// React logic: renders into <main data-react-root>.
// New images go to Cloudinary (cloudinary-upload.js); only the returned URL is saved with the event.
export function App() {
  const image = useRef('');
  async function collect(form, say) {
    const input = form.elements.imageInput;
    const file = input.files[0];
    if (file) {
      say('Uploading image…');
      input.disabled = true;
      try { image.current = (await window.uploadImageToCloudinary(file, 'feed')).url; input.value = ''; }
      finally { input.disabled = false; }
    }
    const value = id => form.elements[id].value;
    return {
      title: value('titleInput'), date: value('dateInput'), time: value('timeInput'), location: value('locationInput'),
      registrationEnabled: value('registrationEnabledInput') === 'true',
      // Attendance can be taken with or without registration (without it, any student in the audience checks in).
      attendanceEnabled: value('registrationEnabledInput') === 'true' && value('attendanceEnabledInput') === 'true',
      attendanceAudience: value('eventAudienceInput'), budget: value('budgetInput'), description: value('descInput'), image: image.current
    };
  }
  function fill(form, item) {
    const set = (id, value) => { form.elements[id].value = value; };
    set('titleInput', item.title || ''); set('dateInput', item.date || ''); set('timeInput', item.time || ''); set('locationInput', item.location || '');
    set('registrationEnabledInput', item.registrationEnabled === false ? 'false' : 'true');
    set('attendanceEnabledInput', item.attendanceEnabled === true ? 'true' : 'false');
    set('eventAudienceInput', ['members', 'all_students'].includes(item.attendanceAudience) ? item.attendanceAudience : '');
    set('budgetInput', item.budget || ''); set('descInput', item.description || '');
    image.current = item.image || '';
  }
  return (
    <ContentStudio type="event" pageTitle="Event Studio" label="EVENT MODULE" formTitle="New event" listTitle="Your events" collect={collect} fill={fill} reset={() => { image.current = ''; }}>
      <label>Title</label>
      {' '}
      <input id="titleInput" required />
      {' '}
      <label htmlFor="dateInput">Event date</label>
      {' '}
      <PickerInput id="dateInput" label="Event date" aria-describedby="dateHint" />
      {' '}
      <small id="dateHint" className="meta">
        Optional. The saved format is YYYY-MM-DD, for example 2026-10-20.
      </small>
      {' '}
      <label htmlFor="timeInput">Time</label>
      {' '}
      <PickerInput id="timeInput" type="time" label="Time" />
      {' '}
      <label>Location</label>
      {' '}
      <input id="locationInput" />
      {' '}
      <label htmlFor="registrationEnabledInput">Does this event have registration?</label>
      {' '}
      <select id="registrationEnabledInput" defaultValue="false">
        <option value="false">No, registration is not needed</option>
        {' '}
        <option value="true">Yes, let students register</option>
      </select>
      {' '}
      <small className="meta">
        When enabled, students will see the registration form on the public event page.
      </small>
      {' '}
      <label htmlFor="eventAudienceInput">Who can attend this event?</label>
      {' '}
      <select id="eventAudienceInput" defaultValue="">
        <option value="" disabled>Choose the event audience</option>
        {' '}
        <option value="all_students">All university students (club members and non-members)</option>
        {' '}
        <option value="members">Members of this club only</option>
      </select>
      {' '}
      <small className="meta">
        This controls who can register and whose university account can check in using the event QR code.
      </small>
      {' '}
      <div id="attendanceEnabledField">
        <label htmlFor="attendanceEnabledInput">Will attendance be recorded?</label>
        {' '}
        <select id="attendanceEnabledInput" defaultValue="false">
          <option value="false">No, attendance will not be recorded</option>
          {' '}
          <option value="true">Yes, attendance will be recorded</option>
        </select>
        {' '}
        <small className="meta">
          With registration, only registered students can check in. Without registration, any student in the audience can check in.
        </small>
      </div>
      {' '}
      <label>Budget</label>
      {' '}
      <input id="budgetInput" type="text" placeholder="Optional" />
      {' '}
      <label>Description</label>
      {' '}
      <textarea id="descInput" />
      {' '}
      <label>Image (required for review)</label>
      {' '}
      <input id="imageInput" type="file" accept="image/*" />
      {' '}
      <small className="meta">
        Events published on the website need an image. Drafts can be saved without one.
      </small>
    </ContentStudio>
  );
}
