import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { loadLedger } from '../src/ledger.mjs';

test('空文件、不是 JSON 的文件都给出明白的错误', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'pl-err-'));
  for (const content of ['', 'not json', '[]']) {
    const file = path.join(dir, 'x.json');
    writeFileSync(file, content);
    assert.throws(() => loadLedger(file), /账本/);
  }
});
