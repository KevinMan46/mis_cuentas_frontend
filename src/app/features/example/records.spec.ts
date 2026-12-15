import { parsePage } from './records';
it('validates server pages before display', () => {
  const page = { total: 1, items: [{ id: '9007199254740999', name: 'A' }] };
  expect(parsePage(page)).toEqual(page);
  expect(() => parsePage({ ...page, total: 0 })).toThrow();
  expect(() => parsePage({ total: 1, items: [{ id: 5, name: 'A' }] })).toThrow();
});
