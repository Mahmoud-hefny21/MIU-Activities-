// Attendance panels shared by the PR, SSO and Dean dashboards (client/components/committee-attendance.jsx and
// attendance-approvals.jsx): what committee-attendance.js and attendance-approval-workflow.js did.
import { afterEach, beforeEach, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { App, Body } from '../../client/views/dashboards/sso-dashboard.jsx';

let sent, sheets, reviews;
const reply = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const record = (extra = {}) => ({ clubId: 3, clubName: 'Chess', itemType: 'event', eventRequestId: 4, eventTitle: 'Open day', eventDate: '2020-01-01', name: 'Mo', email: 'mo@x.test', attendedAt: '2020-01-01T10:00:00Z', approvalStatus: 'pending_sso', attendanceAudience: 'all_students', membershipStatus: 'member', memberClubNames: ['Chess'], ...extra });
beforeEach(() => {
  sent = []; sheets = [];
  reviews = { stage: 'pending_sso', reviews: [{ clubId: 3, clubName: 'Chess', itemType: 'event', eventRequestId: 4, eventTitle: 'Open day', attendanceAudience: 'all_students', notes: [{ role: 'pr', action: 'approved', text: 'Fine' }], records: [record()] }] };
  window.MiuUI = {
    plainWords: value => String(value || '').replaceAll('_', ' '), attendanceEventRoleLabel: () => 'Attendee',
    openListDialog: (title, subtitle, list) => sheets.push({ title, subtitle, text: list.textContent }),
    createJsonClient: ({ defaults, fallbackMessage }) => async (url, options) => {
      const response = await fetch(url, { ...defaults, ...options });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || fallbackMessage);
      return payload;
    }
  };
  window.MiuSearch = { matchesSearch: (query, ...values) => !query || values.some(value => String(value || '').toLowerCase().includes(query)) };
  window.formatSiteTime = value => value || '';
  window.dashboardPanels = { show: id => document.getElementById(id).setAttribute('open', ''), showOverview() {} };
  delete window.siteStartup;
  window.fetch = async (url, init = {}) => {
    const path = String(url);
    if (init.method === 'POST') {
      const body = JSON.parse(init.body);
      sent.push({ path, body });
      return reply({ action: body.action, recordsUpdated: 1, nextStage: 'dean' });
    }
    if (path === '/api/club-auth/session') return reply({ authenticated: true, club: { role: 'sso' } });
    if (path === '/api/committee/attendance-reviews') return reply(reviews);
    if (path === '/api/committee/attendance-records?clubId=all') return reply([record(), record({ name: 'Ali', email: 'ali@x.test', clubName: 'Art', clubId: 5, eventTitle: 'Gallery', approvalStatus: 'approved' })]);
    return reply({ message: 'Not found' }, 404);
  };
});
afterEach(cleanup);
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
const $ = selector => document.querySelector(selector);
async function open() { render(<Body />); render(<App />); await settle(); }

test('attendance approvals: cards with notes; a reason is needed to reject; approving forwards and reloads', async () => {
  await open();
  await act(async () => { fireEvent.click($('#openAttendanceReviewBtn')); });
  await settle();
  const card = $('[data-attendance-review-list] .attendance-review-card');
  expect(card.querySelector('h3').textContent).toBe('Event · Open day');
  expect(card.querySelector('.attendance-review-meta').textContent).toBe('Chess · Open student attendance · 1 attendee');
  expect(card.querySelector('.attendance-review-notes').textContent).toBe('PR approval note: Fine');
  await act(async () => { fireEvent.click(card.querySelector('.attendance-review-reject')); });
  expect($('[data-attendance-review-message]').textContent).toBe('Add a short reason before rejecting this attendance list.');
  expect($('[data-attendance-review-message]').classList.contains('is-error')).toBe(true);
  fireEvent.click(card.querySelector('.attendance-review-sheet'));
  expect(sheets[0]).toMatchObject({ title: 'Attendance sheet', subtitle: 'Open day' });
  expect(sheets[0].text).toContain('Member · Chess');
  await act(async () => { fireEvent.click(card.querySelector('.attendance-review-approve')); });
  await settle();
  expect(sent[0]).toEqual({ path: '/api/committee/attendance-reviews/3/event/4/approve?audience=all_students', body: { action: 'approve' } });
  expect($('[data-attendance-review-message]').textContent).toBe('Approved all 1 attendance record(s). Sent to DEAN for review.');
});

test('attendance history: grouped by activity, searchable, and the reviewer\'s stage can approve', async () => {
  await open();
  await act(async () => { fireEvent.click($('#openCommitteeAttendanceBtn')); });
  await settle();
  const titles = () => [...document.querySelectorAll('#committeeAttendanceRecords .attendance-activity-card h3')].map(node => node.textContent);
  expect(titles()).toEqual(['Gallery', 'Open day']); // same date: by club name
  const [art, first] = document.querySelectorAll('#committeeAttendanceRecords .attendance-activity-card');
  expect(art.querySelector('.attendance-activity-status').textContent).toBe('Dean approved');
  expect(art.querySelector('.attendance-activity-approve')).toBeNull();
  expect(first.querySelector('.attendance-activity-status').textContent).toBe('Waiting for SSO');
  expect(first.querySelector('.attendance-activity-approve')).not.toBeNull();
  fireEvent.input($('#committeeAttendanceSearch'), { target: { value: 'ali' } });
  expect(titles()).toEqual(['Gallery']);
  fireEvent.input($('#committeeAttendanceSearch'), { target: { value: 'nobody' } });
  expect($('#committeeAttendanceRecords').textContent).toBe('No event or booth matches your search.');
  fireEvent.input($('#committeeAttendanceSearch'), { target: { value: '' } });
  await act(async () => { fireEvent.click($('#committeeAttendanceRecords .attendance-activity-approve')); });
  await settle();
  expect(sent[0]).toEqual({ path: '/api/committee/attendance-reviews/3/event/4/approve?audience=all_students', body: { action: 'approve' } });
  expect($('#committeeAttendanceFeedback').textContent).toBe('Approved 1 check-in; forwarded to DEAN.');
});
