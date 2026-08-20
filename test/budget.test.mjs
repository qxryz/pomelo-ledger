import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { budgetReport, checkBudget, isNear, isOver } from '../src/budget.mjs';

const sample = JSON.parse(readFileSync(new URL('../data/sample.json', import.meta.url), 'utf8'));

test('isOver: 超过预算就是超支', () => {
  assert.equal(isOver(10001, 10000), true);
  assert.equal(isOver(5000, 10000), false);
});

test('isOver: 刚好用完预算，不算超支', () => {
  assert.equal(isOver(10000, 10000), false);
});

test('isNear: 花到九成算接近', () => {
  assert.equal(isNear(9000, 10000), true);
  assert.equal(isNear(8999, 10000), false);
  assert.equal(isNear(10001, 10000), false);
});

test('checkBudget: 三种状态和剩余', () => {
  assert.deepEqual(checkBudget(2000, 10000), { status: 'ok', remainingCents: 8000 });
  assert.deepEqual(checkBudget(9500, 10000), { status: 'near', remainingCents: 500 });
  assert.deepEqual(checkBudget(12000, 10000), { status: 'over', remainingCents: -2000 });
});

test('budgetReport: 二月每个分类', () => {
  const rows = budgetReport(sample, '2026-02');
  assert.deepEqual(rows.map(row => [row.category, row.spentCents, row.status]), [['餐饮', 16350, 'ok'], ['交通', 3000, 'ok'], ['娱乐', 19900, 'ok']]);
});
