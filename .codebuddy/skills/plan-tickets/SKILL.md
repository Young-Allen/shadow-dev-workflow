---
name: plan-tickets
description: "将已确认的 engineering spec、设计方案或需求对话拆分为可独立执行、验证、提交的垂直切片 Tickets（含依赖关系与验收条件），并直接写入当前变更文档的 Tasks 段（或大变更的 tasks.md），不依赖外部 tracker，不双写任务状态。"
---

# Plan Tickets

按 `WORKFLOW.md` 将已确认的规范或设计拆成可由 `ticket-loop` 逐个执行的 **Tickets**，并写入唯一的本地任务状态来源（不创建 `.scratch/` 副本，不默认发布外部 Issue）。

## 1. 读取上下文

按需读取（不读全仓库）：

1. 目标 `docs/engineering/<module>/changes/<change-slug>.md`（或小型单文件 spec）与受影响的 `docs/engineering/<module>/<capability>.md`
2. 相关 `docs/modules/<module>.md`、`GLOSSARY.md`、`docs/adr/`
3. 若尚未理解受影响代码，先做一次只读摸底（可用 `ce-explain`），识别适合前置的小幅 prefactoring（"Make the change easy, then make the easy change"）

若核心需求或设计仍不明确，先指出阻塞点，不靠猜测拆票。

## 2. 拆分原则

### 垂直切片（Tracer Bullet，默认）

- 每个 Ticket 切一条**窄而完整**的垂直路径（贯穿必要的数据/逻辑/接口/测试），而不是“先建全表 → 再写全部接口 → 再写全部测试”的水平分层。
- 每个 Ticket 完成后可独立验证、独立 Commit，不会把仓库留在半成品或红灯状态。
- 单个 Ticket 的规模控制在**一次干净上下文窗口**内可完成。
- 必要的 prefactoring 作为前置 Ticket 排在最前。

### 大范围机械重构的例外（Expand–Contract）

当改动涉及重命名公共符号、调整底层类型或跨模块迁移，单步修改会大面积破坏调用方时，不强行垂直切片，改用 **expand–contract** 序列：

1. **Expand**：并存引入新形态，保持旧形态可用、测试全绿。
2. **Migrate（分批）**：按包/目录拆成多个迁移 Ticket，均依赖 Expand，每批独立保持绿灯。
3. **Contract**：全部调用方迁移完成后再删除旧形态，依赖所有 Migrate Ticket。

## 3. 明确依赖与验收条件

每个 Ticket 必须包含：

- **ID 与标题**：如 `T-001`、使用项目领域术语（`GLOSSARY.md`），不写易过时的行号或冗长代码片段。
- **目标（What it delivers）**：从可观察行为出发说明该 Ticket 交付什么。
- **Blocked by**：明确前置 Ticket ID（无阻塞写 `无`）。
- **验收条件**：可测试、可验证的具体条款，供 `ticket-loop` 核对。
- **状态与记录位**：默认 `pending`，预留验证证据、Review 结论与 Commit 关联位。

## 4. 先向用户确认粒度

在写入文档前，先以简洁列表向用户展示拆分草案（ID、标题、Blocked by、交付行为），确认：

- 粒度是否合适（太粗还是太细）？
- 依赖边是否真实必要，有没有可以并行或合并的 Ticket？

用户确认后再落盘。

## 5. 写入唯一任务来源（SSoT）

- **标准变更**：直接写入当前 `docs/engineering/<module>/changes/<change-slug>.md`（或单文件 spec）的 `Tasks / Tickets` 章节。
- **大型变更**：写入 `docs/engineering/<module>/changes/<change-slug>/tasks.md`，并在主 spec 中链接。
- **单源原则**：不要同时在别处维护第二份任务表；若用户明确要求同步到 GitHub/Linear 等外部 tracker，需获明确授权后再发布，并把外部链接回填到 Tasks。

写入完成后，标明当前**最先可执行的 Frontier Ticket**（所有前置已满足的项），由用户决定是否进入 `ticket-loop`。
