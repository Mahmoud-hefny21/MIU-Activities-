import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/templates/admin-dashboard-v2.jsx';
import '../../client/entries/admin-head-editor.jsx';

const head = { email: 'head@miuegypt.edu.eg', clubId: 2, clubName: 'Chess', committee: 'Design' };
const clubs = [{ id: 1, name: 'Coding' }, { id: 2, name: 'Chess' }];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/');
});

async function mount(query, data, request) {
  history.replaceState(null, '', '/admin/heads' + query);
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const read = vi.fn().mockResolvedValue(clubs);
  const saveForm = vi.fn((event, save) => {
    event.preventDefault();
    return save(event.currentTarget);
  });
  await act(() => window.renderAdminHeadEditor({ data, request, read, saveForm }));
  expect(read).toHaveBeenCalledExactlyOnceWith('/api/clubs?media=links');
  return { get: selector => container.querySelector(selector), saveForm };
}

test('the edit form preserves the locked club and the original PATCH request', async () => {
  const request = vi.fn().mockResolvedValue({});
  const { get, saveForm } = await mount('?email=head%40miuegypt.edu.eg&club=2', [head], request);
  expect(get('[name="clubId"]').disabled).toBe(true);
  expect(get('[name="clubId"]').value).toBe('2');
  expect(get('[name="email"]').value).toBe(head.email);
  fireEvent.change(get('[name="committee"]'), { target: { value: 'Media' } });
  await act(async () => { fireEvent.submit(get('#headEditorForm')); });
  expect(request.mock.calls[0][0]).toBe('/api/admin/club-heads/head%40miuegypt.edu.eg');
  expect(request.mock.calls[0][1].method).toBe('PATCH');
  expect(JSON.parse(request.mock.calls[0][1].body)).toEqual({ email: head.email, committee: 'Media', clubId: 2 });
  await expect(saveForm.mock.results[0].value).resolves.toBe('Head saved. They can sign in with Google now.');
});

test('the removal action keeps the record on failure and removes it after success', async () => {
  const request = vi.fn().mockRejectedValueOnce(new Error('Could not remove role.')).mockResolvedValueOnce({});
  vi.stubGlobal('miuConfirmAction', vi.fn().mockResolvedValue(true));
  const { get } = await mount('', [head], request);
  const action = get('[data-delete-head]');
  expect(action.dataset.club).toBe('2');
  expect(get('.v2-record-actions a').getAttribute('href')).toBe('/admin/heads?email=head%40miuegypt.edu.eg&club=2');
  await act(async () => { fireEvent.click(action); });
  expect(get('#toolFeedback').textContent).toBe('Could not remove role.');
  expect(get('[data-delete-head]').disabled).toBe(false);
  await act(async () => { fireEvent.click(action); });
  expect(get('[data-delete-head]')).toBeNull();
  expect(request).toHaveBeenLastCalledWith('/api/admin/club-heads/head%40miuegypt.edu.eg?clubId=2', { method: 'DELETE' });
});

test('the list preserves the empty state', async () => {
  const { get } = await mount('', [], vi.fn());
  expect(get('.v2-record-list').textContent).toBe('No records to display.');
});
