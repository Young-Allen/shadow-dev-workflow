---
name: ticket-loop
description: "个人开发流程 V0.2 的单 Ticket 闭环执行器：严格上下文路由 → 最小改动/TDD 或根因排查 → Review 前去 AI 腔（Unslop）→ 真实证据验证 → 只读 Review → 修复复验 → 同步产物与沉淀门槛 → 单一逻辑本地 Commit 并停止。一次只处理一个可执行 Ticket。"
---

# Ticket Loop

按 `WORKFLOW.md` 一次从头到尾只执行一个可执行 Ticket（或小型变更），完成后停下汇报，绝不自动开始下一个 Ticket。

## 核心护栏（全程生效）

- **步骤清单绑定（Todo binding）**：在改第一行代码前，将本 Ticket 步骤（`理解上下文 → 实现 → Unslop → 验证 → Review → 修复复验 → 同步产物 → 本地提交`）写入当前环境的 Todo/步骤清单工具并逐项勾选；若当前 harness 无内置 Todo 工具，则在回复中显式跟踪进度。
- **最小改动（Minimal diff）**：只修改本 Ticket 必需的文件和代码行。不顺手重构无关代码、不改无关注释、不添加未要求的可配置项或过度抽象。
- **造杠杆脚本（Build the lever）**：遇到跨多文件的重复编辑、机械迁移或批量校验，编写并运行确定性脚本，而不是手工逐行改。
- **连错 2 次质疑前提（Attack the premise）**：基于同一假设连续 2 次修复失败时，立刻停下。明确写出当前假设，重新检查真实根因并验证前提，严禁盲目尝试第 3 个补丁。
- **严格权限与单一事实来源**：不双写任务状态；未经用户明确授权，绝不执行 `git push`、创建/更新 PR、merge、deploy 或调用外部跨模型评审。

## 1. 读取上下文与只读摸底

按项目实际结构定位并读取最小必要上下文（缺失的文件跳过，不读全仓库）：

1. `AGENTS.md`（核心约束、commit 规范与文档导航）
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`（注意状态：`target` / `in-progress` / `verified`，只有 `verified` 是已实现事实）
4. 当前变更与规范：优先 `docs/engineering/<module>/changes/<change-slug>.md`，再读受影响的 `docs/engineering/<module>/<capability>.md`（current spec）；小型单文件 spec 直接读
5. 当前 Ticket 的目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`

补充规则：
- 若触及不熟悉的存量模块，先做一次**只读摸底**（调用 `ce-explain` 梳理现有调用链与机制，必要时查 `git log` 确认历史设计动机，避免误删合理的历史兼容逻辑），再动手改代码。
- 小型 Bug/修改无完整 spec 时，从用户请求中明确目标、范围边界与验收标准；信息不足以决定范围时先问一个关键问题。
- 若前置依赖未完成或状态不明确，先停下报告，不要猜测。
- 动手前用 3–5 行复述：本 Ticket 目标、验收条件、非目标与最小改动范围。

## 2. Implement

- **新功能 / 行为变更**：默认遵循 `tdd`（先针对可观察行为写失败测试 → 亲眼看到失败 → 写最小实现使其通过）；若需严格 Superpowers TDD 可改用 `test-driven-development`，二者不要混用。
- **Bug 修复**：先使用 `systematic-debugging` 复现问题并定位根因，保留修复前的失败复现输出，再写回归测试并修复。
- **陌生第三方 API / 版本行为**：先用 `find-docs` 查证，不凭记忆猜 API。
- 保持核心逻辑纯洁，在系统边界校验不可信输入；复用项目已有模式；不擅自改变已确认的设计或需求（确需变更时先停下说明原因并获确认）。

## 3. Pre-Review Unslop（Review 前去 AI 腔）

在最终验证与 Review 前，通读当前 `git diff`，清理典型 AI 冗余：

- 删除只复述代码字面意思的解说型注释（保留解释“为什么/非显而易见约束”的注释）。
- 删除一次性包装函数、死代码、未要求的防御性 fallback shim 与无关改动。
- 核对测试是否断言**可观察行为**，没有为了变绿而弱化断言或把核心逻辑 mock 掉。

## 4. Verify（只认真实产物与输出）

遵循 `verification-before-completion`：

- 在最新代码上运行与风险匹配的检查：类型检查、lint、单测、相关集成/契约测试、build（UI 变更按需补充浏览器验证）。
- 记录实际执行的命令与真实输出（Bug 修复需包含修复前失败 + 修复后通过证据）；绝不凭编译通过或肉眼读代码宣称“已通过”。
- 受本 Ticket 影响的检查必须真实通过；因本地环境缺失（如数据库/Docker/外部服务未启动）导致无法运行或失败的无关项，**必须如实记录为未运行/环境限制**，不得掩盖或伪造通过。

## 5. Review（只读分离）

- 默认使用 `ce-code-review`（只报告，不自动修改代码）。高风险或需双轴审查时可按需追加 `code-review`。
- **外部模型授权边界**：`ce-code-review` 部分场景可能通过 cross-model 评审向外部模型发送 diff。默认**不授权**外部模型调用；未获用户明确同意时，要求评审不启用外部模型（在 `.compound-engineering/config.yaml` 设 `cross_model_review_mode: off` 或明确告知 Reviewer 不调用外部模型）。禁止 `apply:local` 自动改代码。
- 重点核查双轴：(a) 规格、验收条件与边界情况是否全部满足；(b) 代码简洁性、安全性与状态不变量。
- 非平凡变更可将完整评审报告写入 `docs/reviews/YYYY-MM-DD-<target>-<type>.md`，在变更文档中记录 verdict 与链接。
- 若当前环境没有可用的独立 Review 技能，明确说明并执行一次结构化自查（验收条件、架构约束、边界条件、回归风险、测试覆盖），明确标注为“自查”而非独立评审。

## 6. Fix & Reverify

- 修复所有阻塞项（P0）与达成一致的高优先级项（P1）；非阻塞项记为遗留，不擅自扩大范围。
- 最终修改后重新运行所有受影响的验证命令并确认通过；任何代码改动都会使旧验证证据失效。

## 7. 同步产物与沉淀门槛（Commit 之前）

在提交前完成所有本 Ticket 相关的产物更新，确保**代码、测试与文档进入同一个逻辑 Commit**：

- 在唯一任务来源（change/spec）更新本 Ticket 状态（`in-progress` → `done`）、下一步备注、验收结果、实际验证命令/输出（含未运行项说明）与 Review 结论。
- 若修改了长期结构/接口/状态，同步更新 `docs/modules/<module>.md`、`docs/architecture/README.md` 或 `docs/adr/`；只有经代码与测试验证的实际结构才可标为 `verified`。
- 检查 `git status --short` 与 `git diff`：上一 Ticket 遗留的文档修改不得混入本 Ticket；文档中的状态与勾选必须与真实证据一致。
- **沉淀门槛（Compounding Gate，默认不沉淀）**：常规实现或单模块 Bug **不要更新根 `AGENTS.md`**（代码 + 回归测试本身就是修复）。仅当出现跨模块可复用、无法靠类型/lint/测试自动兜底、且属于全局不变量或重复（≥ 2 次）踩坑的经验时，才通过 `ce-compound` 提议沉淀（最多 1–2 条），并按最便宜持久载体分流至测试、lint、`docs/solutions/` 或子模块 `AGENTS.md`。

## 8. 单一逻辑本地 Commit 并停止

- 检查 `git status --short` 与 `git diff --cached --stat`。
- 显式暂存仅属于本 Ticket 的文件（`git add <files>`，严禁 `git add -A` / `git add .`），不混入无关重构或无关文档。
- **Commit 规则**：
  - Commit message 说明改了什么、为什么（符合项目约定；无约定时用 Conventional Commits）。
  - 默认在末尾附 trailer `Ticket: <T-xxx>` 作为稳定关联；**若项目 `AGENTS.md` 或提交规范禁止内部编号/阶段引用（如 BeYourBrain），以项目规则为准**，不加 `Ticket:` trailer；如必须在 Tasks 中记录短 SHA，紧接一个极小的纯文档补充提交，绝不留给下一个 Ticket。
  - 上游 `ce-commit` 在默认分支会自动建 feature 分支且可能拆成多个提交；若需要单 Ticket 单提交或留在当前分支，调用时明确要求单提交/指定文件，或直接使用显式 `git add` + `git commit`。
- **严禁自动远程操作**：不执行 `git push`、创建 PR、merge、deploy 或改写共享历史。若变更已完成且用户准备交付，可按需用 `pr` 技能准备好 PR 标题、正文、验证证据及待执行的 `git push` / `gh pr create` 命令，交由用户判断是否执行。
- **停止并汇报**：输出改动摘要、真实验证命令与输出（含未运行项）、Review verdict、Commit SHA/关联、遗留问题以及下一个可执行 Ticket，由用户决定是否继续。
