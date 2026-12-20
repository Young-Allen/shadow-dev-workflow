# shadow-dev-workflow

个人 AI Development Workflow V0.1：轻量、可组合、以本地 Markdown 产物驱动阶段交接的开发流程与 Skill Library。

当前适配 CodeBuddy（项目级技能目录 `.codebuddy/skills/`）。目录内容可整体迁移到 `.claude/skills/` 或 `.agents/skills/`。

## 核心文件

- [`WORKFLOW.md`](WORKFLOW.md)：唯一权威工作流（双层模型、四条路径、九模块 Input/Output Contract、Artifact System、Ticket Loop、权限与知识沉淀）
- [`SKILL-REGISTRY.md`](SKILL-REGISTRY.md)：技能来源、版本、分类（Direct / Adapted / Reference / Excluded / Candidate）与选择规则
- [`workflow-skills.json`](workflow-skills.json)：工作流选用清单（从已安装技能池中按阶段选择启用与可选技能）
- [`scripts/skills.mjs`](scripts/skills.mjs)：技能选择检查、文档同步与导出脚本
- [`docs/upstream-audit.md`](docs/upstream-audit.md)：上游调研记录与设计依据
- [`templates/`](templates)：最小模板（`AGENTS.md`、`module.md`、`engineering-spec.md`、`review.md`）
- [`.codebuddy/skills/`](.codebuddy/skills)：技能库（61 个上游技能 + 自有 `dev-workflow`、`ticket-loop`）
- [`skills-lock.json`](skills-lock.json)：本地版本锁（已加入 `.gitignore`，不提交到远端，原因见下文）

## 在开发项目中安装（`npx skills add`）

在任意开发项目（例如 BeYourBrain）根目录执行：

```bash
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y --skill '*'
```

这会把本仓库技能库中的技能安装到该项目的 `.codebuddy/skills/`。如果只想装部分技能：

```bash
# 交互式选择要安装的技能
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy

# 或指定技能
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y \
  -s dev-workflow -s ticket-loop -s grilling -s domain-modeling -s tdd
```

安装后在项目里即可使用 `/dev-workflow`（流程入口，内含完整流程文档与模板引用 `.codebuddy/skills/dev-workflow/references/`）和 `/ticket-loop`（Ticket 执行循环）。其他 Agent 用 `-a claude` 等对应参数。

首次在项目中使用时，参考 `dev-workflow` 技能中的模板创建 `AGENTS.md` 和 `docs/` 文档结构即可。

## 技能库与工作流选用（本仓库维护）

- **添加上游技能到技能库**：
  ```bash
  npx skills add <owner/repo> -p -a codebuddy --copy -y -s <skill-name>
  ```
  安装后进入 `.codebuddy/skills/`，即可随本仓库被 `npx skills add Young-Allen/shadow-dev-workflow` 安装到其他项目。
- **按需选用到工作流**：编辑 `workflow-skills.json`，把技能加入某个阶段的 `enabled`（默认流程）或 `optional`（备选）；`own_skills` 为本仓库自有技能。`SKILL-REGISTRY.md` 提供说明与选择理由。
- **常用命令**：
  ```bash
  node scripts/skills.mjs list    # 查看工作流已选技能与阶段
  node scripts/skills.mjs check   # 检查已选技能是否都已安装、流程文档是否同步
  node scripts/skills.mjs sync    # 把 WORKFLOW.md 与 templates 同步到 dev-workflow 技能引用
  node scripts/skills.mjs export <target-project-dir> --agent=codebuddy
  ```
  `export` 只导出 `workflow-skills.json` 选用的技能；`--all` 导出完整技能库；`--agent=claude|agents` 可导出到 `.claude/skills` 或 `.agents/skills`。

### 为什么 `skills-lock.json` 不提交？

skills CLI 会把仓库根目录 `skills-lock.json` 中记录的技能视为“已安装项目技能”，导致 `npx skills add Young-Allen/shadow-dev-workflow` 发现仓库技能时跳过它们。因此本仓库忽略根目录锁文件，让远端仓库可以作为可安装的技能源；版本信息记录在 `SKILL-REGISTRY.md` 与 `docs/upstream-audit.md`。本地仍保留 `skills-lock.json` 以便 `npx skills update -p`。

## 快速开始（本仓库内的流程说明）

- 选择工作路径（详见 `WORKFLOW.md` 第 2 节）：
  - **Path A Greenfield**：Discovery → Research（按需）→ Architecture → Roadmap（按需）→ Change Loop
  - **Path B Large Change**：Spec/Design → Tickets → Ticket Loop → Change Verification → Delivery → Sync & Archive → Learning（按需）
  - **Path C Standard Feature**：单文件 engineering spec → Ticket Loop → 更新文档（按需）
  - **Path D Small Fix**：Understand → Implement → Verify/Review → Commit
- 开始需求：`/grill-with-docs` 或 `grilling` + `domain-modeling` → 按需 `research` / `find-docs` / `ce-pov` → 设计 `domain-modeling` + `codebase-design` → 写 `docs/engineering/<module>/<spec-slug>.md` → `/ticket-loop`。
- 中断恢复：新会话读取 `AGENTS.md` → 相关 `docs/modules/<module>.md` → 当前 engineering spec 与 Ticket 状态 → 必要时 `git status/diff` 与验证记录。
- 维护本仓库：修改 `WORKFLOW.md` 或 `templates/` 后运行 `node scripts/skills.mjs sync` 并提交同步后的 `.codebuddy/skills/dev-workflow/references/`。

## 设计约束

- 九阶段是生命周期模型，不是每次必走的检查清单；由使用者选择路径与阶段。
- 一个事实只有一个权威位置；其他文档用链接引用。
- 不默认自动 commit / push / PR / merge / deploy；本地 Commit 默认只提交当前 Ticket，外部操作需明确授权。
- 不生成空壳文档；简单任务可合并产物；没有长期价值的过程记录不长期保存。
