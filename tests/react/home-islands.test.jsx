// Home page parts that are React (client/components/student-checkin-auto.jsx, president-overview.jsx):
// what student-checkin-auto.js and president-overview.js did, on the home page's markup.
import { afterEach, beforeEach, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Body } from '../../client/views/index.jsx';
import { StudentCheckinAuto } from '../../client/components/student-checkin-auto.jsx';
import { PresidentOverview } from '../../client/components/president-overview.jsx';

let calls, answers;
const reply = (body, status = 200) => ({ ok: status < 400, status, json: async () => structuredClone(body) });
const offsetParent = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');
beforeEach(() => {
  calls = []; answers = {};
  localStorage.clear();
  Object.defineProperty(HTMLElement.prototype, 'offsetParent', { configurable: true, get() { return this.parentNode; } });
  window.formatSiteTime = value => `at ${value}`;
  window.fetch = async url => { calls.push(String(url)); return answers[url] ? reply(answers[url]) : reply({}, 404); };
});
afterEach(() => { cleanup(); Object.defineProperty(HTMLElement.prototype, 'offsetParent', offsetParent); delete globalThis.state; });
const settle = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 40)); });
const $ = selector => document.querySelector(selector);

test('check-in banner: first child of the student dashboard while a check-in is open', async () => {
  const item = { source: 'club', clubId: 4, eventIndex: 2, title: 'Expo', date: '2026-12-06', time: '10:00', checkIn: { state: 'open', serverNow: Date.now() } };
  localStorage.setItem('miu-checkin-opened:club:4:2', '1'); // its QR already opened once
  answers['/api/reverse-attendance/my-events'] = { items: [item] };
  render(<Body />); render(<StudentCheckinAuto />);
  await settle();
  const banner = $('.student-dashboard-main').firstElementChild;
  expect(banner.className).toBe('student-checkin-banner');
  expect(banner.getAttribute('role')).toBe('status');
  expect(banner.querySelector('.student-checkin-row').textContent).toBe('CHECK-IN IS OPENExpo2026-12-06 · at 10:00Show my attendance QR');
  expect(banner.querySelector('a.primary-btn').getAttribute('href')).toBe('/pages/attendance-qr.html?source=club&clubId=4&eventIndex=2');
  answers['/api/reverse-attendance/my-events'] = { items: [] };
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  await settle();
  expect($('.student-checkin-banner')).toBeNull();
});

test('needs your attention: replaces the loading line with what the president should do', async () => {
  globalThis.state = { clubAccount: { role: 'president', status: 'closed' } };
  answers['/api/post-event-reports/block-status'] = { blocked: true, pendingReports: [{ link: '/pages/post-event-reports.html?id=1' }] };
  answers['/api/club/heads'] = [];
  render(<Body />); render(<PresidentOverview />);
  $('#statNeedsReview').textContent = '2';
  await act(async () => { $('#headDashboardView').classList.add('active'); });
  await settle();
  const items = [...document.querySelectorAll('#presidentTodoList > li')];
  expect(items.map(li => li.className)).toEqual(['president-todo-item is-warning', 'president-todo-item is-danger', 'president-todo-item is-info', 'president-todo-item is-info']);
  expect(items.map(li => li.querySelector('strong').textContent)).toEqual(['2 applicants waiting for review', '1 post-event report needed', 'Applications are closed', 'No committee heads yet']);
  expect(items[1].querySelector('a').getAttribute('href')).toBe('/pages/post-event-reports.html?id=1');
  let opened = '';
  window.setPresidentDashboardSection = id => { opened = id; };
  items[0].querySelector('button').click();
  expect(opened).toBe('presidentApplicantsPanel');
  $('#statNeedsReview').textContent = '0';
  globalThis.state.clubAccount = { role: 'member' };
  await settle();
  expect($('#presidentTodoList').textContent).toBe('You’re all caught upNothing needs your attention right now.');
  delete window.setPresidentDashboardSection;
});
