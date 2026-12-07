import { act, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/views/index.jsx';
import { initializeMemberRoster, loadClubMembers } from '../../client/components/member-roster-controls.jsx';

afterEach(() => vi.unstubAllGlobals());

test('club member roster keeps search, badge edits, removal feedback and interview intake', async () => {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const get = id => container.querySelector('#' + id);
  const list = get('clubMemberList');
  const member = { id: 7, name: 'Test Member', email: 'student@example.test', committee: 'Media', position: 'Writer', memberType: 'new' };
  const response = { members: [member], committees: ['Media', 'Design'], badges: ['Writer'], totalCount: 5, canManage: true };
  const ok = data => ({ ok: true, json: async () => data });
  const fetch = vi.fn()
    .mockResolvedValueOnce(ok(response))
    .mockResolvedValueOnce(ok({ sections: [{ title: 'Intake', questions: [{ key: 'why', label: 'Why?', type: 'textarea', required: true }] }] }))
    .mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Badge unavailable' }) })
    .mockResolvedValueOnce(ok({ member: { ...member, position: 'Editor', committee: 'Design' } }))
    .mockResolvedValueOnce(ok(response))
    .mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Removal unavailable' }) })
    .mockResolvedValueOnce(ok({ deleted: true }))
    .mockResolvedValueOnce(ok({ ...response, members: [], committees: [], totalCount: 0 }));
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('state', { clubAccount: { role: 'president' } });
  get('memberManagerDialog').showModal = vi.fn(() => { get('memberManagerDialog').open = true; });
  initializeMemberRoster();
  await act(() => loadClubMembers(true));
  expect(get('memberRosterCount').textContent).toBe('1 listed \u00b7 5 total club members');
  expect(list.querySelector('.member-type-pill').textContent).toBe('Media committee');
  expect(list.querySelector('.member-roster-card p').textContent).toBe('Writer');

  fireEvent.input(get('memberSearchInput'), { target: { value: 'missing' } });
  expect(list.querySelector('article').hidden).toBe(true);
  expect(get('memberSearchStatus').textContent).toContain('No members match');
  fireEvent.keyDown(get('memberSearchInput'), { key: 'Escape' });
  expect(list.querySelector('article').hidden).toBe(false);

  await act(async () => { fireEvent.click(get('openMemberManagerBtn')); });
  expect(get('memberManagerDialog').showModal).toHaveBeenCalled();
  expect(get('directMemberInterviewQuestions').querySelector('textarea').required).toBe(true);

  fireEvent.click(list.querySelector('.secondary-btn'));
  let form = list.querySelector('form');
  expect(document.activeElement.name).toBe('position');
  // Opening the editor focuses the field but keeps the badge list closed until the person asks for it.
  expect(form.querySelector('.badge-combobox-menu')).toBeNull();
  fireEvent.click(form.elements.position);
  expect([...form.querySelectorAll('.badge-combobox-option')].map(option => option.textContent)).toEqual(['Writer', 'Member']);
  fireEvent.keyDown(form.elements.position, { key: 'Escape' });
  fireEvent.change(form.elements.committee, { target: { value: 'Design' } });
  fireEvent.change(form.elements.position, { target: { value: 'Editor' } });
  await act(async () => { fireEvent.submit(form); });
  expect(form.querySelector('.member-role-edit-error').textContent).toBe('Badge unavailable');
  expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ position: 'Editor', committee: 'Design' });
  await act(async () => { fireEvent.submit(form); });
  expect(list.querySelector('.member-role-edit-form')).toBeNull();

  fireEvent.click(list.querySelector('.delete-btn'));
  form = list.querySelector('form');
  expect(document.activeElement.textContent).toBe('Cancel');
  await act(async () => { fireEvent.submit(form); });
  expect(form.querySelector('[role=alert]').textContent).toBe('Removal unavailable');
  await act(async () => { fireEvent.submit(form); });
  expect(list.textContent).toBe('No members yet. Add a member with their MIU email.');
  expect(fetch.mock.calls.map(([url, options]) => [url, options?.method || 'GET'])).toEqual([
    ['/api/club/members', 'GET'], ['/api/club/interview-form', 'GET'], ['/api/club/members/7', 'PATCH'],
    ['/api/club/members/7', 'PATCH'], ['/api/club/members', 'GET'], ['/api/club/members/7', 'DELETE'],
    ['/api/club/members/7', 'DELETE'], ['/api/club/members', 'GET']
  ]);
});
