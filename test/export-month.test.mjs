import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const cli = new URL('../cli.mjs', import.meta.url).pathname;
const sample = new URL('../data/sample.json', import.meta.url).pathname;

test('export --month: 只导出那个月（二月 6 笔）', () => {
  const result = spawnSync(process.execPath, [cli, 'export', sample, '--month', '2026-02'], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  const lines = result.stdout.trim().split('\n');
  assert.equal(lines.length, 7);
  assert.ok(lines.slice(1).every(line => line.split(',')[1].startsWith('2026-02')));
});
