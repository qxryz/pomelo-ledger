import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeEntries } from '../src/sync.mjs';

test('mergeEntries: 取较新的，远端删除的去掉', () => {
  const local = [{ id: 'e1', date: '2026-01-01', updatedAt: '1' }, { id: 'e2', date: '2026-01-02', updatedAt: '1' }];
  const remote = [{ id: 'e1', date: '2026-01-01', updatedAt: '2' }, { id: 'e2', deleted: true }, { id: 'e3', date: '2026-01-03', updatedAt: '1' }];
  assert.deepEqual(mergeEntries(local, remote).map(entry => [entry.id, entry.updatedAt]), [['e1', '2'], ['e3', '1']]);
});
