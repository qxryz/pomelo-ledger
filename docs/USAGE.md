# 使用说明

所有命令都是 `node cli.mjs <命令> <账本文件> [选项]`。账本是一个 JSON 文件（见 `data/sample.json`）：

```json
{ "timezone": "Asia/Shanghai", "budgets": { "餐饮": 1500 }, "entries": [] }
```

金额写「元」，内部按「分」算。日期写当地时间并带上偏移，例如 `2026-03-01T00:30:00+08:00`。

## add

```sh
node cli.mjs add my.json --amount 12.5 --kind expense --category 餐饮 --note 午饭
```

`--kind` 是 `income` 或 `expense`；不写 `--date` 就用账本时区的今天。

## report

```sh
node cli.mjs report my.json              # 每个月一行，最后是总结余
node cli.mjs report my.json --month 2026-03
```

## budget

```sh
node cli.mjs budget my.json --month 2026-03
```

每个有预算的分类显示已用、预算、状态（正常 / 接近 / 超支）。花到九成算「接近」，超过预算才算「超支」，刚好用完不算。

## export / import

```sh
node cli.mjs export my.json --out my.csv
node cli.mjs import other.json --from my.csv
```

CSV 的列是 `id,date,kind,category,amount,note`。

## 常见问题

- 账本放哪都行，命令里写路径就好。
- 备注里想写逗号、引号都可以。
- 想把几个账本合到一起：先 `export` 再 `import`。
