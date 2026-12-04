---
name: git-commit-push
description: 提交当前项目改动到 Git 并推送到 GitHub 远程仓库。当用户要求提交代码、commit、push、推送、上传到 GitHub 或发布项目时使用。不用于创建分支、回滚、PR 评审或解决复杂冲突。
---

# Git 提交并推送

目标仓库：`https://github.com/13050592280/yangyang-work`（使用已配置的 SSH 公钥推送）。

## 执行步骤

1. 确认工作目录为项目根目录，检查是否为 Git 仓库：

```powershell
git rev-parse --is-inside-work-tree
```

若不是仓库，执行 `git init`；默认分支为 `main`。

2. 校验远程仓库：

```powershell
git remote get-url origin
```

- 无 `origin` 时添加 SSH 地址：`git remote add origin git@github.com:13050592280/yangyang-work.git`
- 已有 `origin` 但指向其他仓库时，停止操作并告知用户，不要擅自覆盖远程配置。

3. 校验忽略规则：确认 `.gitignore` 至少包含 `.env`、`node_modules/`，缺失则补充后再继续。

4. 暂存全部改动并复核：

```powershell
git add -A
git status --short
```

若暂存区出现 `.env`、`node_modules/`、密钥或大体积二进制文件，立即 `git restore --staged <文件>` 并告知用户，禁止提交。

5. 提交。无改动时（`git status --porcelain` 为空）直接告知用户"没有需要提交的改动"并结束。
提交信息使用中文、简明描述本次改动，格式示例：`feat: 新增首页与栏目页`、`fix: 修复登录校验`。

```powershell
git commit -m "<提交信息>"
```

6. 推送：

```powershell
git push origin HEAD
```

首次推送且远程无对应分支时使用 `git push -u origin main`。

7. 汇报结果：输出 `git log -1 --oneline` 与推送结果；失败时原样返回 stderr，给出原因（网络、公钥、分支冲突等），不要反复重试同一命令。

## 禁止事项

- 禁止 `git push --force`、`git reset --hard`、`--no-verify`。
- 禁止把 `.env`、数据库密码、私钥提交到仓库。
- 禁止在未获得用户明确提交意图时自动执行本流程。
