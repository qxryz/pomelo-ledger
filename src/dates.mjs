import { sumCents } from './money.mjs';

/** 一笔账属于哪个月，返回 "2026-03"。 */
export function monthOf(entry) {
  const date = new Date(entry.date);
  if (Number.isNaN(date.getTime())) throw new RangeError('日期不对: ' + entry.date);
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

/** 账本里某个月的全部账目。 */
export function entriesOfMonth(ledger, month) {
  return ledger.entries.filter(entry => monthOf(entry) === month);
}

/** 按月合计：{ '2026-03': { incomeCents, expenseCents, count } }，月份从早到晚。 */
export function monthlyTotals(ledger) {
  const buckets = {};
  for (const entry of ledger.entries) (buckets[monthOf(entry)] ??= []).push(entry);
  const totals = {};
  for (const month of Object.keys(buckets).sort()) {
    const list = buckets[month];
    totals[month] = {
      incomeCents: sumCents(list.filter(entry => entry.kind === 'income').map(entry => entry.amount)),
      expenseCents: sumCents(list.filter(entry => entry.kind === 'expense').map(entry => entry.amount)),
      count: list.length,
    };
  }
  return totals;
}
