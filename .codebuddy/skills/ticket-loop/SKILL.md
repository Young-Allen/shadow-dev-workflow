---
name: ticket-loop
description: "个人开发流程的 Ticket 执行适配：按 Implement → Verify → Review → Fix → Reverify → Commit → Update 完成一个 Ticket/小型变更。用于按 WORKFLOW V0.1 开发工程 spec 中的任务、修复 bug 或执行小型修改时。一次只处理一个可执行的 Ticket。"
---

# Ticket Loop

按 `WORKFLOW.md` 一次执行一个 Ticket 或小型变更。不要在同一个循环里顺手完成其他 Ticket。

## 1. 读取上下文

按项目实际结构定位并读取（缺失的文件跳过）：

1. `AGENTS.md`（核心约束与文档导航）
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`
4. 当前需求 spec：`docs/engineering/<module>/<spec-slug>.md`；大变更目录读 `spec.md` / `design.md` / `tasks.md`
5. 当前 Ticket 的目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`

小型 Bug / 修改可能没有完整 spec：直接从用户请求中明确目标、范围边界和验收标准；信息不足以决定范围时先问一个关键问题。
若 Ticket 的前置依赖未完成或状态不明确，先报告，不要猜测。

## 2. 确认当前 Ticket

- 确认本次只做哪一个 Ticket（ID/标题）及其验收条件。
- 检查范围是否清晰；不修改无关功能，不擅自改变已确认的需求或设计。
- 若实现中发现必须改变已确认的设计/需求：先停下，说明原因，更新 spec/design/module 文档后再继续（重要决策记录到 ADR 或变更历史）。

## 3. Implement

- 默认编码方法：`tdd`（可自动调用）；需要严格 Superpowers TDD 时改用 `test-driven-development`，二者不要同时使用。
- Bug 修复：先使用 `systematic-debugging` 定位根因，再写失败回归测试并修复；复杂跨模块故障可用 `ce-debug`。
- 遇到陌生的第三方 API/版本行为：使用 `find-docs`。
- 涉及界面时按需使用 `impeccable`（`polish` 等）。
- 复用项目已有实现模式；优先小步、可验证的修改。

## 4. Verify

- 运行与本次变更风险匹配的检查：单测、相关集成测试、类型检查、lint、build；UI 可加 `ce-test-browser`。
- 遵循 `verification-before-completion`：只能根据本次实际运行的命令与输出判断通过；不凭代码推理宣称成功。
- 记录实际执行过的命令、结果，以及未运行或失败的项目。

## 5. Review

- 默认使用 `ce-code-review`（只报告，不自动修改）。高风险或需要严格规格/规范双轴检查时，可追加 Matt `code-review`（若可用）。
- Reviewer 不直接改代码。需要保留完整评审报告时，写入 `docs/reviews/YYYY-MM-DD-<target>-<type>.md`。
- 若当前环境没有可用的独立 Review 技能，明确说明并执行一次结构化的自查清单（验收条件、架构约束、边界条件、回归风险、测试覆盖），将其标记为自查而非独立评审。

## 6. Fix & Reverify

- 逐条处理阻塞问题；非阻塞问题记录为遗留项，不擅自扩大范围。
- 修复后重新运行受影响的验证步骤。任何代码改动都可能使旧证据失效。

## 7. Commit

- 仅在验证通过、阻塞 Review 项关闭后提交。
- 每个 Ticket 形成一个逻辑 Commit；只包含本 Ticket 相关文件，不混入无关重构。
- 默认使用 `ce-commit` 或直接 `git commit`；提交信息说明改了什么、为什么。
- 不修改/重写共享 Git 历史；不自动 `git push`、创建 PR、合并或部署。这些操作需要用户明确授权。

## 8. Update

- 更新当前 spec / tasks：
  - Ticket 状态（pending / in-progress / done）
  - 实际验证结果（命令与结果、未运行/失败项）
  - Review 结论与报告链接
  - Commit SHA / PR 链接
- 若本次修改了长期结构/接口/状态，更新 `docs/modules/<module>.md`、`docs/architecture/README.md`，必要时新增/更新 ADR。
- 只有产生真实、可复用的长期经验时，才建议写入 `docs/solutions/` 或 `AGENTS.md` 导航；不要每次自动追加规则。
- 完成后停止并汇报：完成内容、验证证据、Review 结论、Commit、遗留问题、是否还有下一个可执行 Ticket。不要自动开始下一个 Ticket。
