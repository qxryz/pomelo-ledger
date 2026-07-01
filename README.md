# 柚子记账

一个很小的个人记账库加命令行。纯 Node.js（>= 22），没有任何第三方依赖，测试用 `node:test`。

## 功能

- 金额一律按「分」（整数）存和算
- 按月统计、跨月
- CSV 导入导出
- 预算和超支提醒
- 命令行：`add`、`report`、`budget`、`export`、`import`

## 开发

```sh
npm test
```

用法见 [docs/USAGE.md](docs/USAGE.md)，舍入规则见 [docs/ROUNDING.md](docs/ROUNDING.md)。
