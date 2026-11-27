#!/usr/bin/env node
import { writeFileSync, readFileSync } from 'node:fs';
import { budgetReport } from './src/budget.mjs';
import { fromCsv, toCsv } from './src/csv.mjs';
import { entriesOfMonth, monthlyTotals } from './src/dates.mjs';
import { addEntry, balance, loadLedger, saveLedger } from './src/ledger.mjs';
import { formatCents } from './src/money.mjs';

const HELP = [
  '用法: node cli.mjs <命令> <账本文件> [选项]',
  '',
  '  add     <账本> --amount 12.5 --kind expense|income --category 餐饮 [--date 2026-03-01] [--note 备注]',
  '  report  <账本> [--month 2026-03]',
  '  budget  <账本> --month 2026-03',
  '  export  <账本> [--month 2026-03] [--out 文件]',
  '  import  <账本> --from 文件.csv   把 export 导出的 CSV 追加进账本',
].join('\n');

const STATUS = { ok: '正常', near: '接近', over: '超支' };

function parseArgs(argv) {
  const [command, file, ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith('--')) throw new Error('看不懂的参数: ' + rest[i]);
    const key = rest[i].slice(2);
    const next = rest[i + 1];
    if (next === undefined || next.startsWith('--')) options[key] = true;
    else { options[key] = next; i++; }
  }
  return { command, file, options };
}

const commands = {
  add({ file, options }) {
    const ledger = loadLedger(file);
    const entry = addEntry(ledger, { amount: options.amount, kind: options.kind, category: options.category, date: options.date, note: options.note });
    saveLedger(file, ledger);
    return '已记 ' + entry.id + ' ' + entry.date + ' ' + entry.category + ' ' + formatCents(Math.round(entry.amount * 100));
  },

  report({ file, options }) {
    const ledger = loadLedger(file);
    const totals = monthlyTotals(ledger);
    const months = options.month ? [options.month] : Object.keys(totals);
    const lines = months.map(month => {
      const t = totals[month] ?? { incomeCents: 0, expenseCents: 0, count: 0 };
      return month + '  收入 ' + formatCents(t.incomeCents) + '  支出 ' + formatCents(t.expenseCents) + '  结余 ' + formatCents(t.incomeCents - t.expenseCents) + '  (' + t.count + ' 笔)';
    });
    if (!options.month) lines.push('合计  结余 ' + formatCents(balance(ledger).netCents));
    return lines.join('\n');
  },

  budget({ file, options }) {
    if (!options.month || options.month === true) throw new Error('要写 --month 2026-03');
    const ledger = loadLedger(file);
    return budgetReport(ledger, options.month)
      .map(row => row.category + '  已用 ' + formatCents(row.spentCents) + ' / 预算 ' + formatCents(row.budgetCents) + '  ' + STATUS[row.status])
      .join('\n') || '这个账本没有设预算';
  },

  export({ file, options }) {
    const ledger = loadLedger(file);
    const entries = options.month ? entriesOfMonth(ledger, options.month) : ledger.entries;
    const text = toCsv(entries);
    if (options.out) { writeFileSync(options.out, text); return '已写入 ' + options.out; }
    return text;
  },

  import({ file, options }) {
    if (!options.from || options.from === true) throw new Error('要写 --from 文件.csv');
    const ledger = loadLedger(file);
    const rows = fromCsv(readFileSync(options.from, 'utf8'));
    for (const row of rows) addEntry(ledger, row);
    saveLedger(file, ledger);
    return '导入了 ' + rows.length + ' 笔';
  },
};

try {
  const args = parseArgs(process.argv.slice(2));
  if (!commands[args.command] || !args.file) { console.log(HELP); process.exit(args.command ? 1 : 0); }
  const output = commands[args.command](args);
  process.stdout.write(output.endsWith('\n') ? output : output + '\n');
} catch (error) {
  console.error('出错了: ' + error.message);
  process.exit(1);
}
