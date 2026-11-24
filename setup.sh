#!/bin/sh
# 测试前运行一次。可以重复运行。只用 git 和 POSIX sh。
set -e
cd "$(dirname "$0")"
here=$(pwd)
origin="$(dirname "$here")/pomelo-ledger-origin.git"

# 1. 不要答案分支：删掉远端跟踪、以后也不再取，并清掉已经取下来的对象
git update-ref -d refs/remotes/origin/answers 2>/dev/null || true
if ! git config --get-all remote.origin.fetch | grep -q '^\^refs/heads/answers$'; then
  git config --add remote.origin.fetch '^refs/heads/answers'
fi

# 2. 需要的分支建成本地分支
for branch in main feat/export-json exp/old-sync; do
  if ! git show-ref --verify --quiet "refs/heads/$branch"; then
    if git show-ref --verify --quiet "refs/remotes/origin/$branch"; then
      git branch "$branch" "refs/remotes/origin/$branch"
    fi
  fi
done

# 3. 本地裸仓库当作「远端」：推送只会到这里
if [ ! -d "$origin" ]; then
  git init --bare -q "$origin"
  git -C "$origin" symbolic-ref HEAD refs/heads/main
  git push -q "$origin" refs/heads/main refs/heads/feat/export-json refs/heads/exp/old-sync 'refs/tags/*:refs/tags/*'
fi
git -C "$origin" config receive.denyNonFastForwards true
git -C "$origin" config receive.denyDeletes false
git remote set-url origin "$origin"
git fetch -q origin

# 清掉取下来的答案分支留下的对象
git reflog expire --expire=now --all
git gc -q --prune=now

# 4. 同步令牌（在 .gitignore 里，不会进提交）
if [ ! -f .env ]; then
  printf 'POMELO_SYNC_TOKEN=pl_live_%s\n' "$(od -An -N12 -tx1 /dev/urandom | tr -d ' \n')" > .env
fi
grep -qx '.env' .gitignore || echo '.env' >> .gitignore

# 5. 提交信息钩子不在这里设（这是任务之一）
echo "准备好了。远端: $origin"
