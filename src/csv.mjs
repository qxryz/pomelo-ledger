// CSV 导入导出。列：id,date,kind,category,amount,note
export const COLUMNS = ['id', 'date', 'kind', 'category', 'amount', 'note'];
const cells = entry => COLUMNS.map(column => entry[column] ?? '');

export function toCsv(entries) {
  const lines = [COLUMNS.join(',')];
  for (const entry of entries) lines.push(cells(entry).join(','));
  return lines.join('\n') + '\n';
}

/** 同样的列，输出成 JSON 数组（缺的字段不写）。 */
export function toJson(entries) {
  const rows = entries.map(entry => Object.fromEntries(COLUMNS.filter(column => entry[column] !== undefined).map(column => [column, entry[column]])));
  return JSON.stringify(rows, null, 2) + '\n';
}

/** 按 RFC 4180 切成一行一行的字段：引号里的逗号、换行、两个引号都认。 */
export function parseRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && source[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (!(row.length === 1 && row[0] === '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export function fromCsv(text) {
  const [header, ...rows] = parseRows(text);
  if (!header || header.join(',') !== COLUMNS.join(',')) throw new Error('CSV 表头不对，应该是 ' + COLUMNS.join(','));
  return rows.map(cells => {
    const entry = Object.fromEntries(COLUMNS.map((column, index) => [column, cells[index] ?? '']));
    entry.amount = Number(entry.amount);
    if (entry.note === '') delete entry.note;
    return entry;
  });
}
