// Home page, president "Interview times" (React port of president-interview-slots.js): add days and times
// with seats; applicants book one when they apply. The server keeps booked times safe (cannot remove them
// or set seats below the bookings). The form stays server-rendered; React draws #interviewSlotList.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { whenReady } from '../when-ready.js';

const el = id => document.getElementById(id);
const plain = slot => ({ id: slot.id, date: slot.date, start: slot.start, end: slot.end, capacity: Number(slot.capacity), location: slot.location || '' });
const say = (text, error = false) => { const feedback = el('interviewSlotFeedback'); feedback.textContent = text; feedback.classList.toggle('is-error', error); };

async function request(method, body) {
  const response = await fetch('/api/club/interview-slots', {
    method, credentials: 'same-origin', cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Interview times are unavailable right now.');
  return data;
}

function Slot({ slot, save, all }) {
  const least = Math.max(1, slot.booked);
  const onSeats = event => {
    const input = event.target, value = Number(input.value);
    if (!Number.isInteger(value) || value < least) { input.value = String(slot.capacity); say(`Seats cannot be fewer than ${least}.`, true); return; }
    void save(all.map(item => (item.id === slot.id ? { ...plain(item), capacity: value } : plain(item))), 'Seats updated.');
  };
  return (
    <li className={'interview-slot-item' + (slot.past ? ' is-past' : '')}>
      <div>
        <strong>{slot.label}</strong>
        <span>{[slot.location, `${slot.booked} of ${slot.capacity} booked`, slot.past ? 'Passed' : slot.booked >= slot.capacity ? 'Full' : ''].filter(Boolean).join(' · ')}</span>
      </div>
      {/* React's onChange fires on every keystroke; the old script saved on the native change event. */}
      <label className="interview-slot-seats">Seats <input type="number" min={String(least)} max="500" defaultValue={String(slot.capacity)} aria-label={`Seats for ${slot.label}`} ref={node => { if (!node) return undefined; node.addEventListener('change', onSeats); return () => node.removeEventListener('change', onSeats); }} /></label>
      <button type="button" className="secondary-btn" disabled={slot.booked > 0} title={slot.booked > 0 ? 'Booked times cannot be removed.' : undefined} onClick={() => void save(all.filter(item => item.id !== slot.id).map(plain), 'Interview time removed.')}>Remove</button>
    </li>
  );
}

export function InterviewSlots() {
  const [view, setView] = useState(null); // { slots, draw }
  const s = useRef({ slots: [], loaded: false, busy: false, draws: 0 }).current;
  const show = () => setView({ slots: s.slots, draw: ++s.draws });

  async function load() {
    try { s.slots = (await request('GET')).slots || []; s.loaded = true; show(); }
    catch (error) { say(error.message, true); }
  }
  async function save(next, done) {
    if (s.busy) return false;
    s.busy = true; say('Saving…');
    try {
      const result = await request('PUT', { slots: next });
      if (result?.saved !== true || !Array.isArray(result.slots)) throw new Error('Could not confirm the interview times were saved.');
      s.slots = result.slots; show(); say(done);
      return true;
    }
    catch (error) { await load(); say(error.message, true); return false; }
    finally { s.busy = false; }
  }

  useEffect(() => {
    const panel = el('presidentInterviewSlots');
    if (!panel) return undefined;
    const form = el('interviewSlotForm');
    const onSubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      const slot = { date: data.get('date'), start: data.get('start'), end: data.get('end'), capacity: Number(data.get('capacity')), location: String(data.get('location') || '').trim() };
      if (slot.end <= slot.start) { say('The end time must be after the start time.', true); return; }
      void save([...s.slots.map(plain), slot], 'Interview time added. Applicants can book it now.').then(saved => {
        if (saved) { form.elements.start.value = form.elements.end.value; form.elements.end.value = ''; }
      });
    };
    // Load the first time the president opens this section.
    const section = panel.closest('section');
    const maybeLoad = () => { if (!s.loaded && section && !section.classList.contains('hidden')) void load(); };
    const observer = new MutationObserver(maybeLoad);
    let live = true;
    whenReady(() => {
      if (!live) return;
      form.addEventListener('submit', onSubmit);
      observer.observe(section, { attributes: true, attributeFilter: ['class'] });
      maybeLoad();
    });
    return () => { live = false; form.removeEventListener('submit', onSubmit); observer.disconnect(); };
  }, []);

  const list = el('interviewSlotList');
  if (!view || !list) return null;
  return createPortal(view.slots.length
    ? view.slots.map(slot => <Slot key={`${view.draw}:${slot.id}`} slot={slot} save={save} all={view.slots} />)
    : <li className="interview-slot-empty">No interview times yet. Applicants will not see a time choice until you add one.</li>, list);
}
