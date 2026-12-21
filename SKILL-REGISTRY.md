# Skill Registry V0.2

本文件记录可用 Skills 的来源、版本、分类、依赖与选择规则。`workflow-skills.json` 是本仓库工作流的机器可读选用清单（按阶段区分 `enabled` / `optional`），可通过 `node scripts/skills.mjs list|check|export` 检查与导出；新增上游技能用 `npx skills add ...` 装入 `.codebuddy/skills/` 后，再在清单中决定是否选入流程。工作流本身见 `WORKFLOW.md`，上游调研依据见 `docs/upstream-audit.md`。

## 1. 状态定义

| 状态 | 含义 |
|---|---|
| **Direct** | 可直接使用，已安装且依赖满足 |
| **Adapted** | 需要用户手动触发、产物归并或轻度流程适配后使用 |
| **Reference** | 未安装或环境不适合，仅借鉴设计思想 |
| **Excluded** | 当前不引入或不作为默认（与流程冲突、过重、重复或自动修改行为不可控） |
| **Candidate** | 未安装的候选，有明确需求时再评估 |

## 2. 已安装来源与版本

技能位于 `.codebuddy/skills/`，可用 `npx skills update -p` 更新；版本由 `skills-lock.json` 固定。

| 来源 | 锁定 Commit | 许可证 | 已装数量 | 说明 |
|---|---|---|---|---|
| `mattpocock/skills` | `6634aff` | MIT | 19 | 需求追问、领域建模、ADR、spec/tickets、TDD、审查、复盘 |
| `obra/superpowers` | `522986d` | MIT | 13 | 完整方法论、头脑风暴、计划、子 Agent 执行、系统化调试、完成前验证 |
| `EveryInc/compound-engineering-plugin` | `2797c4f` | MIT | 27 | 构思/需求/计划/执行/审查/调试/交付/经验沉淀 |
| `upstash/context7` | `c06841e` | MIT | 1 | `find-docs` 文档检索，依赖 `npx ctx7@latest` 与网络 |
| `pbakaus/impeccable` | `46fe6de` | Apache-2.0 | 1 | UI/UX 设计系统与审查，含子命令和参考资源 |
| 自有适配 | — | — | 3 | `dev-workflow`（流程入口 + 完整流程文档/模板引用）、`plan-tickets`（本地垂直切片拆票）、`ticket-loop`（带核心护栏的单 Ticket 闭环），位于 `.codebuddy/skills/` |

> 当前工作流（V0.2）选用 **16 个技能**（3 自有 + 13 上游），位于 `.codebuddy/skills/`（`npx skills add` 只会安装这一组）；其余 **48 个**已安装上游技能位于 `optional-skills/`（备选池，默认不安装）。修改 `workflow-skills.json` 后运行 `node scripts/skills.mjs sync` 调整归位。

## 3. 候选来源（未安装）

| 来源 | 调研 HEAD | 许可证 | 考量 |
|---|---|---|---|
| `Fission-AI/OpenSpec` | `b63cc4fb` | MIT | 借鉴 current/delta spec + archive 思想；需要 CLI，目录与技能偏重，V0.1 不安装 |
| `github/spec-kit` | `ef49c038` | MIT | 借鉴 `analyze` / `converge`；Python/uv/PowerShell 依赖，与自建文档体系重叠 |
| `open-gsd/gsd-core` | `01b3f012` | MIT | 借鉴阶段分层思想；完整框架耦合重 |
| `gsd-build/get-shit-done` | `bdcaab2c` | MIT | 同类完整框架，不单独引入 |
| `OthmanAdi/planning-with-files` | `3cc19dff` | MIT | 跨会话计划文件；hooks/脚本重，出现恢复痛点时再评估 |
| `anthropics/skills`（`skill-creator`） | `c82f95bc` | Apache-2.0（技能目录内 `LICENSE.txt`） | Skill 对照评估；改进自定义 Skill 时按需安装 |
| `garrytan/gstack` | `5b0a06b` | MIT | 需完整 bundle + Bun + `~/.claude/skills/gstack` 路径，CodeBuddy 非官方宿主；仅作 Reference |

## 4. 按能力分类的已安装 Skills

### Discovery

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `grilling` | Direct | 追问核心能力；可自动调用 |
| `domain-modeling` | Direct | 维护 `GLOSSARY.md`、`docs/adr/`；若 Discovery 已做，不重复 |
| `grill-me` / `grill-with-docs` | Adapted | 手动 `/命令`；分别是 `grilling`、`grilling + domain-modeling` 的包装 |
| `ce-brainstorm` | Direct | 自动；将模糊想法收敛为需求文档（写 CE `docs/plans/`，需归并） |
| `ce-ideate` | Direct | 自动；方向不明确时生成/筛选想法 |
| `brainstorming` | Adapted | 自动；完整设计流程，耦合 Superpowers `writing-plans`，不无条件触发 |

### Research

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `ce-explain` | Direct（V0.2 默认） | 存量代码只读理解（how/why 追溯，基于源码与 git 证据），默认返回给调用方工作流而不强行建文档 |
| `research` | Direct | 启动后台 Agent 阅读一手资料，输出带来源 Markdown 到 `docs/research/`；需要网络；宿主无后台 Agent 时改为同步执行 |
| `find-docs` | Direct | 当前版本文档/API 查询；`npx ctx7@latest`，需要网络；可跨阶段使用 |
| `ce-pov` | Direct | 技术选型评估；只读 |
| `ce-bakeoff` | Adapted | 多方案独立探索；成本高，仅重大架构决策按需使用 |
| `prototype` | Direct | 一次性逻辑/UI 原型 |
| `ce-prototype` | Adapted | 体验驱动原型与决策记录；需要人工体验判断 |

### Design / Architecture

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `codebase-design` | Direct | 深模块设计准则；不是独立流程，可在 design/implementation/refactoring 复用 |
| `domain-modeling` | Direct | 领域模型、术语、ADR |
| `ce-doc-review` | Direct | 审查设计/需求文档；需显式路径；默认要求只报告不自动改文档；条件审查角色可能触发 cross-model 外部评审（需授权） |
| `impeccable` | Direct | UI/UX：`shape`/`document`/`critique`/`audit`/`polish` 等；完整保留技能目录 |
| `improve-codebase-architecture` | Adapted | 手动；存量代码架构扫描，重构场景按需 |
| `prototype` / `ce-prototype` | Adapted | 设计不确定时按需 |
| GStack `plan-eng-review`、`design-consultation`、`plan-design-review`、`plan-devex-review`、`office-hours` | Reference | 未安装，仅借鉴思想 |

### Specification

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| 本地 spec 模板 | Direct | V0.1 默认：直接写 `docs/engineering/<module>/<spec-slug>.md` |
| `dev-workflow` | Direct（自有入口） | 安装后作为流程路由入口；内含 `references/WORKFLOW.md` 与模板，不自动串联全部阶段 |
| `ce-brainstorm` | Direct | 可作为需求收敛输入，最终归并到 engineering spec |
| `to-spec` | Adapted | 手动；需 tracker 配置；产物需归并到本地 spec，不双写 |
| `ce-doc-review` | Direct | 需求/规范文档审查 |

### Planning

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| engineering spec Tasks 段 / `tasks.md` | Direct | 默认唯一任务状态来源 |
| `plan-tickets` | Direct（自有，V0.2 默认） | 替代上游 `to-tickets`：垂直切片 + expand–contract 大重构拆分 + 依赖边，先确认粒度再直接写入本地 Tasks，不依赖外部 tracker、不双写状态 |
| `to-tickets` | Adapted（备选） | 手动；需 `/setup-matt-pocock-skills` 配置 tracker；已移入 `optional-skills/` |
| `wayfinder` | Direct | 手动；超大型多会话工作的决策地图 |
| `ce-plan` | Adapted | 自动；复杂工程决策按需，产物写入 CE `docs/plans/`，需归并 |
| `writing-plans` | Adapted | 自动；默认写 `docs/superpowers/plans/` 且衔接 Superpowers 执行器；仅复杂 Ticket 需要详细步骤时使用，不单独承载任务状态 |

### Implementation

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `ticket-loop` | Direct（自有适配） | 默认入口：读取上下文 → Implement → Unslop → Verify → Review → Fix/Reverify → 同步产物（含沉淀门槛）→ 单一逻辑本地 Commit |
| `tdd` | Direct | 默认编码方法（Red→Green，重构交给 Review） |
| `test-driven-development` | Direct（备选） | 严格 TDD；与 `tdd` 不同时使用 |
| `systematic-debugging` | Direct | Bug 修复前根因调查 |
| `executing-plans` | Direct（备选） | 单 Agent 顺序执行计划 |
| `subagent-driven-development` | Adapted | 每任务独立子 Agent + 审查；依赖 Superpowers 计划格式，非默认 |
| `ce-work` | Adapted | 复杂工程执行（支持 `mode:return-to-caller`）；较重，非默认 |
| `using-git-worktrees` / `ce-worktree` | Direct | 隔离工作区，按需 |
| `implement` / `implement-spec` | Excluded（默认） | 手动；默认先 commit 后 review，与 Ticket Loop 顺序冲突；复杂场景可适配后使用 |
| `find-docs` | Direct | 陌生第三方 API/版本行为查询 |
| `codebase-design` | Direct | 实现阶段设计准则 |
| `impeccable` | Direct | UI 实现最终打磨（`polish`） |
| `dispatching-parallel-agents` | Direct | 2+ 独立并行任务按需 |

### Verification & Review

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `verification-before-completion` | Direct | 全局完成前证据 Gate，必需 |
| `ce-code-review` | Direct | 默认 Review：只报告不改代码，按风险选视角；可能启用 cross-model 评审向外部模型发送 diff（需用户授权）；不使用 `apply:local` 自动改代码 |
| `code-review` | Direct（按需） | Matt 双轴审查（Standards + Spec），需要规范/规格来源与 tracker 配置 |
| `ce-simplify-code` | Direct | 实现后、审查前简化（按需） |
| `ce-test-browser` | Direct | 页面/交互改动的浏览器测试（按需） |
| `impeccable` | Direct | UI 审查 `critique` / `audit`（按需） |
| `systematic-debugging` | Direct | 日常 Bug 定位与修复流程 |
| `ce-debug` | Direct | 跨模块/复杂故障备选 |
| `requesting-code-review` / `receiving-code-review` | Direct | Superpowers 审查请求/回应（备选） |
| `ce-doc-review` | Direct | 需求/设计/计划文档审查 |
| `ce-dogfood` | Adapted | 手动；可自动修复并提交，与验证/修复分离冲突，需明确授权才用 |
| `ce-resolve-pr-feedback` | Direct | 处理已有 PR 反馈（按需，外部写入需授权） |
| GStack `review` / `qa-only` / `design-review`、Spec Kit `converge` | Reference | 未安装；借鉴多专家审查、QA-only 与完整性检查思想 |

### Delivery & Documentation

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `ce-commit` | Direct | 本地 Commit（不 push）；在默认分支会自动创建 feature 分支，可能拆成 2–3 个 Commit；Ticket Loop 需明确单提交/文件列表，或改用显式 git commit |
| `pr` | Direct（V0.2 默认） | 纯只读模板：生成 PR 标题/正文（Summary + Evidence + Merge Danger），不执行 push 或创建 PR，把关键操作交由用户判断 |
| `finishing-a-development-branch` | Direct | 分支收尾与集成决策（按需） |
| `ce-commit-push-pr` | Direct（需授权） | 需要 remote 与 `gh` CLI；做 commit/push/PR，默认完成后自动交给 `ce-babysit-pr`（需显式 `babysit:off` 或配置 `auto_babysit: false`）；仅在用户授权 push/PR 后使用 |
| `ce-babysit-pr` | Direct（需授权） | 持续跟进 PR/CI |
| GStack `gstack-ship`、`document-release`、`land-and-deploy`、`canary` | Reference | 未安装；借鉴交付证据、文档同步、部署批准与发布后验证思想 |

### Learning & Improvement

| Skill | 状态 | 用途 / 约束 |
|---|---|---|
| `ce-compound` | Direct | 经验按最便宜持久载体沉淀（测试/lint/标准/solutions/文档）；支持 `refresh` |
| `ce-compound-refresh` | Excluded | 已合并的旧别名，使用 `ce-compound refresh` |
| `retro` | Adapted | 手动；会话摩擦复盘，改进 Agent 环境 |
| `ce-retro` | Direct | 环境摩擦审计（按需） |
| `writing-for-agents` | Direct | 编写/精简 AGENTS.md、SKILL.md |
| `writing-skills` | Direct | Skill 的 TDD 编写与验证；引用了未安装的 `using-superpowers`（不影响核心） |
| `ce-handoff` | Direct | 跨会话交接/恢复辅助（按需） |
| Anthropic `skill-creator` | Candidate | 未安装；量化/对照评估 Skill 时再评估 |
| GStack `retro` / `learn` / `eval-plan` | Reference | 未安装；不引入 `learn` 避免第二套知识库 |

### 其他辅助技能（按需，不属于主流程默认）

`ce-help`、`ce-noslop`、`ce-setup`、`ce-ideate`、`ce-handoff`、`ce-bakeoff`、`ce-skill-work`（未装）等 CE 辅助技能按需使用；`lfg` 为自动端到端流水线，Excluded（默认不自动执行）。`using-superpowers` 未安装，避免每轮对话强制触发。

## 5. V0.2 默认路由与冲突处理

默认路由摘要见 `WORKFLOW.md` 第 8 节；核心规则：

1. **手动技能**（`disable-model-invocation: true`）：`grill-me`、`grill-with-docs`、`to-spec`、`to-tickets`、`implement`、`implement-spec`、`improve-codebase-architecture`、`retro`、`wayfinder` 等，需用户 `/技能名` 或使用底层可自动技能组合。
2. **命名空间**：Superpowers 文本里的 `superpowers:<name>` 对应 CodeBuddy 中去掉前缀的同名 Skill；不使用 `superpowers:` 前缀直接调用。
3. **提交顺序**：`implement` / `implement-spec` 先 commit 后 review，与我们的 Ticket Loop 冲突；默认走 `ticket-loop`。
4. **任务/计划唯一来源**：engineering spec 的 Tasks 或大变更 `tasks.md`；`to-tickets`、`writing-plans`、`ce-plan` 的输出如需使用必须归并/链接，不能双写状态。
5. **文档权威**：`WORKFLOW.md` 第 4 节定义的 SSoT；其他 Skill 生成的报告按规则归并到 `docs/engineering/`、`docs/reviews/`、`docs/solutions/` 等。
6. **大型/未安装技能**：GStack、OpenSpec、Spec Kit、GSD、Planning with Files 不默认安装；不因为流行度直接引入整套框架。
