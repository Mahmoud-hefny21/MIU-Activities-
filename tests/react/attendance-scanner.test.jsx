// Bug #14: "Validate scanned code" on the scanner must always respond and send typed codes to the server.
import { afterEach, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Scanner } from '../../client/components/reverse-attendance.jsx';

afterEach(cleanup);

const reply = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const event = { source: 'club', clubId: 1, eventIndex: 3, eventRequestId: 2, title: 'Workshop', date: '2099-01-01', time: '10:00', logoLabel: 'Utopia' };
const $ = selector => document.querySelector(selector);

async function page(fetcher) {
  window.fetch = fetcher;
  await act(async () => { render(<Scanner />); });
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
  const textarea = $('[data-ra-manual] textarea');
  return {
    type: value => fireEvent.change(textarea, { target: { value } }),
    submit: () => act(async () => { fireEvent.submit($('[data-ra-manual]')); await new Promise(resolve => setTimeout(resolve, 20)); }),
    textarea, result: () => $('[data-ra-result]'), status: () => $('[data-ra-status]').textContent, button: () => $('[data-ra-manual] button')
  };
}

test('with no assigned event the button explains why instead of doing nothing', async () => {
  const calls = [];
  const ui = await page(async url => { calls.push(url); return reply({ items: [] }); });
  ui.type('ra1.abc.def.ghi');
  await ui.submit();
  expect(ui.result().hidden).toBe(false);
  expect(ui.result().dataset.color).toBe('red');
  expect(ui.status()).toMatch(/Choose an assigned event first/);
  expect(calls.some(url => url.includes('/scan'))).toBe(false);
  expect(ui.textarea.value).toBe('ra1.abc.def.ghi');
});

test('a pasted code is cleaned, sent to the server for the selected event, and the verdict is shown', async () => {
  const calls = [];
  const ui = await page(async (url, options = {}) => {
    calls.push([url, options.body]);
    if (url.endsWith('/managed-events')) return reply({ items: [event] });
    if (url.includes('/scan')) return reply({ result: 'recorded', savedToDatabase: true, color: 'green', message: 'Checked in.' });
    return reply({ state: 'open', serverNow: Date.now(), settings: {}, registrationCount: 1, attendanceCount: 0, title: 'Workshop' });
  });
  ui.type('  ra1.abc\n.def .ghi  ');
  await ui.submit();
  const scan = calls.find(([url]) => url.includes('/scan'));
  expect(scan[0]).toBe('/api/reverse-attendance/club/1/3/scan?eventRequestId=2');
  expect(JSON.parse(scan[1])).toEqual({ token: 'ra1.abc.def.ghi' });
  expect(ui.result().dataset.color).toBe('green');
  expect(ui.textarea.value).toBe('');
  expect(ui.button().disabled).toBe(false);
  expect(ui.button().textContent).toBe('Validate scanned code');
});

test('an invalid code shows the server message; the same code can be re-sent at once; empty input is refused', async () => {
  let scans = 0;
  const ui = await page(async url => {
    if (url.endsWith('/managed-events')) return reply({ items: [event] });
    if (url.includes('/scan')) { scans++; return reply({ code: 'INVALID_QR', message: 'Invalid attendance QR code.' }, 422); }
    return reply({ state: 'open', serverNow: Date.now(), settings: {} });
  });
  ui.type('TEST TEST TEST');
  await ui.submit();
  expect(ui.result().dataset.color).toBe('red');
  expect(ui.status()).toBe('Invalid attendance QR code.');
  ui.type('TEST TEST TEST');
  await ui.submit();
  expect(scans).toBe(2);
  ui.type('   ');
  await ui.submit();
  expect(scans).toBe(2);
  expect(ui.result().textContent).toMatch(/Paste the scanned attendance code first/);
});
