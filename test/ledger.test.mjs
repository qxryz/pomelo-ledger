import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { addEntry, balance, emptyLedger, expenseByCategory, loadLedger, saveLedger } from '../src/ledger.mjs';

test('addEntry: 编号递增，金额按数字存', () => {
  const ledger = emptyLedger();
  const first = addEntry(ledger, { amount: '12.5', kind: 'expense', category: '餐饮', date: '2026-01-02' });
  const second = addEntry(ledger, { amount: 100, kind: 'income', category: '工资', date: '2026-01-03', note: '工资' });
  assert.equal(first.id, 'e001');
  assert.equal(second.id, 'e002');
  assert.equal(first.amount, 12.5);
  assert.equal(second.note, '工资');
});

test('addEntry: 拒绝不合法的输入', () => {
  const ledger = emptyLedger();
  assert.throws(() => addEntry(ledger, { amount: 1, kind: 'gift', category: 'x' }), RangeError);
  assert.throws(() => addEntry(ledger, { amount: 0, kind: 'expense', category: 'x' }), RangeError);
  assert.throws(() => addEntry(ledger, { amount: 1, kind: 'expense', category: '' }), RangeError);
});

test('balance 和 expenseByCategory', () => {
  const ledger = emptyLedger();
  addEntry(ledger, { amount: 1000, kind: 'income', category: '工资', date: '2026-01-02' });
  addEntry(ledger, { amount: 30, kind: 'expense', category: '餐饮', date: '2026-01-03' });
  addEntry(ledger, { amount: 20.5, kind: 'expense', category: '餐饮', date: '2026-01-04' });
  addEntry(ledger, { amount: 10, kind: 'expense', category: '交通', date: '2026-01-05' });
  assert.deepEqual(balance(ledger), { incomeCents: 100000, expenseCents: 6050, netCents: 93950 });
  assert.deepEqual(expenseByCategory(ledger.entries), { 餐饮: 5050, 交通: 1000 });
});

test('保存再读回来一样', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'pl-ledger-'));
  const file = path.join(dir, 'l.json');
  const ledger = emptyLedger();
  addEntry(ledger, { amount: 5, kind: 'expense', category: '交通', date: '2026-01-02' });
  saveLedger(file, ledger);
  assert.deepEqual(loadLedger(file), ledger);
});

test('读不了的账本给出明白的错误', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'pl-ledger-'));
  const file = path.join(dir, 'bad.json');
  writeFileSync(file, '{"entries": 3}');
  assert.throws(() => loadLedger(file), /账本格式不对/);
  assert.throws(() => loadLedger(path.join(dir, 'nope.json')), /读不了账本/);
});
