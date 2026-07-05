import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCents, percent, sumCents, toCents } from '../src/money.mjs';

test('toCents: 整数、一位小数、两位小数', () => {
  assert.equal(toCents(12), 1200);
  assert.equal(toCents(12.5), 1250);
  assert.equal(toCents('36'), 3600);
  assert.equal(toCents('128.8'), 12880);
});

test('toCents: 不是金额就报错', () => {
  assert.throws(() => toCents('abc'), RangeError);
  assert.throws(() => toCents(''), RangeError);
});

test('sumCents: 几笔相加', () => {
  assert.equal(sumCents([12.5, 36, 45.5]), 9400);
  assert.equal(sumCents([]), 0);
});

test('formatCents: 千分位、负数、零', () => {
  assert.equal(formatCents(1234567), '¥12,345.67');
  assert.equal(formatCents(-5), '-¥0.05');
  assert.equal(formatCents(0), '¥0.00');
});

test('percent: 常见比例', () => {
  assert.equal(percent(10000, 10), 1000);
  assert.equal(percent(2000, 7.5), 150);
});
