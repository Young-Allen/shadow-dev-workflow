# shadow-dev-workflow

个人 AI Development Workflow V0.1：轻量、可组合、以本地 Markdown 产物驱动阶段交接的开发流程与 Skill Library。

当前适配 CodeBuddy（项目级技能目录 `.codebuddy/skills/`）。目录内容可整体迁移到 `.claude/skills/` 或 `.agents/skills/`。

## 核心文件

- [`WORKFLOW.md`](WORKFLOW.md)：唯一权威工作流（双层模型、四条路径、九模块 Input/Output Contract、Artifact System、Ticket Loop、权限与知识沉淀）
- [`SKILL-REGISTRY.md`](SKILL-REGISTRY.md)：技能来源、版本、分类（Direct / Adapted / Reference / Excluded / Candidate）与选择规则
- [`workflow-skills.json`](workflow-skills.json)：工作流选用清单（按阶段区分 `enabled` 默认选用与 `optional` 备选）
- [`scripts/skills.mjs`](scripts/skills.mjs)：技能选择同步、检查与导出脚本
- [`docs/upstream-audit.md`](docs/upstream-audit.md)：上游调研记录与设计依据
- [`docs/validation-beyourbrain.md`](docs/validation-beyourbrain.md)：BeYourBrain 真实试点记录与摩擦点
- [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) + [`licenses/`](licenses)：上游许可证、版权声明与 NOTICE（每个上游技能目录同时保留 `LICENSE.txt`）
- [`templates/`](templates)：最小模板（`AGENTS.md`、`module.md`、`engineering-spec.md`、`review.md`）
- [`.codebuddy/skills/`](.codebuddy/skills)：工作流当前选用的 27 个技能（含自有 `dev-workflow`、`ticket-loop`）——`npx skills add` 只会发现并安装这里的技能
- [`optional-skills/`](optional-skills)：其余 36 个已安装上游技能（备选池，默认不安装）
- [`skills-lock.json`](skills-lock.json)：本地版本锁（已加入 `.gitignore`，不提交到远端，原因见下文）

## 在开发项目中安装（`npx skills add`）

在任意开发项目（例如 BeYourBrain）根目录执行：

```bash
npx skills add Young-Allen/shadow-dev-workflow
```

与 pstack 的用法相同：CLI 会列出仓库中可安装的技能供你交互选择，然后选择 Agent 安装。本仓库只会列出当前工作流选中的 **27 个技能**（`.codebuddy/skills/`）；`optional-skills/` 中的 36 个备选技能不会出现也不会被安装。

需要非交互一条命令时：

```bash
# 自动选择全部 27 个已选技能，自动探测已安装的 Agent（默认 symlink 方式）
npx skills add Young-Allen/shadow-dev-workflow -y

# 自动选择全部 27 个已选技能，复制模式安装（跨 Windows/工具更稳妥）
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y --skill '*'
```

`--skill '*'` 只代表“全选仓库可发现的技能”，即上述 27 个工作流选用技能，不会安装备选池。如果只想装其中一部分：不加 `--skill '*'`（交互式选择），或用多个 `-s` 指定：

```bash
# 交互式选择要安装的技能（只会列出已选用的 27 个）
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy

# 或指定技能
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y \
  -s dev-workflow -s ticket-loop -s grilling -s domain-modeling -s tdd
```

安装后在项目里即可使用 `/dev-workflow`（流程入口，内含完整流程文档与模板引用 `.codebuddy/skills/dev-workflow/references/`）和 `/ticket-loop`（Ticket 执行循环）。其他 Agent 用 `-a claude` 等对应参数。

  如果要更换工作流选用的技能：编辑 `workflow-skills.json`，把技能放到某个阶段的 `enabled`（选用）或 `optional`（备选），然后运行 `node scripts/skills.mjs sync` 并提交推送；同步会自动在 `.codebuddy/skills/` 与 `optional-skills/` 之间移动技能目录、同步许可证与流程文档。

首次在项目中使用时，参考 `dev-workflow` 技能中的模板创建 `AGENTS.md` 和 `docs/` 文档结构即可。

## 技能库与工作流选用（本仓库维护）

- **添加新上游技能到备选池**：先用 `npx skills add <owner/repo> -p -a codebuddy --copy -y -s <skill-name>` 安装（默认进入 `.codebuddy/skills/`），再编辑 `workflow-skills.json`：想纳入默认流程就放入对应阶段的 `enabled`，只想保留备选就放入 `optional` 或保持不在清单中，然后运行 `node scripts/skills.mjs sync` 自动归位（未选用的会移到 `optional-skills/`）。
- **常用命令**：
  ```bash
  node scripts/skills.mjs list    # 查看各阶段 enabled / optional
  node scripts/skills.mjs sync    # 按清单移动技能目录、同步许可证与 WORKFLOW.md/模板到 dev-workflow 引用
  node scripts/skills.mjs check   # 严格检查：技能归位、文档同步、许可证声明齐全（异常返回非 0）
  node scripts/skills.mjs export <target-project-dir> --agent=codebuddy [--force] [--dry-run]
  ```
  `export` 只导出 `workflow-skills.json` 选用的 27 个技能；`--all` 导出完整技能库（含备选池）；`--agent=claude|agents` 可导出到 `.claude/skills` 或 `.agents/skills`。目标已存在同名技能时默认跳过并报错（非 0 退出），只有显式 `--force` 才覆盖；同时复制 `THIRD_PARTY_NOTICES.md` 与 `licenses/`。

### 为什么 `skills-lock.json` 不提交？

skills CLI 会把仓库根目录 `skills-lock.json` 中记录的技能视为“已安装项目技能”，导致 `npx skills add Young-Allen/shadow-dev-workflow` 发现仓库技能时跳过它们。因此本仓库忽略根目录锁文件，让远端仓库可以作为可安装的技能源；同时只有 `.codebuddy/skills/` 中的工作流选用技能会被 `npx skills add` 发现，`optional-skills/` 不会。版本信息记录在 `SKILL-REGISTRY.md` 与 `docs/upstream-audit.md`。本地仍保留 `skills-lock.json` 以便 `npx skills update -p`。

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
