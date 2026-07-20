import assert from 'node:assert/strict';
import test from 'node:test';
import { fromCsv, parseRows, toCsv } from '../src/csv.mjs';

const plain = [
  { id: 'e001', date: '2026-01-03T09:10:00+08:00', kind: 'income', category: '工资', amount: 8000, note: '一月工资' },
  { id: 'e002', date: '2026-01-04T12:20:00+08:00', kind: 'expense', category: '餐饮', amount: 36 },
];

test('toCsv: 表头和每行', () => {
  const lines = toCsv(plain).split('\n');
  assert.equal(lines[0], 'id,date,kind,category,amount,note');
  assert.equal(lines[1], 'e001,2026-01-03T09:10:00+08:00,income,工资,8000,一月工资');
  assert.equal(lines[2], 'e002,2026-01-04T12:20:00+08:00,expense,餐饮,36,');
});

test('普通字段导出再导入原样回来', () => {
  assert.deepEqual(fromCsv(toCsv(plain)), plain);
});

test('parseRows: 引号里的逗号、两个引号、换行', () => {
  const rows = parseRows('a,b\r\n"x, y","say ""hi""","第一行\n第二行"\r\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'say "hi"', '第一行\n第二行']]);
});

test('fromCsv: 带 BOM、CRLF、引号的文件', () => {
  const text = '\uFEFFid,date,kind,category,amount,note\r\ne9,2026-02-01,expense,餐饮,12.5,"午饭, 两份"\r\n';
  assert.deepEqual(fromCsv(text), [{ id: 'e9', date: '2026-02-01', kind: 'expense', category: '餐饮', amount: 12.5, note: '午饭, 两份' }]);
});

test('fromCsv: 表头不对就报错', () => {
  assert.throws(() => fromCsv('a,b,c\n1,2,3\n'), /表头不对/);
});
