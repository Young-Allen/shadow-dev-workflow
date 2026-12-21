---
name: dev-workflow
description: "个人 AI 开发流程 V0.2 入口：按双层模型与四条开发路径（Greenfield / Large Change / Standard Feature / Small Fix）组织需求、设计、Spec、Tickets、验证、交付与知识沉淀，并通过本地文档与 Ticket Loop 交接。用于在项目中使用本开发流程开始或继续开发任务时。"
---

# Dev Workflow V0.2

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

选定 **Path B（Large Change）** 或 **Path C（Standard Feature）** 后，将本次选中的阶段清单写入当前环境的 Todo/步骤清单工具并逐项推进（无内置 Todo 工具时在回复中显式跟踪）。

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

## 3. 各阶段默认技能（V0.2 精简 16 技能）

默认只安装 16 个核心技能（3 自有 + 13 上游），减少同类触发词冲突：

- **Discovery**：`grilling`（追问澄清）+ `domain-modeling`（领域术语与 ADR）
- **Research**：`ce-explain`（存量代码只读理解，补齐 how/why）、`research`（一手外部调研）、`find-docs`（当前版本三方库文档）；无不确定性可跳过
- **Design**：`codebase-design`（深模块/接口设计准则）+ `domain-modeling`；UI 项目按需临时加装 `impeccable`
- **Specification**：直接用本地模板写入 `docs/engineering/...` spec；不重复询问已确认需求
- **Planning**：小任务直接在 spec 的 Tasks 段列清单；大任务用自有 `plan-tickets` 做垂直切片与依赖拆分，直接写入同一 Tasks 段（唯一任务状态来源，不依赖外部 tracker）
- **Implementation**：调用 `ticket-loop`（一次一个 Ticket：读取上下文 → Implement → Unslop → Verify → Review → Fix & Reverify → 同步产物 → 单一逻辑本地 Commit）；编码默认 `tdd`，Bug 先 `systematic-debugging`
- **Verification**：`verification-before-completion`（真实命令与输出证据）；默认 `ce-code-review`（只报告不改代码，外部模型 cross-model 评审默认需用户明确授权）
- **Delivery**：安全的本地步骤由 Agent 完成——本地 Commit（显式 `git add` / `git commit` 或受控 `ce-commit`）+ 交付前用 `pr` 生成 PR 标题/正文/验证证据及待执行命令；`git push`、创建 PR、merge、deploy 必须交由用户判断并明确授权
- **Learning（按需）**：`ce-compound` 判定沉淀（带硬门槛，默认不改根 `AGENTS.md`）；按最便宜持久载体分流至测试/lint/标准/ADR/模块文档/`docs/solutions/`

规则：不同时使用 `tdd` 与 `test-driven-development`，不维护两套任务/规范来源；上游 Skill 输出在交接时归并/链接到权威文档；低频、前端或元工具技能（如 `impeccable`、`ce-doc-review`、`ce-pov`、`ce-commit-push-pr`、`retro`、`writing-skills` 等）保留在源仓库 `optional-skills/` 按需加装。

## 4. 上下文读取与恢复

开始 Ticket 时只读必要文件：

1. `AGENTS.md`
2. `docs/architecture/README.md` 相关部分
3. `docs/modules/<module>.md`
4. 当前 `docs/engineering/<module>/changes/<change-slug>.md` 及受影响的 `<capability>.md`（小型单文件 spec 直接读）
5. 当前 Ticket 目标、依赖、验收条件、状态
6. 按需读取相关代码、测试、`docs/adr/`、`docs/reviews/`、`docs/research/`、`docs/discussions/`、`docs/source/`

中断恢复：根据 spec/tasks 的状态与下一步备注、验证记录和 `git status/diff` 继续，不依赖旧聊天记录。

## 5. 完成标准

- 代码满足 Ticket 验收标准，必要验证真实执行并记录结果；Review 阻塞项已关闭或明确记录限制。
- 任务状态、验证证据、Commit 链接已更新；长期文档与代码一致。
- 完成后停下，由用户决定是否继续下一个 Ticket、执行 push/PR 或进入 Learning。
