---
name: dev-workflow
description: "个人 AI 开发流程 V0.1 入口：按双层模型与四条开发路径（Greenfield / Large Change / Standard Feature / Small Fix）组织需求、设计、Spec、Tickets、验证、交付与知识沉淀，并通过本地文档与 Ticket Loop 交接。用于在项目中使用本开发流程开始或继续开发任务时。"
---

# Dev Workflow V0.1

本技能是开发流程入口，不自动串联全部阶段。**默认走最短合理路径，由使用者决定走哪些阶段；每一步通过本地文档交接，不依赖历史聊天记录。**

完整规则在 `references/WORKFLOW.md`，文档模板在 `references/templates/`（均位于本技能目录下）。

## 1. 选择路径

| 路径 | 适用场景 | 执行阶段 |
|---|---|---|
| **A Greenfield** | 从零启动新项目 | Discovery → Research（按需）→ Architecture → Roadmap（按需）→ Change Loop |
| **B Large Change** | 新模块、大功能、架构变更 | 读架构/模块文档 → Spec & Design → Tickets → Ticket Loop → Change Verification → Delivery → 同步文档 → Learning（按需） |
| **C Standard Feature** | 普通功能 | 读相关上下文 → 简要 Spec/Design → Planning（按需）→ Ticket Loop → 更新文档（按需） |
| **D Small Fix** | 小 Bug、简单优化 | Understand → Implement → Verify/Review（按风险）→ Commit |

不确定路径时向用户确认；用户只问问题或单行修改时不用完整流程。

## 2. 本地文档布局

按需创建，不要求一次建全：

- `AGENTS.md`：核心约束 + 文档导航（参考模板 `references/templates/AGENTS.md`）
- `docs/product.md`：产品目标、用户、范围（按需）
- `docs/architecture/README.md`：总体架构 + 索引；长主题拆 `docs/architecture/<topic>.md`
- `docs/modules/README.md` 与 `docs/modules/<module>.md`：模块长期设计与契约
- `docs/engineering/<module>/<capability>.md`：当前已实现行为规范（current spec，状态 `implemented`）
- `docs/engineering/<module>/changes/<change-slug>.md`：增量变更（delta spec + 设计 + Tasks + 验证，状态 `draft/active/implemented`）；大型变更可拆同名目录
- `docs/engineering/<module>/archive/`：验证并合并进 current spec 后归档的历史变更（只追溯，不作为当前行为）
- 小型一次性需求可直接使用 `docs/engineering/<module>/<spec-slug>.md`（填写模板 `references/templates/engineering-spec.md`）
- 大变更可拆 `docs/engineering/<module>/changes/<change-slug>/{spec.md,design.md,tasks.md,verification.md}`
- `docs/modules/<module>.md` 顶部标明状态：`target`（目标架构/未实现）、`in-progress`（链接 change）、`verified`（已由代码与测试验证）；未验证内容不得写成当前事实
- `docs/adr/`：重要决策；`GLOSSARY.md`：领域术语；`DESIGN.md`：UI 设计系统（按需）
- `docs/reviews/`：独立评审报告（模板 `references/templates/review.md`）
- `docs/solutions/`：长期可复用经验
- `docs/discussions/`、`docs/research/`、`docs/source/`：按需查阅的原稿/调研/素材，非权威

规则：同一事实只在权威位置维护；不生成空壳文档；未验证/未实现的内容不得写成已完成；简单任务可合并产物；当前规范、增量变更、归档三者分开，验证通过后才合并到 current spec。

## 3. 各阶段默认技能

技能池已安装于项目 `.codebuddy/skills/`；标记手动的技能需用户 `/技能名` 触发。

- **Discovery**：已有代码 `/grill-with-docs`（等价 `grilling` + `domain-modeling`）；新想法 `/grill-me` 或 `ce-brainstorm`
- **Research**：`research`（事实）、`find-docs`（当前 API/版本文档）、`ce-pov`（选型评估）；重大方案按需 `ce-bakeoff`；无不确定性可跳过
- **Design**：`domain-modeling` + `codebase-design`；`ce-doc-review` 审查；UI 按需 `impeccable`；存量架构重构用 `/improve-codebase-architecture`
- **Specification**：把确认后的目标、验收标准、设计增量、Tasks 写入 `docs/engineering/...` spec；避免重复询问已确认需求
- **Planning**：在同一 spec 的 Tasks 部分（或 `tasks.md`）维护任务与依赖，唯一任务状态来源；大任务可 `/to-tickets` 拆分后归并
- **Implementation**：调用 `ticket-loop`（一次一个 Ticket：Implement → Verify → Review → Fix → Reverify → 同步产物 → Commit（代码+测试+文档同一提交））；编码默认 `tdd`，Bug 先 `systematic-debugging`
- **Verification**：`verification-before-completion`（实际命令与证据）；默认 `ce-code-review`（只报告不改代码，外部模型 cross-model 评审默认需要明确授权）；高风险可加 `code-review`；UI 可用 `ce-test-browser` / `impeccable critique|audit`
- **Delivery**：本地 Commit（`ce-commit` 或显式 git commit；注意 `ce-commit` 在默认分支会自动建分支且可能拆分提交）默认允许；`git push`、PR、merge、deploy、外部写入必须用户明确授权；`ce-commit-push-pr` 默认传 `babysit:off`
- **Learning（按需）**：`ce-compound` 判定沉淀；测试/lint/标准/ADR/architecture/module/solutions/AGENTS.md 按最便宜持久载体内分流；`retro` 用于环境复盘

规则：不同时使用 `tdd` 与 `test-driven-development`，不维护两套任务/规范来源；上游 Skill 输出在交接时归并/链接到权威文档。`to-tickets` 默认仅将确认后的 Tickets 合并回 change Tasks，外部 tracker 发布需授权；`ce-doc-review`/`research` 等外部模型或网络行为遵循授权边界。

## 4. 上下文读取与恢复

开始 Ticket 时只读必要文件：

1. `AGENTS.md`
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`
4. 当前 `docs/engineering/<module>/<spec>.md`（大变更读 `spec.md` / `design.md` / `tasks.md`）
5. 当前 Ticket 目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`、`docs/discussions/`、`docs/source/`

中断恢复：根据 spec/tasks 的状态与下一步备注、验证记录和 `git status/diff` 继续，不依赖旧聊天记录。

## 5. 完成标准

- 代码满足 Ticket 验收标准，必要验证真实执行并记录结果；Review 阻塞项已关闭或明确记录限制。
- 任务状态、验证证据、Commit 链接已更新；长期文档与代码一致。
- 完成后停下，由用户决定是否继续下一个 Ticket 或执行 Learning。
