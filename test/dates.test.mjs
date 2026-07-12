import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { entriesOfMonth, monthOf, monthlyTotals } from '../src/dates.mjs';

const sample = JSON.parse(readFileSync(new URL('../data/sample.json', import.meta.url), 'utf8'));

test('monthOf: 月中的账记在当月', () => {
  assert.equal(monthOf({ date: '2026-01-15T12:00:00+08:00' }), '2026-01');
  assert.equal(monthOf({ date: '2026-11-20T12:00:00+08:00' }), '2026-11');
});

test('monthOf: 日期不对就报错', () => {
  assert.throws(() => monthOf({ date: '昨天' }), RangeError);
});

test('monthlyTotals: 一月和二月的合计', () => {
  const totals = monthlyTotals(sample);
  assert.deepEqual(totals['2026-01'], { incomeCents: 800000, expenseCents: 28280, count: 6 });
  assert.deepEqual(totals['2026-02'], { incomeCents: 850000, expenseCents: 39250, count: 6 });
});

test('monthlyTotals: 月份从早到晚', () => {
  const months = Object.keys(monthlyTotals(sample));
  assert.deepEqual(months, [...months].sort());
});

test('entriesOfMonth: 只取那个月的', () => {
  const list = entriesOfMonth(sample, '2026-02');
  assert.equal(list.length, 6);
  assert.ok(list.every(entry => entry.date.startsWith('2026-02')));
});
