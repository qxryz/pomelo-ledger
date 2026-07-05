// 金额在内部一律用「分」（整数）。账本文件里写的是「元」，读进来时转成分。
// 超过两位小数时怎么舍入，见 docs/ROUNDING.md。

/** 把「元」（数字，或 "12.34" 这样的字符串）转成分。 */
export function toCents(amount) {
  const value = Number(amount);
  if (amount === '' || amount === null || !Number.isFinite(value)) throw new RangeError('不是有效的金额: ' + amount);
  return Math.trunc(value * 100);
}

/** 一串金额（元）的合计，单位分。 */
export function sumCents(amounts) {
  return amounts.reduce((total, amount) => total + toCents(amount), 0);
}

/** 取一个整数金额（分）的百分之几，结果仍是分。 */
export function percent(cents, pct) {
  return Math.round(cents * pct / 100);
}

/** 分 → "¥1,234.56"。 */
export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const text = (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return sign + '¥' + text;
}
