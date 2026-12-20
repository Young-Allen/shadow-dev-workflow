---
name: ticket-loop
description: "个人开发流程的 Ticket 执行适配：按 读取上下文 → Implement → Verify → Review → Fix/复验 → 同步产物 → Commit（代码+测试+文档同一逻辑提交） 完成一个 Ticket/小型变更。用于按 WORKFLOW V0.1 开发工程 spec 中的任务、修复 bug 或执行小型修改时。一次只处理一个可执行的 Ticket。"
---

# Ticket Loop

按 `WORKFLOW.md` 一次执行一个 Ticket 或小型变更。不要在同一个循环里顺手完成其他 Ticket。

## 1. 读取上下文

按项目实际结构定位并读取（缺失的文件跳过）：

1. `AGENTS.md`（核心约束与文档导航）
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`（注意状态：`target` / `in-progress` / `verified`，只有 `verified` 是已实现事实）
4. 当前变更/规范：优先 `docs/engineering/<module>/changes/<change-slug>.md`，再读受影响的 `docs/engineering/<module>/<capability>.md`（current spec）；小型单文件 spec 直接读
5. 当前 Ticket 的目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`

小型 Bug / 修改可能没有完整 spec：直接从用户请求中明确目标、范围边界和验收标准；信息不足以决定范围时先问一个关键问题。
若 Ticket 的前置依赖未完成或状态不明确，先报告，不要猜测。

## 2. 确认当前 Ticket

- 确认本次只做哪一个 Ticket（ID/标题）及其验收条件。
- 检查范围是否清晰；不修改无关功能，不擅自改变已确认的需求或设计。
- 若实现中发现必须改变已确认的设计/需求：先停下说明原因；已授权范围内才更新 change 文档/模块设计（模块状态未验证前不得改成 `verified`），重要决策记录到 ADR。

## 3. Implement

- 默认编码方法：`tdd`（可自动调用）；需要严格 Superpowers TDD 时改用 `test-driven-development`，二者不要同时使用。
- Bug 修复：先使用 `systematic-debugging` 定位根因，再写失败回归测试并修复；复杂跨模块故障可用 `ce-debug`。
- 遇到陌生的第三方 API/版本行为：使用 `find-docs`。
- 涉及界面时按需使用 `impeccable`（`polish` 等）。
- 复用项目已有实现模式；优先小步、可验证的修改。

## 4. Verify

- 运行与本次变更风险匹配的检查：单测、相关集成测试、类型检查、lint、build；UI 可加 `ce-test-browser`。
- 遵循 `verification-before-completion`：只能根据本次实际运行的命令与输出判断通过；不凭代码推理宣称成功。
- 记录实际执行过的命令、结果，以及未运行或失败的项目（环境缺失如数据库/外部服务不可用要如实写明）。

## 5. Review

- 默认使用 `ce-code-review`（只报告，不自动修改）。高风险或需要严格规格/规范双轴检查时，可追加 Matt `code-review`（若可用）。
- **授权边界**：`ce-code-review` 在部分场景会通过 cross-model 评审把 diff 发送给外部模型提供方。默认不允许外部模型调用；未获用户明确授权时，要求评审不启用外部模型（在项目 `.compound-engineering/config.yaml` 设置 `cross_model_review_mode: off`，或明确告知 Reviewer 不调用外部模型/外部服务）。不要使用 `apply:local` 自动改代码。
- 使用 `ce-doc-review` 审查设计/规范文档时，明确要求“只报告问题和建议、不直接修改文档”；审查发现由本阶段作者修改并记录。
- Reviewer 不直接改代码。需要保留完整评审报告时写入 `docs/reviews/YYYY-MM-DD-<target>-<type>.md`；若只记录结论，写入 change 文档的 Review 部分。
- 若当前环境没有可用的独立 Review 技能，明确说明并执行一次结构化自查（验收条件、架构约束、边界条件、回归风险、测试覆盖），标记为自查而非独立评审。

## 6. Fix & Reverify

- 逐条处理阻塞问题；非阻塞问题记录为遗留项，不擅自扩大范围。
- 修复后重新运行受影响的验证步骤。任何代码改动都可能使旧证据失效。

## 7. 同步产物（Commit 之前）

在提交之前，把本 Ticket 的所有产物更新完成并放进**同一个逻辑 Commit**：

- 更新当前 change/spec 中的 Ticket 状态（`in-progress` → `done`）、下一步备注、验收结果、实际验证证据（命令/结果/未运行或失败项）、Review 结论与报告链接。
- 若本次修改了长期结构/接口/状态：更新 `docs/modules/<module>.md`、`docs/architecture/README.md`，必要时更新/新增 ADR。只有经过验证的实际结构才可标记为 `verified`；变更文档保持 `active/implemented` 状态直到合并/归档。
- 检查 `git status --short` 与 `git diff`：上一 Ticket 遗留在工作区的文档修改不得带入下一个 Ticket；如果发现，先处理/提交干净再继续。
- 不生成与实际代码不符的文档；文档里的状态/验收勾选必须与本次验证证据一致。

Commit 关联：默认在 commit message 末尾加 trailer `Ticket: <T-xxx>` 作为稳定关联；**如果项目 AGENTS/commit 规范禁止内部编号、阶段或 spec 引用（例如 BeYourBrain），以项目规则为准**，改用清晰的 Conventional Commit，并在需要时用紧接的极小文档补充提交记录短 SHA。`tasks` 中可记录 `Commit: Ticket T-xxx` 或实际短 SHA。Commit 自身 SHA 无法包含在同一提交中；若必须写短 SHA，立即用一个极小的文档补充提交记录，确保只包含该记录、不混入下一 Ticket。

## 8. Commit

- 仅在验证通过、阻塞 Review 项关闭、产物已同步后提交。
- 将本 Ticket 的**代码、测试、任务状态与相关文档更新一起**形成一个逻辑 Commit。
- 显式 stage 本 Ticket 相关文件（如 `git add <files>`），不要 `git add -A` / `git add .`；不包含无关重构、无关文档或用户未要求的改动。
- Commit message 说明改了什么、为什么（符合项目约定；无项目约定时用 Conventional Commits），默认附 `Ticket: <T-xxx>`，若项目禁止内部编号则不加。
- 上游 `ce-commit` 会在默认分支上自动创建 feature 分支、并可能把变更拆成多个 Commit；若项目需要单 Ticket 单 Commit 或保持当前分支，请在调用时明确要求单提交/指定文件，或直接使用显式 `git add` + `git commit`。`ce-commit` 只做本地提交，不 push。
- 不修改/重写共享 Git 历史；不自动 `git push`、创建 PR、合并或部署。这些操作需要用户明确授权（`ce-commit-push-pr` 需授权并默认传 `babysit:off`，避免自动后续跟进）。

## 9. 汇报并停止

- 完成后汇报：完成内容、实际验证证据、Review 结论、Commit（含 `Ticket:` 关联）、遗留问题、是否还有下一个可执行 Ticket。
- 不要自动开始下一个 Ticket；由用户决定是否继续。只有产生真实、可复用的长期经验时，才建议写入 `docs/solutions/` 或更新 `AGENTS.md` 导航。
