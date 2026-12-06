import { useState } from 'react';

function HeadRow({ head, onSave, onDelete, onCancel }) {
  const [editing, setEditing] = useState(false);
  if (editing) return <form className="committee-head-edit-form" onSubmit={event => onSave(head, event)}>
    <label>Committee<input name="committee" type="text" defaultValue={String(head.committee ?? '')} maxLength={100} required /></label>
    <label>Head MIU Google email<input name="email" type="email" defaultValue={String(head.email ?? '')} maxLength={254} required /></label>
    <div className="committee-head-edit-actions">
      <button type="submit" className="primary-btn">Save changes</button>
      <button type="button" className="secondary-btn" onClick={onCancel}>Cancel</button>
    </div>
  </form>;
  return <div className="committee-head-row">
    <div className="committee-head-details"><strong>{String(head.committee)} Head</strong><span>{String(head.email ?? '')}</span></div>
    <div className="committee-head-actions">
      <button type="button" className="secondary-btn" onClick={() => setEditing(true)}>Edit</button>
      <button type="button" className="delete-btn" onClick={() => onDelete(head)}>Delete</button>
    </div>
  </div>;
}

export function CommitteeHeads({ heads, onSave, onDelete, onCancel }) {
  if (!heads.length) return <p className="committee-head-empty">No committee heads have been added yet.</p>;
  return heads.map((head, index) => <HeadRow key={index} head={head} onSave={onSave} onDelete={onDelete} onCancel={onCancel} />);
}

const statuses = [['open', 'Open'], ['full', 'Full'], ['closed', 'Closed']];
export function CommitteeAvailability({ committees }) {
  if (!committees.length) return <p className="committee-head-empty">Create a committee head to add a committee to the application form.</p>;
  return committees.map(({ committee, status }, index) => <label key={index} className="committee-availability-row">
    <strong>{String(committee ?? '')}</strong>
    <select data-committee={String(committee)} defaultValue={status}>
      {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  </label>);
}
