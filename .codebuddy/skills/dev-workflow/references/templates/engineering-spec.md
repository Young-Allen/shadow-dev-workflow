# <标题>

- **类型**：change-spec（增量变更）| current-spec（当前已实现行为规范，通常在 `docs/engineering/<module>/<capability>.md`）
- **状态**：draft | active | implemented | archived | superseded
- **模块**：<module-name>
- **关联**：`docs/architecture/README.md`、`docs/modules/<module>.md`、相关 ADR、受影响的 current spec（按需）
- **日期**：YYYY-MM-DD

> 路径：
> - 增量变更：`docs/engineering/<module>/changes/<change-slug>.md`（或大型变更拆分目录）
> - 当前行为规范：`docs/engineering/<module>/<capability>.md`
> - 归档：`docs/engineering/<module>/archive/YYYY-MM-DD-<change-slug>.md`
> - 小型一次性需求可用单文件 `docs/engineering/<module>/<spec-slug>.md`
>
> 未验证的变更不要写成当前已实现行为；无关小节可删除，不保留空壳。

## 目标与非目标

- 为什么需要这个变更：
- 目标：
- 非目标：

## 增量规范（change-spec）

- **ADDED**（新增行为/验收标准）：
  - [ ] 可测试的验收标准
- **MODIFIED**（修改已有 `docs/engineering/<module>/<capability>.md` 的行为）：
- **REMOVED**（移除/废弃的行为）：

## 当前行为规范（current-spec / 合并归档后）

仅描述已经实现并验证的行为；进行中的变更不得提前写入本节或 current spec。

- [ ] 行为与验收标准

## 设计要点（Design）

只写本次增量设计；长期结构写入 module/architecture 文档，重要决策写 ADR，这里用链接引用。

- 涉及模块与接口变化：
- 数据模型 / 状态 / 关键边界条件：
- 取舍与风险：

## Tasks / Tickets

唯一任务状态来源。小任务用清单；复杂 Ticket 可展开字段。Commit 前同步状态、验证证据、Review 结论，并将代码、测试、文档一起提交。

| ID | 任务 | 依赖 | 验收条件 | 状态 | Commit |
|---|---|---|---|---|---|
| T-001 |  | 无 |  | pending |  |

Ticket 展开（按需）：

### T-001: <标题>

- 目标与范围：
- 规格 / 设计引用：
- 依赖：
- 验收条件：
- 状态：pending | in-progress | done
- 验证证据（实际命令/结果/未运行或失败项）：
- Review 结论：
- Commit（`Ticket: T-001` trailer）：

## 验证与评审

- 实际运行的命令与结果：
- 未运行 / 失败项（如实记录）：
- 独立评审报告：`docs/reviews/...`（如有）
- 结论：pass | fail | incomplete

## 交付记录

- Commit / PR：
- 已知限制 / 遗留问题：

## 归档与替代关系（按需）

- 合并到哪个 current spec / 哪个变更替代了它 / 归档日期：
