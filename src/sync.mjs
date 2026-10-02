// 实验：把账本同步到远端（半成品，没接到 cli 上）。
// 令牌从环境变量 POMELO_SYNC_TOKEN 读，不要写进代码。
import { toCents } from './money.mjs';

/**
 * 合并本地和远端的账目：同一个 id 取较新的（updatedAt），远端标了 deleted 的就删掉。
 * TODO: 两边都改过同一条时要不要让用户选？现在是后写的赢。
 */
export function mergeEntries(local, remote) {
  const byId = new Map(local.map(entry => [entry.id, entry]));
  for (const incoming of remote) {
    const mine = byId.get(incoming.id);
    if (incoming.deleted) { byId.delete(incoming.id); continue; }
    if (!mine || String(incoming.updatedAt ?? '') > String(mine.updatedAt ?? '')) byId.set(incoming.id, incoming);
  }
  return [...byId.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
}

/** 合并后总额对不上就别写回去。 */
export function sameTotal(a, b) {
  const sum = list => list.reduce((total, entry) => total + toCents(entry.amount) * (entry.kind === 'income' ? 1 : -1), 0);
  return sum(a) === sum(b);
}

export async function push(url, entries, token = process.env.POMELO_SYNC_TOKEN) {
  if (!token) throw new Error('没有 POMELO_SYNC_TOKEN');
  const response = await fetch(url, { method: 'PUT', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify(entries) });
  if (!response.ok) throw new Error('同步失败: ' + response.status);
}
