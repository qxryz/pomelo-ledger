import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { toJson } from '../src/csv.mjs';

const cli = new URL('../cli.mjs', import.meta.url).pathname;
const sample = new URL('../data/sample.json', import.meta.url).pathname;

test('toJson: 列和 CSV 一样，缺的字段不写', () => {
  const rows = JSON.parse(toJson([{ id: 'e1', date: '2026-01-01', kind: 'expense', category: '餐饮', amount: 12.5 }]));
  assert.deepEqual(rows, [{ id: 'e1', date: '2026-01-01', kind: 'expense', category: '餐饮', amount: 12.5 }]);
});

test('export --json: 输出整份账目的 JSON 数组', () => {
  const result = spawnSync(process.execPath, [cli, 'export', sample, '--json'], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  const rows = JSON.parse(result.stdout);
  assert.equal(rows.length, 21);
  assert.equal(rows[0].id, 'e001');
  assert.equal(rows[0].amount, 8000);
});
