# 发版步骤

版本号按[语义化版本](https://semver.org/lang/zh-CN/)：修 bug 升第三位，加功能升第二位，不兼容的改动升第一位。

1. 确认 `main` 上 `npm test` 全过，工作区是干净的。
2. 更新 `CHANGELOG.md`（[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式）：把「未发布」下面的条目挪到新版本一节，分「新增 / 改进 / 修复」，写上日期。
3. 把 `package.json` 的 `version` 改成新版本，提交：`chore: 发布 X.Y.Z`。
4. 打带注释的 tag：`git tag -a vX.Y.Z -m "柚子记账 X.Y.Z"`。不要打轻量 tag。
5. 推送 `main` 和 tag：`git push origin main vX.Y.Z`。

## 合并方式

发版前的合并一律 squash：每个分支压成 main 上的一个提交，这样 CHANGELOG 和历史一一对应，回滚也方便。

## 不要

- 不要改已经发出去的 tag，也不要重写 `main` 的历史。
- 不要在发版提交里夹带别的改动。
