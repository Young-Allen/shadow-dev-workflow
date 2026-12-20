# <需求 / 变更标题>

- **状态**：draft | active | implemented | superseded
- **模块**：<module-name>
- **关联**：`docs/architecture/README.md`、`docs/modules/<module>.md`、相关 ADR（按需）
- **日期**：YYYY-MM-DD

> 普通需求使用本单文件模板；大变更可复制为 `docs/engineering/<module>/<change-slug>/`，
> 按需拆成 `spec.md`、`design.md`、`tasks.md`、`verification.md`。无关小节可删除，不保留空壳。

## 目标与非目标

- 目标：
- 非目标：

## 需求与验收标准（Spec）

- [ ] 验收标准 1（可测试、可观察）
- [ ] 验收标准 2

## 设计要点（Design）

只写本次增量设计；长期结构写入 module/architecture 文档，重要决策写 ADR，这里用链接引用。

- 涉及模块与接口变化：
- 数据模型 / 状态 / 关键边界条件：
- 取舍与风险：

## Tasks / Tickets

唯一任务状态来源。小任务用清单；复杂 Ticket 可展开字段。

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
- 验证证据：
- Review 结论：
- Commit：

## 验证与评审

- 实际运行的命令与结果：
- 未运行 / 失败项（如实记录）：
- 独立评审报告：`docs/reviews/...`（如有）
- 结论：pass | fail | incomplete

## 交付记录

- Commit / PR：
- 已知限制 / 遗留问题：

## 变更历史（如适用）

- 被替代关系 / 重要设计变更原因：
