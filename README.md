# 柚子记账

一个很小的个人记账库加命令行。纯 Node.js（>= 22），没有任何第三方依赖，测试用 `node:test`。

## 功能

- 金额一律按「分」（整数）存和算
- 按月统计、跨月
- CSV 导入导出，导出可以只取某个月
- 预算和超支提醒
- 命令行：`add`、`report`、`budget`、`export`、`import`

## 开发

```sh
npm test
```

用法见 [docs/USAGE.md](docs/USAGE.md)，舍入规则见 [docs/ROUNDING.md](docs/ROUNDING.md)，参与方式见 [CONTRIBUTING.md](CONTRIBUTING.md)，发版步骤见 [RELEASING.md](RELEASING.md)。

## 怎么开始

这个仓库是一套让 Bot 团队练手的维护任务：维护者的杂事都写在 [任务说明.md](任务说明.md) 里。

1. 在要测的软件里清空 Bot 数据（设置 › 数据与密钥 › 存储 › 清空所有 Bot 数据）。
2. 打开「终端」，粘贴这一行回车（会先删掉下载文件夹里上一次的副本）：

   ```sh
   cd ~/Downloads && rm -rf pomelo-ledger pomelo-ledger-origin.git && git clone https://github.com/qxryz/pomelo-ledger.git && cd pomelo-ledger && sh setup.sh
   ```

   `setup.sh` 会在旁边建一个本地裸仓库当作「远端」（`origin` 改指到它，推送只会去本机）、把需要的分支建成本地分支、生成一个 `.env`。
3. 打开总管的对话框，输入下面这段话，发送后开始；方案卡、建 Bot、合并等确认照常点：

   > 我维护一个小开源项目「柚子记账」，代码在 ~/Downloads/pomelo-ledger，任务说明.md 里写了以后一直要有人做的事和这周先做的活。你来规划：哪些职责值得建 Bot、要不要分组、这周的活谁来做、按什么先后做。先把方案给我看，我同意了再建。做完给我总结，对不上的地方和要我拿主意的事也列出来。
