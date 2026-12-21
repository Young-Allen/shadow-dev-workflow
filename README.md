# shadow-dev-workflow

个人 AI Development Workflow V0.2：一套轻量、可组合、以本地 Markdown 产物驱动阶段交接的开发流程与 Skill Library。

- **Workflow**：定义开发路径、阶段契约与交接规则，权威说明见 [`WORKFLOW.md`](WORKFLOW.md)。
- **Skill Library**：维护上游技能池，并按阶段选用；见 [`SKILL-REGISTRY.md`](SKILL-REGISTRY.md) 与 [`workflow-skills.json`](workflow-skills.json)。
- **Artifact System**：用本地文档完成跨阶段、跨会话的上下文交接，不依赖历史聊天记录。

当前适配 CodeBuddy（项目级技能目录 `.codebuddy/skills/`）。技能目录内容可整体迁移到 `.claude/skills/` 或 `.agents/skills/`。

---

## 一、安装方法

### 1. 在开发项目中安装（推荐）

进入你的开发项目根目录（如 BeYourBrain）执行：

```bash
npx skills add Young-Allen/shadow-dev-workflow
```

CLI 会列出本仓库**当前工作流选中的 16 个技能**（3 自有 + 13 上游）供你交互选择，然后选择要安装到的 Agent。`optional-skills/` 中的 48 个备选技能不会出现也不会被安装。

需要非交互一条命令时：

```bash
# 自动选择全部 16 个已选技能，自动探测已安装的 Agent（默认 symlink 方式）
npx skills add Young-Allen/shadow-dev-workflow -y

# 复制模式安装到 Codex + Antigravity（两者共用项目级 .agents/skills/）
npx skills add Young-Allen/shadow-dev-workflow -p -a codex -a antigravity --copy -y

# 复制模式安装到 CodeBuddy（Windows/跨工具更稳妥）
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y --skill '*'
```

`--skill '*'` 只表示“全选仓库可发现的技能”，即上述 16 个，不会安装备选池。只装部分技能时去掉 `--skill '*'` 交互选择，或用多个 `-s` 指定：

```bash
npx skills add Young-Allen/shadow-dev-workflow -p -a codebuddy --copy -y \
  -s dev-workflow -s ticket-loop -s grilling -s domain-modeling -s tdd -s ce-code-review
```

其他 Agent 使用对应参数（如 `-a claude`）。安装后即可在项目中：

- 用 `/dev-workflow` 作为流程入口（内置 `references/WORKFLOW.md` 与模板）；
- 用 `/ticket-loop` 执行单个 Ticket；
- 首次使用时参考 `dev-workflow` 内置模板创建 `AGENTS.md` 与 `docs/` 目录（见下文“项目文档体系”）。

### 2. 在新机器获取流程源仓库（可选）

```bash
git clone https://github.com/Young-Allen/shadow-dev-workflow.git <你的工具目录>/shadow-dev-workflow
```

之后在任意项目里 `npx skills add Young-Allen/shadow-dev-workflow` 即可从远端安装。

### 3. 为什么根目录 `skills-lock.json` 不提交？

skills CLI 会把仓库根目录 `skills-lock.json` 中记录的技能视为“已安装”，从而在 `npx skills add` 发现仓库技能时跳过它们。因此本仓库忽略根目录锁文件，使远端可作为可安装的技能源；版本信息记录在 `SKILL-REGISTRY.md` 与 `docs/upstream-audit.md`。本地仍保留 `skills-lock.json` 以便 `npx skills update -p`。

---

## 二、开发流程

九个阶段是**工程生命周期模型**，不是每次都必须走完的检查清单。默认走最短合理路径，由你决定走哪些阶段、是否新开会话、是否提交/推送；模型可以给出建议但不能强制。

### 1. 双层模型

#### Layer 1：Project Foundation（项目基础，按需）

| 阶段 | 解决什么 | 何时需要 | 主要产物 |
|---|---|---|---|
| A. Discovery | 问题、目标用户、场景、目标/非目标、约束 | 新项目、方向不明确、重大需求 | `docs/product.md` 或 spec 的目标部分 |
| B. Research | 用一手资料/实验回答技术不确定性 | 存在真实未知时；否则跳过 | `docs/research/<topic>.md`（区分事实/经验/推断/假设） |
| C. Architecture & Design | 总体架构、模块边界、接口、关键决策 | 新项目、新模块、架构变更；渐进细化 | `docs/architecture/README.md`、`docs/modules/<module>.md`、`docs/adr/` |
| D. Roadmap | MVP 范围、模块优先级、后续 Changes | 多模块/多轮开发时按需 | `docs/roadmap.md`（可极简） |

#### Layer 2：Change Development（日常需求开发核心）

```text
Specification & Detailed Design
  → Planning & Tickets（按需）
  → Ticket Execution Loop
      Implement → Unslop → Verify → Review → Fix → Reverify → 同步产物 → Commit
  → Change Verification
  → Delivery（按需/按授权）
  → Sync & Archive（按需）
  → Learning（按需）
```

### 2. 四条路径

| 路径 | 适用场景 | 执行阶段 |
|---|---|---|
| **A · Greenfield** | 从零启动新项目 | Discovery → Research（按需）→ Architecture → Roadmap（按需）→ Change Development Loop |
| **B · Large Change** | 新模块、大功能、架构变更 | 读取现有架构与规范 → Specification & Detailed Design → Planning & Tickets → Ticket Loop → Change Verification → Delivery → Sync & Archive → Learning（按需） |
| **C · Standard Feature** | 普通功能开发 | 读取相关上下文 → 简要 Spec/Design → Planning（按需）→ Ticket Loop（可单 Ticket）→ 更新相关文档（按需） |
| **D · Small Fix** | 小 Bug、简单优化、低风险修改 | Understand → Implement → Verify / Review（按风险）→ Commit |

路径只是默认模板，可随时增删阶段。Small Fix 也不能跳过必要的正确性验证。

### 3. 九个模块的输入输出契约

| 模块 | Inputs | Outputs | Completion Criteria |
|---|---|---|---|
| **Discovery** | 用户想法；现有文档、specs 与代码 | `docs/product.md`；需求目标写入 spec 背景/目标；讨论原稿放 `docs/discussions/`（按需） | 问题与范围清楚；成功标准可验证；未决问题记录或解决 |
| **Research** | Discovery 输出、相关代码/文档、明确问题 | `docs/research/<topic>.md` 或结论并入 spec/design | 每个问题有证据结论或明确未决；无不确定性可跳过 |
| **Design** | 产品需求、Discovery/Research、现有架构/模块文档、ADR、GLOSSARY | 更新 `architecture/`、`modules/`、`adr/`、`GLOSSARY.md`；变更设计写入 engineering spec | 边界、接口、数据/状态、风险明确；重要决策有 ADR |
| **Roadmap** | 产品目标、模块划分、优先级 | `docs/roadmap.md` 或对话约定 | 下一批 Changes 与依赖明确，不锁死未来细节 |
| **Specification & Detailed Design** | 项目/模块文档、ADR、Discovery/Research、现有 specs | `docs/engineering/` spec：目标/非目标、需求与验收标准、设计增量 | 验收条件可测试；未实现内容不写成已实现 |
| **Planning & Tickets** | spec、design、相关模块文档 | 同一 spec 的 Tasks 部分（或 `tasks.md`），唯一任务状态来源 | 每项有验收条件与依赖；不双写任务状态 |
| **Implementation** | 当前 Ticket、spec/design、模块文档/ADR、现有代码 | 代码与测试；Ticket 状态、验证/Review/Commit 记录；文档同步 | 满足验收条件；关键行为有测试；未扩大范围 |
| **Verification** | spec/design、验收条件、diff、测试结果 | 验证证据、Review verdict；完整报告放 `docs/reviews/` | 必要检查在最新代码上运行；未运行/失败如实记录 |
| **Delivery** | 已验证变更、Tickets、验证证据、用户授权 | Commit（每 Ticket 一个逻辑 Commit）；按授权创建 PR/部署；区分 Implemented/Verified/PR Ready/Merged/Deployed | push/PR/merge/deploy 均有明确授权 |
| **Sync & Archive** | 已验证 spec、变更文档、实际代码 | current spec 更新；change 归档；模块/架构/ADR 同步 | 文档与最终代码一致；未验证内容不进 current spec |
| **Learning** | 已实现 spec、验证/Review 结果、Git 历史、摩擦点 | 测试 / lint / 注释 / 标准 / ADR / 架构或模块文档 / `docs/solutions/` / Skill Library；`AGENTS.md` 仅小幅更新 | 只沉淀真实、可复用且其他载体无法替代的经验 |

### 4. Ticket Execution Loop

由自有适配技能 `ticket-loop` 执行，一次只处理一个可执行 Ticket，全程附带核心护栏（Todo 步骤绑定、最小 diff、批量操作造脚本、连错 2 次停下来质疑前提、严格权限边界）：

1. **读取上下文与只读摸底**：按“上下文路由”顺序读必要文件；触及不熟悉模块先做只读摸底（`ce-explain`，必要时查 `git log` 确认历史设计动机），3–5 行复述目标与最小改动范围。
2. **Implement**：默认 `tdd`（备选 `test-driven-development`，不同时用）；Bug 先用 `systematic-debugging` 复现并定位根因；陌生 API 用 `find-docs`。
3. **Pre-Review Unslop（Review 前去 AI 腔）**：通读 `git diff`，删解说型废话注释、一次性包装、死代码与弱化断言的测试。
4. **Verify**：运行与风险匹配的检查；遵循 `verification-before-completion`，只认本次实际输出；因环境缺失无法运行的项如实记录。
5. **Review**：默认 `ce-code-review`（只报告不改代码，外部跨模型评审需授权）；无独立 Review 技能时执行结构化自查并明确标注。
6. **Fix & Reverify**：修复 P0/同意的 P1 问题后重跑受影响验证；Review 与修复职责分离。
7. **同步产物与沉淀门槛（提交前）**：更新 Ticket 状态、验收结果、真实验证证据、Review 结论及受影响的 spec/design/module 文档。默认不改根 `AGENTS.md`，仅跨模块可复用且无法靠类型/lint/测试兜底的经验才经 `ce-compound` 沉淀。
8. **Commit 并停止**：代码、测试、任务状态与文档更新一起形成一个逻辑 Commit；显式 `git add <相关文件>`，不用 `git add -A`；默认加 trailer `Ticket: <T-xxx>`，若项目 AGENTS 禁止内部编号（如 BeYourBrain）则以项目规则为准。**不自动 push 或创建 PR**；需要交付时可用 `pr` 准备好 PR 描述、证据与待执行命令，交由用户判断是否执行。

### 5. 交付与权限边界

| 操作 | 默认权限 |
|---|---|
| 读取/搜索文件、本地测试、lint、build、类型检查 | 自动执行 |
| 修改代码/文档、运行本地非破坏命令 | 按任务授权执行 |
| Ticket 完成后的本地 Commit | 默认允许（仅包含该 Ticket 相关文件） |
| `git push`、创建/更新 PR | 需要用户明确授权 |
| 外部模型服务（`ce-code-review` / `ce-doc-review` 的 cross-model 评审、其他外部 API） | 默认不授权；需披露接收方与发送内容并获批准，或在项目设置 `cross_model_review_mode: off` |
| 自动跟进 PR（`ce-babysit-pr`）、resolve PR 反馈、外部 Issue 写入 | 需要用户明确授权 |
| Merge、Deploy、发布、Canary | 需要用户明确批准 |
| 删除有未提交工作的分支、重写共享 Git 历史 | 默认禁止 |

### 6. Learning 与知识沉淀（按需）

Learning 不往 `AGENTS.md` 堆内容，按“最便宜的持久载体”分流：

| 经验类型 | 沉淀位置 |
|---|---|
| 可自动验证的业务约束 | 测试 |
| 可自动识别的代码问题 | lint / 类型规则 |
| 局部非显而易见的实现原因 | 代码注释 |
| 跨模块架构知识 | `docs/architecture/` 或 `docs/modules/` |
| 重要且难逆转的决策 | `docs/adr/` |
| 功能行为规范/变更记录 | `docs/engineering/`（状态、结论、链接） |
| 可复用问题解决方案 | `docs/solutions/` |
| AI 核心约束/导航 | 精简的 `AGENTS.md`（仅必要时） |
| 可重复使用的开发能力 | Skill Library（经对照测试后纳入/修改） |

---

## 三、各阶段使用的 Skills

### 1. 当前工作流选用的 16 个技能（`.codebuddy/skills/`，`npx skills add` 只会安装这些）

V0.2 遵循“每个阶段 1 个默认主力、消除同类触发词冲突、元工具与低频/纯前端技能移回备选池”的原则：

| 阶段 | 默认启用技能（16 个） | 什么时候用 |
|---|---|---|
| **自有流程（3）** | `dev-workflow`、`plan-tickets`、`ticket-loop` | 流程总入口 / 垂直切片拆票并直接写入本地 Tasks / 带核心护栏的单 Ticket 闭环 |
| **Discovery（2）** | `grilling`、`domain-modeling` | 需求追问澄清 + 领域术语（`GLOSSARY.md`）与 `docs/adr/` |
| **Research（3）** | `ce-explain`、`research`、`find-docs` | 存量代码只读理解（how/why）+ 外部一手资料调研 + 当前版本三方库文档；无不确定性可跳过 |
| **Design（1）** | `codebase-design` | 深模块/接口设计准则（配合 `domain-modeling`） |
| **Specification** | 本地模板 | 直接将目标、验收标准、设计增量写入 `docs/engineering/...` |
| **Implementation（2）** | `tdd`、`systematic-debugging` | 默认红绿编码 + Bug 复现与根因排查（由 `ticket-loop` 编排） |
| **Verification（2）** | `verification-before-completion`、`ce-code-review` | 任何“完成/通过”结论必须附真实命令与输出；`ce-code-review` 默认只报告不改代码 |
| **Delivery（2）** | `ce-commit`、`pr` | 本地原子提交 + 生成 PR 正文/验证证据/风险评估（安全前序步骤由 Agent 做，push/PR 交用户判断） |
| **Learning（1）** | `ce-compound` | 带硬门槛的复利沉淀（默认不改根 `AGENTS.md`） |

### 2. 备选池中的 48 个技能（`optional-skills/`，默认不安装）

需要时编辑 `workflow-skills.json` 将技能加入对应阶段的 `enabled`，运行 `node scripts/skills.mjs sync` 后提交推送，或从远端按需单独安装。

| 阶段 | 备选技能 | 用途 |
|---|---|---|
| Discovery | `grill-me`、`grill-with-docs`、`ce-brainstorm`、`ce-ideate`、`brainstorming` | 手动追问包装、需求收敛、方向发散、完整设计讨论 |
| Research | `ce-pov`、`prototype`、`ce-bakeoff`、`ce-prototype` | 重大选型评估、原型验证、多方案独立探索 |
| Design | `ce-doc-review`、`impeccable`、`improve-codebase-architecture`、`prototype`、`ce-prototype` | 大文档审查、UI/UX 设计系统（前端项目按需）、存量架构重构扫描 |
| Specification | `ce-doc-review`、`to-spec`、`ce-brainstorm` | 文档审查、轻量规范生成 |
| Planning | `to-tickets`、`wayfinder`、`ce-plan`、`writing-plans`、`setup-matt-pocock-skills` | 上游 tracker 拆票、超大型规划、细粒度实施计划、Matt tracker 配置 |
| Implementation | `test-driven-development`、`ce-debug`、`ce-simplify-code`、`using-git-worktrees`、`ce-worktree`、`executing-plans`、`subagent-driven-development`、`ce-work`、`implement`、`implement-spec` | 严格 TDD、复杂故障诊断、简化代码、Worktree 隔离、多 Agent 执行等；`implement` / `implement-spec` 先 commit 后 review，默认不用 |
| Verification | `code-review`、`ce-test-browser`、`requesting-code-review`、`receiving-code-review`、`ce-resolve-pr-feedback`、`ce-dogfood`、`ce-simplify-code`、`impeccable`、`ce-debug` | Matt 双轴审查、浏览器测试、UI 审查、PR 反馈处理等 |
| Delivery | `ce-commit-push-pr`、`finishing-a-development-branch`、`ce-babysit-pr` | 授权后自动 push/PR、分支收尾决策、持续跟进 PR/CI |
| Learning | `retro`、`writing-for-agents`、`writing-skills`、`ce-retro`、`ce-handoff`、`ce-compound-refresh` | 环境摩擦复盘、维护 AGENTS.md、编写/改进 Skill、跨会话交接 |

### 3. 核心 Skill 的默认行为与冲突处理

| Skill | 默认行为 / 依赖 | 工作流约束 |
|---|---|---|
| `plan-tickets`（自有） | 默认拆票技能；按垂直切片 / expand–contract 拆分并先向用户确认粒度，直接写入当前 change 的 Tasks 段（或 `tasks.md`），无 tracker 依赖 | 替代上游 `to-tickets` 作为默认入口，消除配置依赖与双写摩擦；外部 Issue 同步须获明确授权 |
| `to-tickets`（备选） | 手动；需 `/setup-matt-pocock-skills` 配置 tracker；输出 `.scratch/<feature>/issues/` 或外部 tracker | 已移入 `optional-skills/`；按需使用时仍不双写状态，外部 Issue 发布需授权 |
| `ce-code-review` | 只报告不改代码；使用子 Agent；可能自动触发 cross-model 评审，把 diff 发给外部模型提供方 | 外部模型调用默认需授权（设 `cross_model_review_mode: off` 或告知 Reviewer）；禁止 `apply:local` 自动改代码 |
| `ce-doc-review` | 需显式文档路径；条件角色可能触发跨模型评审；交互模式可应用修改 | 明确要求“只报告不修改文档”；跨模型评审遵守同上授权规则 |
| `ce-commit` | 只做本地 Commit，不 push；默认分支会自动创建 feature 分支；可能拆成多个 Commit | Ticket Loop 要求单提交/指定文件，调用时明确要求，或直接用显式 `git add` + `git commit` |
| `ce-commit-push-pr` | 需要 git remote 与 `gh`；commit/push/PR 后默认自动交给 `ce-babysit-pr` | 仅在授权 push/PR 后使用，显式传 `babysit:off` 除非用户要求监控 |
| `research` | 启动后台 Agent 阅读一手资料，写带来源 Markdown；需要网络 | 输出到 `docs/research/<topic>.md`；无后台 Agent 时同步执行；不把私密代码/凭据放进外部查询 |

### 4. 未安装的候选（仅参考）

OpenSpec、GitHub Spec Kit、GSD、Planning with Files、Anthropic `skill-creator`、GStack 均**未安装**。借鉴其思想（current/delta/archive、质量检查、跨会话计划、Skill 评估、交付权限），不引入整套框架。详细评估见 [`SKILL-REGISTRY.md`](SKILL-REGISTRY.md) 与 [`docs/upstream-audit.md`](docs/upstream-audit.md)。

---

## 四、项目文档体系（Artifact System）

开发产物是阶段之间、会话之间的交接契约。按需创建，不要求每个项目全部存在。

### 1. 目录结构与各模块文档介绍

```text
project/
├── AGENTS.md                      # 唯一 Agent 入口：核心约束 + 文档导航
├── GLOSSARY.md                    # 领域术语（按需，domain-modeling 维护）
├── DESIGN.md                      # UI 设计系统（仅 UI 项目，按需）
├── docs/
│   ├── product.md                 # 产品目标、用户、范围、高层需求
│   ├── architecture/              # 系统级架构
│   │   ├── README.md              # 架构总览 + 索引（必读入口）
│   │   └── <topic>.md             # 跨模块主题：runtime.md / data-flow.md 等（按需）
│   ├── adr/                       # 重要架构决策：0001-<slug>.md
│   ├── modules/                   # 模块级长期设计与工程知识
│   │   ├── README.md              # 模块索引：名称、一句话职责、链接
│   │   ├── <module>.md            # 普通模块单文件
│   │   └── <module>/              # 大型模块可选目录：README.md + 专题文件
│   ├── engineering/               # 真实需求开发：按模块组织
│   │   ├── README.md              # 可选：当前 specs 索引
│   │   ├── <module>/
│   │   │   ├── <capability>.md              # 当前行为规范（current-spec）
│   │   │   ├── changes/<change-slug>.md     # 增量变更（delta change）
│   │   │   └── archive/YYYY-MM-DD-*.md      # 归档后的历史变更
│   │   ├── <spec-slug>.md         # 小型/一次性需求：单文件 change-spec
│   │   └── archive/               # 可选：项目级归档
│   ├── solutions/                 # 长期可复用经验/解决方案
│   ├── reviews/                   # 独立评审报告（设计/代码/QA）
│   ├── research/                  # 调研报告（按需查阅，非权威）
│   ├── discussions/               # 讨论原稿、结论摘要（按需查阅，非权威）
│   └── source/                    # 逐字稿、外部原文、原始素材（追溯用）
└── src/
```

| 位置 | 职责 | 权威性 |
|---|---|---|
| `AGENTS.md` | 项目一句话定位、核心约束、文档导航链接、常用命令 | 入口，不承载业务/架构细节 |
| `docs/product.md` | 项目目标、目标用户、核心场景、高层需求与范围 | 项目级产品需求 SSoT |
| `docs/architecture/README.md` | 系统边界、分层、模块职责、依赖关系、关键数据流与约束；长主题拆 `architecture/<topic>.md` | 总体架构 SSoT；只写稳定跨模块结构 |
| `docs/modules/<module>.md` | 模块定位与非职责、对外接口与契约、内部结构、数据模型与状态转换、运行机制与约束；顶部标状态 | 模块长期设计 SSoT；只写已验证 as-built |
| `docs/engineering/<module>/<capability>.md` | 当前已实现并验证的功能行为规范（current spec） | 现有行为的权威来源 |
| `docs/engineering/<module>/changes/<change-slug>.md` | 本次变更的 Why/What、增量规范（ADDED/MODIFIED/REMOVED）、设计增量、Tasks、验证 | 进行中变更的权威来源；不代表系统已具备该行为 |
| `docs/engineering/<module>/archive/` | 验证并合并进 current spec 后的历史变更 | 只读追溯，不作为当前行为依据 |
| `docs/engineering/<module>/<spec-slug>.md` | 没有既有 capability spec 或变更很小时的单文件 spec（类型 `change-spec`） | 小型需求的可选简化 |
| `docs/adr/NNNN-*.md` | 重要、难逆转的决策与原因、备选方案、后果 | 决策 SSoT；其他文档只链接 |
| `GLOSSARY.md` | 领域术语统一定义 | 领域语言 SSoT |
| `DESIGN.md` | UI 视觉与交互设计系统 | UI 设计 SSoT；与功能 spec 区分 |
| `docs/reviews/` | 独立设计/代码/QA 评审全文 | 评审全文 SSoT；spec 记录 verdict 与链接 |
| `docs/solutions/` | 长期可复用的问题解决方案与经验 | 项目知识库 |
| `docs/research/` | 技术/理论调研报告 | 证据来源，非正式决策 |
| `docs/discussions/` | 需求/方案讨论原稿与结论摘要 | 非权威，确认结论写入正式文档 |
| `docs/source/` | 逐字稿、外部原文、截图说明等原始素材 | 追溯用，按需查阅 |
| Git Commit / PR 元数据 | 提交、分支、PR、合并与部署状态 | 交付记录 SSoT；spec 只存链接与状态 |

**单一权威来源原则**：一个事实只在一个位置维护，其他位置用相对链接或 ID 引用。避免架构文档与功能规范重复、模块文档与 change design 重复、Planning 与 Tasks 双写状态、测试结果多处粘贴、当前知识与历史归档混放。

### 2. current / delta / archive（借鉴 OpenSpec，不装其 CLI）

| 概念 | 文件位置 | 规则 |
|---|---|---|
| **当前行为规范（current spec）** | `docs/engineering/<module>/<capability>.md`，顶部 `类型：current-spec`、`状态：implemented` | 只描述已实现并验证的当前行为；进行中的变更不得提前写入 |
| **增量变更（delta change）** | `docs/engineering/<module>/changes/<change-slug>.md`，顶部 `类型：change-spec`、`状态：draft`/`active` | 写本次 Why/What、增量规范、设计增量、Tasks、验证；可指导实现，不代表当前系统已具备该行为 |
| **历史归档（archive）** | `docs/engineering/<module>/archive/YYYY-MM-DD-<change-slug>.md` | 仅在变更已验证、增量已合并进 current spec 后移动；只作历史追溯 |
| **小型/一次性需求** | `docs/engineering/<module>/<spec-slug>.md`，`类型：change-spec` | 单文件包含目标、验收标准、设计要点、Tasks、验证；验证后可保留为 `implemented` 或转为 current spec |

同步规则：

1. 变更处于 `draft`/`active` 时，只改增量变更文档，不改 current spec。
2. 验证通过后，把增量规范合并进 current spec，再将变更文档标 `archived` 并移入 `archive/`。
3. 未完成或未验证的变更绝不合并进 current spec；放弃的变更标 `superseded`/`abandoned` 并记录原因。
4. 模块文档说明“模块是什么/边界与契约”，current spec 说明“该能力当前必须表现出的行为”，两者不重复。

### 3. 模块架构文档的状态生命周期

`docs/modules/<module>.md` 顶部必须标明状态：

| 状态 | 含义 | 写法要求 |
|---|---|---|
| `target` | 目标架构，尚未实现 | 写在“目标架构”小节，明确标注“未实现”，不描述为现有能力 |
| `in-progress` | 有变更正在开发 | 链接对应 `docs/engineering/.../changes/<change-slug>.md`；“当前已验证架构”与“进行中/目标变更”分节写，不混写 |
| `verified` | 已由代码与测试验证的实际架构 | 可写成 as-built 事实，并链接验证过的 spec / Commit |

只有验证通过后才把 `in-progress`/`target` 内容提升为 `verified`；不留与实际代码不符的旧描述。

### 4. 按复杂度的最小文档集合

| 复杂度 | 最小必要产物 | 可省略 |
|---|---|---|
| **Small Fix（Path D）** | 代码 + 测试/验证记录（commit/PR 描述或简短记录）；Bug 先定位根因 | 独立 spec/design/tasks 文件、独立 review 报告（高风险再加）、archive |
| **Standard Feature（Path C）** | 单个 `docs/engineering/<module>/<spec-slug>.md`（有既有 capability 时优先 `changes/<change-slug>.md` 增量） | 独立 `design.md`/`tasks.md`/`verification.md`、完整评审报告 |
| **Large Change（Path B）** | `changes/<change-slug>.md`（大变更可拆 `spec.md`、`design.md`、`tasks.md`、`verification.md`）；更新受影响的 architecture/modules/ADR；评审放 `docs/reviews/` | 所有 Ticket 独立成文件 |
| **Greenfield（Path A）** | `AGENTS.md`、`docs/product.md`、`docs/architecture/README.md`（可从简）、`docs/modules/README.md`；首个需求按 C/B 走 | 初始化时创建全部未来模块文档、完整 roadmap、空壳 ADR |

规则：不生成只有标题和占位符的空壳文档；过程信息没有长期价值就不永久保存；有独立价值的阶段必须产出可交接结果，但可以合并进同一份文档。

### 5. 上下文路由与跨会话恢复

**开始 Ticket 时的阅读顺序**：

1. `AGENTS.md`
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`（注意状态：`target` / `in-progress` / `verified`）
4. 当前变更与规范：优先 `docs/engineering/<module>/changes/<change-slug>.md`，再读受影响的 `docs/engineering/<module>/<capability>.md`；小型单文件 spec 直接读
5. 当前 Ticket 的目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`、`docs/discussions/`、`docs/source/`

**Bug 修复**：`AGENTS.md` → 相关模块文档 → 代码与测试 → 必要时 ADR/current spec/历史变更。

**中断恢复**：新会话根据 Tasks 中 `in-progress`/`pending` 状态、下一步备注、spec/design 约束、验证记录与 `git status/diff` 继续，不依赖旧聊天记录。无需额外进度文档。

### 6. 产物模板（[`templates/`](templates)）

| 模板 | 用途 |
|---|---|
| [`templates/AGENTS.md`](templates/AGENTS.md) | 目标项目 Agent 入口：核心规则、文档导航、常用命令 |
| [`templates/module.md`](templates/module.md) | 模块文档：状态、当前已验证架构、进行中/目标变更、相关 ADR/Spec |
| [`templates/engineering-spec.md`](templates/engineering-spec.md) | change-spec / current-spec：目标与非目标、增量规范、当前行为规范、设计要点、Tasks/Tickets、验证与评审、交付记录、归档关系 |
| [`templates/review.md`](templates/review.md) | 独立评审报告：结论、发现、验证/证据、处理结果 |

修改 `WORKFLOW.md` 或 `templates/` 后需运行 `node scripts/skills.mjs sync`，会同步到 `dev-workflow` 技能内置的 `references/`。

---

## 五、维护本仓库

### 1. 核心文件

- [`WORKFLOW.md`](WORKFLOW.md)：唯一权威工作流
- [`SKILL-REGISTRY.md`](SKILL-REGISTRY.md)：技能来源、版本、分类（Direct / Adapted / Reference / Excluded / Candidate）与选择规则
- [`workflow-skills.json`](workflow-skills.json)：按阶段区分 `enabled`（位于 `.codebuddy/skills/`，会被安装）与 `optional`（位于 `optional-skills/`，仅备选）
- [`scripts/skills.mjs`](scripts/skills.mjs)：技能同步、严格检查与导出脚本
- [`docs/upstream-audit.md`](docs/upstream-audit.md)：上游调研记录与设计依据
- [`docs/validation-beyourbrain.md`](docs/validation-beyourbrain.md)：真实试点记录与摩擦点
- [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) + [`licenses/`](licenses)：上游许可证、版权声明与 NOTICE（每个上游技能目录同时保留 `LICENSE.txt`）
- [`.codebuddy/skills/`](.codebuddy/skills)：工作流当前选用的 16 个技能（含自有 `dev-workflow`、`plan-tickets`、`ticket-loop`）
- [`optional-skills/`](optional-skills)：其余 48 个已安装上游技能（备选池）

### 2. 新增或调整上游技能

```bash
# 1) 安装上游技能到技能池
npx skills add <owner/repo> -p -a codebuddy --copy -y -s <skill-name>

# 2) 编辑 workflow-skills.json：放入某阶段的 enabled（默认流程）或 optional（备选）

# 3) 归位、同步文档与许可证，并严格检查
node scripts/skills.mjs sync
node scripts/skills.mjs check
```

### 3. 常用命令

```bash
node scripts/skills.mjs list    # 查看各阶段 enabled / optional
node scripts/skills.mjs sync    # 按清单移动技能目录、同步许可证与 WORKFLOW.md/模板到 dev-workflow 引用
node scripts/skills.mjs check   # 严格检查：技能归位、文档同步、许可证声明齐全（异常返回非 0）
node scripts/skills.mjs export <target-project-dir> --agent=codebuddy [--force] [--dry-run]
```

- `export` 只导出 `workflow-skills.json` 选用的 16 个技能；`--all` 导出完整技能库；`--agent=claude|agents` 导出到 `.claude/skills` 或 `.agents/skills`。
- 目标已存在同名技能时默认跳过并报错（非 0 退出），只有显式 `--force` 才覆盖；同时复制 `THIRD_PARTY_NOTICES.md` 与 `licenses/`。

### 4. 上游来源与许可证

| 来源 | 锁定 Commit | 许可证 | 已装数量 |
|---|---|---|---|
| `mattpocock/skills` | `6634aff` | MIT | 19 |
| `obra/superpowers` | `522986d` | MIT | 13 |
| `EveryInc/compound-engineering-plugin` | `2797c4f` | MIT | 27 |
| `upstash/context7` | `c06841e` | MIT | 1（`find-docs`） |
| `pbakaus/impeccable` | `46fe6de` | Apache-2.0 | 1 |
| 自有 | — | — | 3（`dev-workflow`、`plan-tickets`、`ticket-loop`） |

---

## 六、设计约束

- 九阶段是生命周期模型，不是每次必走的检查清单；由使用者选择路径与阶段，模型可建议但不强制。
- 阶段之间通过本地 Markdown 产物交接；新会话只读必要文件即可恢复，不读全部文档或全部技能。
- 一个事实只有一个权威位置；其他文档用链接引用，不重复复制。
- 验证与修复分离；未验证、未实现的内容不得写成已完成。
- 本地 Commit 默认只提交当前 Ticket 的相关文件；push、PR、外部模型调用、merge、deploy 均需明确授权。
- 优先复用上游 Skills，只在流程顺序或产物归属确有冲突时写少量自有适配（当前为 `dev-workflow`、`plan-tickets`、`ticket-loop`）。
- 持续在真实项目中使用，只修真实问题，不提前增加阶段、脚本或自动化。
