// The page at /pages/entry-permit-form.html, served by Express (services/react-pages.js) from this file.
import { useRef, useState } from 'react';
import { ContentStudio, PickerIcon, fileToDataUrl, openPicker } from '../../components/content-studio.jsx';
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
      <title>{"Entry Permit · MIU Activities"}</title>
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
let nextRow = 0;
const newRow = (values = {}) => ({ key: ++nextRow, quantity: String(Number(values.quantity) || 1), number: values.number || '', details: values.details || '' });

export function App() {
  const [rows, setRows] = useState(() => [newRow()]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const image = useRef('');
  const edit = (key, field, value) => setRows(list => list.map(row => (row.key === key ? { ...row, [field]: value } : row)));
  const removeRow = key => setRows(list => (list.length > 1 ? list.filter(row => row.key !== key) : list.map(row => ({ ...row, number: '', details: '' }))));
  const value = (form, id) => form.elements[id].value;
  const collect = form => ({
    title: value(form, 'titleInput'), date: value(form, 'dateInput'), time: value(form, 'timeInput'), location: value(form, 'locationInput'),
    permitItems: rowsRef.current.map(row => ({ quantity: Number(row.quantity), number: row.number.trim(), details: row.details.trim() })),
    image: image.current
  });
  function fill(form, item) {
    for (const [id, key] of [['titleInput', 'title'], ['dateInput', 'date'], ['timeInput', 'time'], ['locationInput', 'location']]) form.elements[id].value = item[key] || '';
    setRows((item.permitItems?.length ? item.permitItems : [{}]).map(newRow));
    image.current = item.image || '';
  }
  const reset = () => { image.current = ''; setRows([newRow()]); };
  const picker = id => () => openPicker(document.getElementById(id));
  return (
    <ContentStudio type="entry_permit" pageTitle="Entry Permit" label="ENTRY PERMIT" formTitle="New Entry Permit" listTitle="Your Entry Permits"
      formNote={<><p className="meta">Reviewed by PR, then Security, then PR final approval.</p>{' '}</>} feedbackProps={{ role: 'status', 'aria-live': 'polite' }}
      collect={collect} fill={fill} reset={reset}>
      <label htmlFor="titleInput">Request title</label>
      {' '}
      <input id="titleInput" required maxLength="140" />
      {' '}
      <div className="entry-permit-field">
        <label htmlFor="dateInput">Requested date</label>
        {' '}
        <div className="entry-permit-picker">
          <input id="dateInput" type="date" />
          {' '}
          <button type="button" data-open-picker="dateInput" aria-label="Choose requested date" title="Choose date" onClick={picker('dateInput')}><PickerIcon kind="date" /></button>
        </div>
      </div>
      {' '}
      <div className="entry-permit-field">
        <label htmlFor="timeInput">Entry time</label>
        {' '}
        <div className="entry-permit-picker">
          <input id="timeInput" type="time" />
          {' '}
          <button type="button" data-open-picker="timeInput" aria-label="Choose entry time" title="Choose time" onClick={picker('timeInput')}><PickerIcon kind="time" /></button>
        </div>
      </div>
      {' '}
      <label htmlFor="locationInput">Campus location / destination</label>
      {' '}
      <input id="locationInput" maxLength="120" />
      {' '}
      <section className="entry-permit-items-section" aria-labelledby="permitItemsTitle">
        <div className="entry-permit-items-heading">
          <div>
            <h3 id="permitItemsTitle">People and items to bring in</h3>
            {' '}
            <p>Add the requested quantity, number or ID, and clear details for every row.</p>
          </div>
          {' '}
          <button id="addEntryPermitRowBtn" className="secondary-btn" type="button" onClick={() => setRows(list => [...list, newRow()])}>Add row</button>
        </div>
        {' '}
        <div className="entry-permit-table-wrap">
          <table className="entry-permit-table">
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Number / ID</th>
                <th scope="col">Details</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody id="entryPermitItemsBody">
              {rows.map(row => (
                <tr key={row.key}>
                  <td data-label="Quantity"><input name="quantity" type="number" min="1" max="10000" step="1" required aria-label="Quantity" value={row.quantity} onChange={event => edit(row.key, 'quantity', event.target.value)} /></td>
                  <td data-label="Number / ID"><input name="number" maxLength="80" required aria-label="Number or ID" value={row.number} onChange={event => edit(row.key, 'number', event.target.value)} /></td>
                  <td data-label="Details"><input name="details" maxLength="1000" required aria-label="Item or person details" placeholder="Name, equipment, or item details" value={row.details} onChange={event => edit(row.key, 'details', event.target.value)} /></td>
                  <td data-label="Remove"><button className="entry-permit-row-remove" type="button" aria-label="Remove row" onClick={() => removeRow(row.key)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {' '}
      <label htmlFor="imageInput">Supporting image</label>
      {' '}
      <input id="imageInput" type="file" accept="image/*" onChange={async event => { const file = event.currentTarget.files[0]; if (file) image.current = await fileToDataUrl(file); }} />
    </ContentStudio>
  );
}
