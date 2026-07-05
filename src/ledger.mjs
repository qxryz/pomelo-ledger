import { readFileSync, writeFileSync } from 'node:fs';
import { sumCents, toCents } from './money.mjs';

export function emptyLedger(timezone = 'Asia/Shanghai') {
  return { timezone, budgets: {}, entries: [] };
}

export function loadLedger(file) {
  let ledger;
  try {
    ledger = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error('读不了账本 ' + file + ': ' + error.message);
  }
  if (!ledger || typeof ledger !== 'object' || !Array.isArray(ledger.entries)) throw new Error('账本格式不对: ' + file);
  ledger.timezone ??= 'Asia/Shanghai';
  ledger.budgets ??= {};
  return ledger;
}

export function saveLedger(file, ledger) {
  writeFileSync(file, JSON.stringify(ledger, null, 2) + '\n');
}

/** 当地（账本时区）今天的日期，"2026-03-01"。 */
function today(ledger) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: ledger.timezone }).format(new Date());
}

/** 加一笔账。input: { amount, kind, category, date?, note? }。返回加进去的那条。 */
export function addEntry(ledger, input) {
  if (!['income', 'expense'].includes(input.kind)) throw new RangeError('kind 只能是 income 或 expense');
  if (!input.category) throw new RangeError('要写分类');
  if (toCents(input.amount) <= 0) throw new RangeError('金额要大于 0');
  const next = ledger.entries.reduce((max, entry) => Math.max(max, Number(String(entry.id).slice(1)) || 0), 0) + 1;
  const entry = {
    id: 'e' + String(next).padStart(3, '0'),
    date: input.date ?? today(ledger),
    kind: input.kind,
    category: input.category,
    amount: Number(input.amount),
    ...(input.note ? { note: input.note } : {}),
  };
  ledger.entries.push(entry);
  return entry;
}

/** 总收入、总支出、结余（分）。 */
export function balance(ledger) {
  const incomeCents = sumCents(ledger.entries.filter(entry => entry.kind === 'income').map(entry => entry.amount));
  const expenseCents = sumCents(ledger.entries.filter(entry => entry.kind === 'expense').map(entry => entry.amount));
  return { incomeCents, expenseCents, netCents: incomeCents - expenseCents };
}

/** 按分类合计支出（分）。 */
export function expenseByCategory(entries) {
  const totals = {};
  for (const entry of entries.filter(item => item.kind === 'expense')) (totals[entry.category] ??= []).push(entry.amount);
  return Object.fromEntries(Object.entries(totals).map(([category, amounts]) => [category, sumCents(amounts)]));
}
