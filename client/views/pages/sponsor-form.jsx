// The page at /pages/sponsor-form.html, served by Express (services/react-pages.js) from this file.
import { useRef } from 'react';
import { ContentStudio, fileToDataUrl, readFields, writeFields } from '../../components/content-studio.jsx';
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
      <title>{"Sponsor Studio · MIU Activities"}</title>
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
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1" defer></script>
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
// New logos go to Cloudinary (cloudinary-upload.js); only the returned URL is saved with the request.
const FIELDS = { sponsorName: 'sponsorNameInput', sponsorCompany: 'sponsorCompanyInput', sponsorContact: 'sponsorContactInput', sponsorEmail: 'sponsorEmailInput', sponsorPhone: 'sponsorPhoneInput', sponsorType: 'sponsorTypeInput', sponsorAmount: 'sponsorAmountInput', sponsorBenefits: 'sponsorBenefitsInput', sponsorDescription: 'sponsorDescInput', sponsorNotes: 'sponsorNotesInput' };

export function App() {
  const media = useRef({ logo: '', attachment: '' });
  async function collect(form, say) {
    const input = form.elements.sponsorLogoInput;
    const file = input.files[0];
    if (file) {
      say('Uploading logo…');
      input.disabled = true;
      try { media.current.logo = (await window.uploadImageToCloudinary(file, 'feed')).url; input.value = ''; }
      finally { input.disabled = false; }
    }
    return { ...readFields(form, FIELDS), sponsorLogo: media.current.logo, sponsorAttachment: media.current.attachment };
  }
  function fill(form, item) {
    writeFields(form, FIELDS, item, { sponsorType: 'bronze' });
    media.current = { logo: item.sponsorLogo || '', attachment: item.sponsorAttachment || '' };
  }
  return (
    <ContentStudio type="sponsor" pageTitle="Sponsor Studio" label="SPONSOR MODULE" formTitle="New sponsor request" listTitle="Your sponsors"
      collect={collect} fill={fill} reset={() => { media.current = { logo: '', attachment: '' }; }}>
      {say => <>
        <label>Sponsor Name</label>
        {' '}
        <input id="sponsorNameInput" required />
        {' '}
        <label>Company Name</label>
        {' '}
        <input id="sponsorCompanyInput" />
        {' '}
        <label>Contact Person</label>
        {' '}
        <input id="sponsorContactInput" />
        {' '}
        <label>Email</label>
        {' '}
        <input id="sponsorEmailInput" type="email" />
        {' '}
        <label>Phone Number</label>
        {' '}
        <input id="sponsorPhoneInput" type="tel" />
        {' '}
        <label>Sponsorship Type</label>
        {' '}
        <select id="sponsorTypeInput">
          <option value="bronze">Bronze</option>
          {' '}
          <option value="silver">Silver</option>
          {' '}
          <option value="gold">Gold</option>
          {' '}
          <option value="platinum">Platinum</option>
        </select>
        {' '}
        <label>Sponsorship Amount/Value</label>
        {' '}
        <input id="sponsorAmountInput" type="text" placeholder="e.g. 50,000 EGP" />
        {' '}
        <label>Sponsorship Benefits</label>
        {' '}
        <textarea id="sponsorBenefitsInput" placeholder="What benefits will the sponsor receive?" />
        {' '}
        <label>Description</label>
        {' '}
        <textarea id="sponsorDescInput" />
        {' '}
        <label>Company Logo (required for review)</label>
        {' '}
        <input id="sponsorLogoInput" type="file" accept="image/*" />
        {' '}
        <small className="meta">
          Sponsors published on the website need a company logo. Drafts can be saved without one.
        </small>
        {' '}
        <label>Attachment/Agreement (optional)</label>
        {' '}
        <input id="sponsorAttachmentInput" type="file" onChange={async event => {
          const input = event.currentTarget, file = input.files[0];
          if (file && file.size > 3 * 1024 * 1024) { input.value = ''; say('Choose an attachment up to 3 MB.'); return; }
          if (file) media.current.attachment = await fileToDataUrl(file);
        }} />
        {' '}
        <label>Additional Notes</label>
        {' '}
        <textarea id="sponsorNotesInput" />
      </>}
    </ContentStudio>
  );
}
