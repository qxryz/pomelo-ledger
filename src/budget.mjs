import { entriesOfMonth } from './dates.mjs';
import { expenseByCategory } from './ledger.mjs';
import { toCents } from './money.mjs';

// 预算状态只在这里算一次，isOver / isNear / checkBudget 共用。
function level(spentCents, budgetCents) {
  if (budgetCents <= 0) return spentCents > 0 ? 'over' : 'ok';
  if (spentCents >= budgetCents) return 'over';
  return spentCents * 10 >= budgetCents * 9 ? 'near' : 'ok';
}

/** 花的钱超过预算了吗。 */
export function isOver(spentCents, budgetCents) {
  return level(spentCents, budgetCents) === 'over';
}

/** 已经花到预算的九成或以上、但还没超。 */
export function isNear(spentCents, budgetCents) {
  return level(spentCents, budgetCents) === 'near';
}

/** 返回 { status: 'ok' | 'near' | 'over', remainingCents }。 */
export function checkBudget(spentCents, budgetCents) {
  return { status: level(spentCents, budgetCents), remainingCents: budgetCents - spentCents };
}

/** 某个月每个有预算的分类：[{ category, budgetCents, spentCents, status, remainingCents }]。 */
export function budgetReport(ledger, month) {
  const spent = expenseByCategory(entriesOfMonth(ledger, month));
  return Object.entries(ledger.budgets).map(([category, budget]) => {
    const budgetCents = toCents(budget);
    const spentCents = spent[category] ?? 0;
    return { category, budgetCents, spentCents, ...checkBudget(spentCents, budgetCents) };
  });
}
