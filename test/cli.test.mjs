import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const cli = new URL('../cli.mjs', import.meta.url).pathname;
const sample = new URL('../data/sample.json', import.meta.url).pathname;
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
const workDir = () => mkdtempSync(path.join(os.tmpdir(), 'pl-cli-'));

test('report: 单月', () => {
  const result = run('report', sample, '--month', '2026-02');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /2026-02 {2}收入 ¥8,500\.00 {2}支出 ¥392\.50 {2}结余 ¥8,107\.50 {2}\(6 笔\)/);
});

test('add 然后 report', () => {
  const dir = workDir();
  const file = path.join(dir, 'l.json');
  writeFileSync(file, '{"timezone":"Asia/Shanghai","entries":[]}');
  assert.equal(run('add', file, '--amount', '12.5', '--kind', 'expense', '--category', '餐饮', '--date', '2026-05-06T12:00:00+08:00').status, 0);
  const result = run('report', file, '--month', '2026-05');
  assert.match(result.stdout, /支出 ¥12\.50/);
});

test('budget: 打印每个分类的状态', () => {
  const result = run('budget', sample, '--month', '2026-02');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /餐饮 {2}已用 ¥163\.50 \/ 预算 ¥1,500\.00 {2}正常/);
});

test('export 到文件再 import', () => {
  const dir = workDir();
  const copy = path.join(dir, 'a.json');
  const target = path.join(dir, 'b.json');
  const csv = path.join(dir, 'a.csv');
  const plain = JSON.parse(readFileSync(sample, 'utf8'));
  plain.entries = plain.entries.filter(entry => entry.date < '2026-04');
  writeFileSync(copy, JSON.stringify(plain));
  writeFileSync(target, '{"timezone":"Asia/Shanghai","entries":[]}');
  assert.equal(run('export', copy, '--out', csv).status, 0);
  assert.match(readFileSync(csv, 'utf8'), /^id,date,kind,category,amount,note\n/);
  const imported = run('import', target, '--from', csv);
  assert.match(imported.stdout, /导入了 18 笔/);
});

test('不认识的命令打印用法', () => {
  const result = run('whatever', sample);
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /用法/);
});
