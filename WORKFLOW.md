# 个人 AI 开发工作流 V0.1

本文件是工作流的唯一权威说明。九个阶段是**工程生命周期模型**，不是每次都必须走完的检查清单：默认走最短合理路径，由使用者决定走哪些阶段，模型可以给出建议但不能强制。

配套文档：

- `README.md`：快速开始与仓库结构
- `SKILL-REGISTRY.md`：技能来源、版本、分类与选择规则
- `workflow-skills.json` + `scripts/skills.mjs`：工作流技能选用清单与检查/导出/同步脚本
- `.codebuddy/skills/dev-workflow/`：可被 `npx skills add` 安装到其他项目的流程入口技能（内含本文件与模板引用）
- `docs/upstream-audit.md`：上游调研记录与设计依据

---

## 1. 核心原则

1. **轻量**：不为流程完整性生成无用文档；不重复维护同一事实；不默认串联全部 Skills。
2. **Artifact-Driven**：阶段之间通过本地 Markdown 产物交接，新会话只读必要文件即可恢复，不依赖历史聊天记录。
3. **用户控制**：路径、阶段、是否新开会话、是否提交/推送/合并由使用者决定；模型可以建议下一步。
4. **单一权威来源**：每个事实只在一个位置维护，其他文档用相对路径或链接引用。
5. **复用上游**：优先使用现有 Skills，只在流程顺序或产物归属确有冲突时写少量适配（当前仅 `ticket-loop`）。
6. **验证与修复分离**：Review / QA 只报告问题和证据，修复由实现阶段完成并重新验证。

---

## 2. 双层模型与四条路径

### Layer 1：Project Foundation（按需）

| 阶段 | 解决什么 | 何时需要 |
|---|---|---|
| A. Discovery | 问题、目标用户、场景、目标/非目标、约束 | 新项目、方向不明确、重大需求 |
| B. Research | 用证据回答技术/方案不确定性 | 存在真实未知时；否则跳过 |
| C. Architecture & Design | 总体架构、模块边界、接口、关键决策 | 新项目、新模块、架构变更；渐进细化 |
| D. Roadmap | MVP 范围、模块优先级、后续 Changes | 多模块/多轮开发时按需 |

### Layer 2：Change Development

```text
Specification & Detailed Design
  → Planning & Tickets（按需）
  → Ticket Execution Loop
      Implement → Verify → Review → Fix → Reverify → Commit
  → Change Verification
  → Delivery（按需/按授权）
  → Sync & Archive（按需）
  → Learning（按需）
```

### 四条路径

| 路径 | 适用场景 | 执行阶段 |
|---|---|---|
| **A · Greenfield** | 从零启动新项目 | Discovery → Research（按需）→ Architecture → Roadmap（按需）→ Change Development Loop |
| **B · Large Change** | 新模块、大功能、架构变更 | 读取现有架构与规范 → Specification & Detailed Design → Planning & Tickets → Ticket Loop → Change Verification → Delivery → Sync & Archive → Learning（按需） |
| **C · Standard Feature** | 普通功能开发 | 读取相关上下文 → 简要 Spec/Design → Planning（按需）→ Ticket Loop（可单 Ticket）→ 更新相关文档（按需） |
| **D · Small Fix** | 小 Bug、简单优化、低风险修改 | Understand → Implement → Verify / Review（按风险）→ Commit |

路径只是默认模板，可随时增删阶段。Small Fix 也不能跳过必要的正确性验证。

---

## 3. 九个模块的 Input / Output Contract

契约只约束语义，不绑定具体 Skill 或模板格式。

### 3.1 Project Foundation

| 模块 | Purpose | Inputs | Outputs | Completion Criteria | Handoff |
|---|---|---|---|---|---|
| **Discovery** | 明确问题、用户、场景、目标/非目标、约束与成功标准 | 用户想法；`AGENTS.md`、`docs/product.md`、架构/模块文档、现有 specs 与代码 | 项目级：`docs/product.md`（可简化）；需求级：写入 `docs/engineering/<module>/<spec>.md` 的背景/目标部分；讨论原稿按需放 `docs/discussions/` | 问题与价值清楚；范围与非目标明确；成功标准可验证；未决问题已记录或解决 | 后续阶段不重复追问已确认需求；Research 用其中的不确定性；Design/Spec 用目标与约束 |
| **Research** | 用一手资料/实验回答具体不确定性 | Discovery 输出、相关代码/文档、明确的问题 | `docs/research/<topic>.md`（区分事实、社区经验、推断、未验证假设，附来源）；结论可并入 spec/design，无长期价值可不留文件 | 每个问题有证据结论或明确未决；无不确定性时可跳过 | Design/Spec 使用已验证事实与备选方案；正式决策进入 ADR/design，不由调研报告代替 |
| **Design** | 定义总体架构、模块结构与具体方案 | 产品需求、Discovery/Research 结果、现有架构/模块文档、ADR、GLOSSARY、当前代码 | 项目/模块级：更新 `docs/architecture/README.md`、`docs/modules/<module>.md`、`docs/adr/`、`GLOSSARY.md`；变更级：`docs/engineering/<module>/<spec>.md` 的设计部分（大变更可拆 `design.md`） | 必要粒度上明确模块边界、接口、数据/状态、边界条件与风险；重要决策记录于 ADR；与现有设计冲突显式记录；重要方案经独立审查或自检 | Specification 据此写行为规范；Planning 据此拆票；Implementation 读取变更设计 + 模块文档 + ADR |
| **Roadmap** | 确定 MVP、模块优先级与后续 Changes | 产品目标、架构模块划分、依赖、个人/团队优先级 | `docs/roadmap.md`（可极简）或对话约定 | 明确下一批 Changes 及先后依赖；不试图一次规划所有未来实现 | 指导后续 Change 创建顺序；随进展更新 |

### 3.2 Change Development

| 模块 | Purpose | Inputs | Outputs | Completion Criteria | Handoff |
|---|---|---|---|---|---|
| **Specification & Detailed Design** | 将需求与约束转为可指导实现、可验证的规范与设计 | 项目/模块文档、ADR、Discovery/Research、现有 specs、相关代码 | `docs/engineering/<module>/<spec>.md`：目标/非目标、需求与验收标准、设计增量；大变更可拆 `spec.md` + `design.md` | 范围清楚；验收条件可测试；与现有架构/模块文档一致或显式记录变更；没有把未实现内容写成已实现 | Planning 据此拆 Tickets；Implementation 读取 spec/design；Verification 逐条核对验收标准 |
| **Planning & Tickets** | 将变更拆成可独立执行、验证、提交的任务并确定依赖 | spec、design、`docs/modules/` 相关文档 | 同一 spec 的 Tasks 部分（大变更用 `tasks.md`）作为唯一任务状态来源：目标、Blocked by、验收条件、引用、状态、验证/Review/Commit 记录 | 所有需求有对应任务；依赖明确；每项有可验证完成条件；下一项可执行任务明确；不双写任务状态 | Ticket Loop 每次取一个可执行任务；Change Verification 检查整体完成度 |
| **Implementation** | 按 Ticket 范围完成代码、测试与必要文档同步 | 当前 Ticket、spec/design、模块文档/ADR、现有代码与测试 | 代码 + 测试；Ticket 状态更新；验证/Review/Commit 记录；若发现需求或设计变化，同步更新 spec/design/模块文档并记录原因 | 满足 Ticket 验收条件；关键行为有测试；未改无关范围；未擅自改变已确认设计；文档与代码一致 | Verification 用 diff、测试、Ticket/spec 检查；Commit 关联 Ticket；下游 Ticket 使用更新后的状态 |
| **Verification** | 产出实现满足需求且可靠的证据（Ticket 级 + Change 级） | spec/design、Ticket 验收条件、代码 diff、测试结果 | Ticket 验证结果与 Review verdict；必要时 `verification.md`；完整独立评审全文放 `docs/reviews/`；实际命令/结果/未运行或失败项必须如实记录 | 必要检查在最新代码上运行；验收标准有逐条证据；阻塞问题已修复并复验；未运行/失败项如实记录；Review 不直接改代码 | Delivery 仅在验证通过或用户明确接受限制后进行；Learning 参考反复出现的问题 |
| **Delivery** | 规范地产生 Commit / PR / 部署结果 | 已验证变更、Tickets 状态、验证/Review 证据、用户授权 | Git Commit（每 Ticket 一个逻辑 Commit）；按授权创建 PR/部署；明确区分 Implemented / Verified / PR Ready / Merged / Deployed；以 Git/PR 元数据为权威 | 应提交的 Tickets 已完成；必要检查通过；push/PR/merge/deploy 有明确授权；限制与遗留问题记录 | Sync & Archive 更新文档/当前规范；Learning 参考交付结果 |
| **Sync & Archive** | 同步长期文档并区分当前与历史 | 已验证的 spec/design、变更文档、实际代码 | 更新 `docs/modules/`、`docs/architecture/`、`docs/adr/`、`docs/product.md`（如有变化）；spec 状态改为 `implemented`；被替代的旧 spec 标 `superseded` 并链接新 spec（必要时移到 `docs/engineering/archive/`） | 文档与最终代码一致；未完成/未验证内容未写成已实现；过时文档已更新或标记 superseded | 后续开发以更新后的 module/engineering 文档为准；历史 spec 仅作追溯 |
| **Learning** | 将真实经验沉淀到最合适的持久载体（按需） | 已实现 spec、验证/Review 结果、Git 历史、会话摩擦、现有知识 | 按类型写入：测试 / lint / 注释 / `CODING_STANDARDS.md` / ADR / architecture/module docs / `docs/solutions/` / Skill Library；`AGENTS.md` 仅在核心约束或导航变化时小改 | 只记录真实、可复用且其他载体无法替代的经验；无价值时明确“不沉淀”；不产生重复或过时知识 | 影响后续 Discovery/Design/Implementation/Verification；Skill 改动需独立验证 |

---

## 4. Artifact System

### 4.1 推荐项目文档结构

按需创建，不要求每个项目全部存在：

```text
project/
├── AGENTS.md                      # 唯一 Agent 入口：核心约束 + 文档导航
├── GLOSSARY.md                    # 领域术语（按需）
├── DESIGN.md                      # UI 设计系统（仅 UI 项目，按需）
├── docs/
│   ├── product.md                 # 产品目标、用户、范围、高层需求
│   ├── architecture/              # 系统级架构
│   │   ├── README.md              # 架构总览 + 索引（必读入口）
│   │   └── <topic>.md             # 跨模块主题：runtime.md / data-flow.md 等（按需）
│   ├── adr/                       # 重要决策：0001-<slug>.md
│   ├── modules/                   # 模块级长期设计与工程知识
│   │   ├── README.md              # 模块索引
│   │   ├── <module>.md            # 普通模块单文件
│   │   └── <module>/              # 大型模块可选目录：README.md + 专题文件
│   ├── engineering/               # 真实需求开发：按模块组织
│   │   ├── README.md              # 可选：当前 specs 索引
│   │   ├── <module>/
│   │   │   ├── <spec-slug>.md     # 普通需求：单文件 spec
│   │   │   └── <change-slug>/     # 大型需求可选目录：spec.md/design.md/tasks.md/verification.md
│   │   └── archive/               # 可选：已被替代/过时的历史 spec
│   ├── solutions/                 # 长期可复用经验/解决方案
│   ├── discussions/               # 讨论原稿、结论摘要（按需查阅，非权威）
│   ├── research/                  # 调研报告（按需查阅，非权威）
│   ├── reviews/                   # 独立评审报告（设计/代码/QA）
│   └── source/                    # 逐字稿、外部原文、原始素材（追溯用）
└── src/
```

### 4.2 各层职责与权威来源

| 信息 | 权威位置（SSoT） | 说明 |
|---|---|---|
| 项目目标与高层产品需求 | `docs/product.md` | 具体功能行为放在 engineering spec |
| 总体架构、分层、模块依赖 | `docs/architecture/README.md` | 只写稳定跨模块结构；长主题拆 `architecture/<topic>.md`；不写具体功能需求 |
| 架构决策与原因 | `docs/adr/NNNN-*.md` | 架构/模块/spec 只链接，不重复理由 |
| 领域术语 | `GLOSSARY.md` | 统一命名，按需创建 |
| UI 设计系统 | `DESIGN.md` | 与功能设计/engineering spec 区分 |
| 模块长期设计、接口、数据模型、状态 | `docs/modules/<module>.md`（大模块可目录化） | 稳定契约；具体需求放 engineering 并链接 |
| 需求/变更规范、设计增量与验收标准 | `docs/engineering/<module>/<spec-slug>.md`（大变更目录中的 `spec.md`/`design.md`） | 一个 spec 对应一个能力/需求；状态标明是否已实现 |
| 任务与依赖状态 | spec 的 Tasks 部分或 `tasks.md` | 唯一任务状态来源；不要同时维护第二份任务表 |
| 验证证据 | spec 的验证部分或 `verification.md` | 记录实际命令/结果/限制；原始日志留在工具/CI |
| 独立评审全文 | `docs/reviews/YYYY-MM-DD-<target>-<type>.md` | spec 中记录 verdict、阻塞项与链接 |
| 交付记录 | Git Commit / PR 元数据 | spec 只记录 commit/PR 链接与状态 |
| 历史方案 | 状态 `superseded` 的 spec / `docs/engineering/archive/` / ADR | 不作为当前行为依据 |
| 长期可复用知识 | `docs/solutions/`、测试/lint、`CODING_STANDARDS.md`、ADR | `AGENTS.md` 不承载全部知识 |
| 讨论/调研/原始素材 | `docs/discussions/`、`docs/research/`、`docs/source/` | 非权威；确认后的结论提炼到正式文档并引用原稿 |

**引用规则**：一个事实只在权威位置维护；其他位置写相对链接或 ID。避免 architecture 与 spec 重复、module 文档与 change design 重复、多个任务表并存、测试结果多处粘贴、当前知识与历史归档混放。

### 4.3 按复杂度的最小文档集合

| 复杂度 | 最小必要产物 | 可省略 |
|---|---|---|
| **Small Fix（Path D）** | 代码 + 测试/验证记录（commit/PR 描述或简短记录即可）；Bug 先定位根因再修复 | 独立 spec/design/tasks 文件、独立 review 报告（高风险时再加）、archive |
| **Standard Feature（Path C）** | 单个 `docs/engineering/<module>/<spec-slug>.md`：目标、验收标准、设计要点、Tasks、验证记录 | 独立 `design.md`/`tasks.md`/`verification.md`、完整评审报告（按需保存） |
| **Large Change（Path B）** | `engineering/<module>/<change-slug>/` 按需拆分 `spec.md`、`design.md`、`tasks.md`、`verification.md`；更新受影响的 architecture/modules/ADR；评审报告放 `docs/reviews/` | 所有 ticket 独立成文件（简单 ticket 仍可写在 `tasks.md`） |
| **Greenfield（Path A）** | `AGENTS.md`、`docs/product.md`、`docs/architecture/README.md`（可从简）、`docs/modules/README.md`；首个需求按 C/B 走 | 初始化阶段不创建所有未来模块文档、完整 roadmap、空壳 ADR/设计文档 |

规则：不生成只有标题和占位符的空壳文档；过程信息没有长期价值就不永久保存。

### 4.4 生命周期、同步与归档

用简单状态字段 + 文件位置表示状态，不引入复杂状态机：

| 状态 | 位置 / 标记 | 规则 |
|---|---|---|
| 讨论中 | `discussions/`、`research/` 或对话 | 非权威，不写入架构/模块/spec 的已确认内容 |
| 草稿/待开发 | engineering spec `状态：draft` 或 `active` | 描述计划与需求，不得写成已实现；未完成不标 `implemented` |
| 开发中 | Tasks 中 `in-progress` + Git 工作区 | 更新任务状态与下一步备注；不归档 |
| 已验证/已实现 | spec `状态：implemented` + 验证记录 | 必须有实际验证证据；未运行/失败项如实记录 |
| 被替代/过时 | `状态：superseded` + 链接新 spec；必要时移到 `engineering/archive/` | 旧的当前行为描述不再作为依据；过时知识同步清理 |
| 已交付 | Git Commit / PR / 合并/部署状态 | 区分 Implemented / Verified / PR Ready / Merged / Deployed，不把“开了 PR”当“已合并/已部署” |

同步规则：
- 开发中修改设计时更新 spec/design，并在变更记录或 ADR 说明重要原因。
- 实现完成后，更新受影响的 module/architecture/ADR 文档；只写已经验证的实际结构。
- 不要求单独的 archive 步骤；spec 状态与链接已足够，只有目录杂乱或明确要求时才移动到 `engineering/archive/`。

### 4.5 上下文路由与恢复

`AGENTS.md` 只放：项目一句话定位、真正影响行为的核心约束、文档导航链接、常用命令（测试/lint/build）。不复制业务、架构和规范细节。

**开始 Ticket 时的阅读顺序**：

1. `AGENTS.md`
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`
4. 当前 `docs/engineering/<module>/<spec>.md`（或大变更目录的 `spec.md` + `design.md`）
5. 当前 Ticket（Tasks 部分）
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`、`docs/discussions/`、`docs/source/`

**Bug 修复**：`AGENTS.md` → 相关模块文档 → 代码与测试 → 必要时 ADR/历史 spec。

**中断恢复**：新会话根据 Tasks 中 `in-progress`/`pending` 状态、下一步备注、spec/design 约束、验证记录和 `git status/diff` 继续，不依赖旧聊天记录。无需额外的进度文档；如果是大变更且确有需要，可在 change 目录加一个简短 `progress.md`，但不得重复任务状态。

---

## 5. Ticket Execution Loop

默认使用适配 Skill `ticket-loop`（`.codebuddy/skills/ticket-loop/`）执行，一次只处理一个可执行 Ticket：

1. **读取上下文**：按 4.5 的阅读顺序；确认 Ticket 目标、范围、依赖、验收条件。
2. **Implement**：默认编码方法 `tdd`（备选 `test-driven-development`，二者不混用）；Bug 先用 `systematic-debugging` 定位根因；复用现有模式，不扩大范围，不擅自改变已确认设计。
3. **Verify**：运行与风险匹配的检查（测试 / 类型检查 / lint / build / 必要的集成或浏览器验证）；遵循 `verification-before-completion`，以本次实际输出为证据。
4. **Review**：默认 `ce-code-review`（只报告，不自动修改）；高风险或需双轴审查时可加 Matt `code-review`；完整评审报告需要保留时放 `docs/reviews/`。
5. **Fix & Reverify**：修复阻塞问题后重新运行受影响的验证；Review 与修复职责分离。
6. **Commit**：通过验证与审查后，每个 Ticket 形成一个逻辑 Commit（默认 `ce-commit` 或等价 git commit）；只包含相关变更，不混入无关重构。
7. **Update**：更新 Ticket 状态、验证证据、Review 结论、Commit 链接；若实现导致设计/规范变化，同步更新 engineering spec / module 文档。
8. **Stop**：完成当前 Ticket 后停下，由用户决定是否继续下一个 Ticket。

上游 `implement` / `implement-spec` 采用先 commit 后 review 的顺序，与上述流程冲突，默认不使用；`ce-work`、`subagent-driven-development` 等更重的执行器保留为复杂场景备选。

---

## 6. 交付与权限边界

| 操作 | 默认权限 |
|---|---|
| 读取/搜索文件、本地测试、lint、build、类型检查 | 自动执行 |
| 修改代码/文档、运行本地非破坏命令 | 按任务授权执行 |
| Ticket 完成后的本地 Commit | 默认允许（仅包含该 Ticket 相关文件） |
| `git push`、创建/更新 PR | 需要用户明确授权 |
| Merge、Deploy、发布、Canary | 需要用户明确批准 |
| 向外部 Issue/评论/PR 反馈系统写入 | 需要用户明确授权 |
| 删除有未提交工作的分支、重写共享 Git 历史 | 默认禁止 |

可参考 `finishing-a-development-branch` 做分支收尾决策；需要 PR 时按授权使用 `ce-commit-push-pr` 或 `pr`；不默认自动跟进/合并/部署。

---

## 7. Learning 与知识沉淀

Learning 按需触发（有真实、可复用、别的载体无法替代的经验时才做），按最便宜的持久形式分流：

| 经验类型 | 沉淀位置 |
|---|---|
| 可自动验证的业务约束 | 测试 |
| 可自动识别的代码问题 | lint / 类型规则 |
| 局部非显而易见的实现原因 | 代码注释 |
| 跨模块架构知识 | `docs/architecture/` 或 `docs/modules/` |
| 重要且难逆转的决策 | `docs/adr/` |
| 功能行为规范/变更记录 | `docs/engineering/`（状态、结论、链接） |
| 可复用问题解决方案 | `docs/solutions/` |
| AI 核心约束/导航 | 精简的 `AGENTS.md`（仅在必要时，避免无节制增长） |
| 可重复使用的开发能力 | Skill Library（经对照测试后纳入/修改） |

推荐技能：`ce-compound`（判定是否值得沉淀与落点）、`/retro`（开发环境摩擦复盘，手动）、`writing-for-agents`（维护 AGENTS.md/文档）、`writing-skills`（Skill 改进）。GStack `learn` 不引入，避免与仓库内知识重复。

---

## 8. Skill 选择原则

详细清单与依赖见 `SKILL-REGISTRY.md`。默认路由摘要：

| 阶段 | 默认 | 可选 / 按需 |
|---|---|---|
| Discovery | 已有代码：`/grill-with-docs`（或 `grilling` + `domain-modeling`）；新想法：`/grill-me` / `ce-brainstorm` | `ce-ideate`、`brainstorming` |
| Research | `research`（事实调研）、`find-docs`（API 文档）、`ce-pov`（选型评估） | `ce-bakeoff`（重大多方案）、`prototype` / `ce-prototype` |
| Design | `domain-modeling` + `codebase-design`；`ce-doc-review` 审查 | `impeccable`（UI）、`/improve-codebase-architecture`（重构） |
| Specification | 直接写 `docs/engineering/...` spec；`templates/engineering-spec.md` | `ce-brainstorm`、`/to-spec`（需适配归并） |
| Planning | 在 spec 中维护 Tasks/Tickets | `/to-tickets`（大任务，非默认）；不使用独立重复 plan |
| Implementation | `ticket-loop` → `tdd`（备选 `test-driven-development`）；Bug：`systematic-debugging` | `using-git-worktrees`、`ce-work`（复杂）、`find-docs`、`impeccable`（UI 打磨） |
| Verification | `verification-before-completion` + `ce-code-review` | Matt `code-review`（双轴）、`ce-simplify-code`、`ce-test-browser`、`impeccable critique/audit`、`ce-debug` |
| Delivery | 本地 Commit（`ce-commit` / git）；按授权用 `ce-commit-push-pr` / `pr` / `finishing-a-development-branch` | `ce-resolve-pr-feedback`、`ce-babysit-pr`（需授权） |
| Learning | `ce-compound` | `/retro`、`ce-retro`、`writing-for-agents`、`writing-skills` |

规则：
- 标记为手动（`disable-model-invocation: true`）的技能需用户输入 `/技能名`，或使用其可自动调用的底层组合。
- 同一职责默认只用一个主要 Skill；不同时使用 `tdd` 与 `test-driven-development`，不同时使用多套任务/计划来源。
- 上游 Skill 原始输出不强行改格式；交接时把结论归并/链接到权威文档，不维护第二份副本。
- 未安装的候选（OpenSpec、Spec Kit、GSD、Planning with Files、GStack、Anthropic `skill-creator`）仅作 Reference/Candidate，按需再评估，不默认引入。

---

## 9. 迭代原则

先按本 V0.1 在真实任务中使用，记录摩擦点（重复环节、文档冗余、交接失败、权限/工具问题），只修真实问题，不提前增加阶段、脚本或自动化。需要变更流程时先改 `WORKFLOW.md`，再同步 `SKILL-REGISTRY.md` 与模板。
