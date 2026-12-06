import { mountInHost } from '../mount.jsx';

export function ApplicationSlots({ slots, currentId, currentLabel }) {
  const kept = currentId && !slots.some(slot => slot.id === currentId) && currentLabel;
  return <>
    <option value="">Choose an interview time</option>
    {kept ? <option value={String(currentId)}>{currentLabel} (your current time)</option> : null}
    {slots.map((slot, index) => {
      const own = slot.id === currentId;
      const seats = own ? 'your current time' : slot.seatsLeft > 0 ? `${slot.seatsLeft} seat${slot.seatsLeft === 1 ? '' : 's'} left` : 'full';
      const label = `${slot.label}${slot.location ? ' \u00b7 ' + slot.location : ''} \u2014 ${seats}`;
      return <option key={index} value={String(slot.id)} disabled={!own && slot.seatsLeft <= 0}>{label}</option>;
    })}
  </>;
}

export async function loadApplicationSlots(clubId, currentId = '', currentLabel = '') {
  const group = document.getElementById('applicationSlotGroup');
  const select = document.getElementById('applicationSlot');
  const hint = document.getElementById('applicationSlotHint');
  if (!group || !select) return;
  group.hidden = true;
  select.required = false;
  mountInHost(select, <ApplicationSlots slots={[]} />);
  let slots = [];
  try {
    const response = await fetch(`/api/clubs/${encodeURIComponent(clubId)}/interview-slots`, { cache: 'no-store' });
    if (response.ok) slots = (await response.json()).slots || [];
  } catch { /* The application still works; the club arranges interviews directly. */ }
  if (state.selectedClub?.id !== clubId) return;
  mountInHost(select, <ApplicationSlots slots={slots} currentId={currentId} currentLabel={currentLabel} />);
  if (select.options.length <= 1) return;
  group.hidden = false;
  select.required = true;
  select.value = currentId || '';
  if (hint) hint.textContent = slots.every(slot => slot.seatsLeft <= 0) && !currentId
    ? 'All interview times are full right now. Check back later or contact the club.'
    : 'Times set by the club president. Full times cannot be chosen.';
}
