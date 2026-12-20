# 上游调研记录

调研日期：2026-12-20。基于本地已安装的 `SKILL.md` 与上游仓库当前公开版本核对；未验证的内容不写入结论。

## 1. 版本与许可证

### 已安装（`.codebuddy/skills/`，`skills-lock.json` 锁定）

| 来源 | Commit | 许可证 | 数量 |
|---|---|---|---|
| `mattpocock/skills` | `6634aff` | MIT | 19 |
| `obra/superpowers` | `522986d` | MIT | 13 |
| `EveryInc/compound-engineering-plugin` | `2797c4f` | MIT | 27 |
| `upstash/context7` | `c06841e` | MIT | 1 |
| `pbakaus/impeccable` | `46fe6de` | Apache-2.0 | 1 |

### 候选（未安装，仅调研）

| 来源 | HEAD | 许可证 | 结论 |
|---|---|---|---|
| `Fission-AI/OpenSpec` | `b63cc4fb` | MIT | 借鉴 current/delta spec 与 archive 思想；需 CLI，目录偏重，不采用为默认工具 |
| `github/spec-kit` | `ef49c038` | MIT | 借鉴 `analyze`/`converge` 思想；Python/uv/PowerShell 依赖，与自建体系重叠 |
| `open-gsd/gsd-core` | `01b3f012` | MIT | 借鉴 Milestone→Phase→Plan 分层；完整框架耦合重 |
| `gsd-build/get-shit-done` | `bdcaab2c` | MIT | 不单独引入 |
| `OthmanAdi/planning-with-files` | `3cc19dff` | MIT | 跨会话计划文件，hooks/脚本较重；有恢复痛点时再评估 |
| `anthropics/skills`（`skill-creator`） | `c82f95bc` | Apache-2.0（技能目录 `LICENSE.txt`） | Skill 对照评估候选，改进自定义 Skill 时再评估 |
| `garrytan/gstack` | `5b0a06b` | MIT | 需完整 bundle + Bun + `~/.claude/skills/gstack` 路径，CodeBuddy 非官方宿主；仅 Reference |

## 2. 上游文档组织与交接机制

- **OpenSpec**：`openspec/specs/` 当前规范 + `openspec/changes/<id>/{proposal,design,tasks,delta specs}` + `archive/`；技能依赖 `openspec` CLI 与 `openspec init`。优点：current/delta 分离、归档同步；不足：不覆盖项目/模块架构文档，验证证据非一等产物。
- **GitHub Spec Kit**：`spec/plan/tasks` + `specify/clarify/analyze/checklist/converge`；强项是跨文档一致性与实现收敛检查；自带完整流程和 CLI 依赖，与另一套规范体系冲突。
- **Matt Pocock**：`GLOSSARY.md` + `docs/adr/`（`domain-modeling`）；`to-spec` / `to-tickets` 写 `.scratch/<feature>/`（手动技能，需要 `setup-matt-pocock-skills` 配置 tracker）；`writing-plans` 写 `docs/superpowers/plans/` 并衔接 Superpowers 执行器。优点：领域文档、垂直切片 Ticket、依赖关系；不足：产物位置分散、无 current spec 生命周期。
- **GStack**：`PRODUCT.md`、`DESIGN.md` 共享上下文；测试计划与分支关联；交付证据与 PR head 绑定；`learn` 状态保存在仓库外。未安装，仅借鉴共享上下文、交付状态分层与权限边界。
- **Compound Engineering**：统一计划 `docs/plans/YYYY-MM-DD-HHMM-*.md`（requirements-only → 完整计划）；`docs/solutions/` 经验；`.compound-engineering/config.yaml` 可配置 docs root；`ce-compound` 按最便宜持久载体分流知识（测试/lint/标准/solutions）。借鉴知识分流与统一计划避免重复的思想，不引入其完整目录体系。
- **Impeccable**：`PRODUCT.md` / `DESIGN.md` 作为 UI 共享上下文；子命令覆盖设计、审查与打磨。
- **Planning with Files**：`task_plan.md`、`findings.md`、`progress.md` 用于跨会话恢复；hooks/脚本较重，V0.1 用 spec + tasks 状态 + `git status` 替代，不引入。

## 3. 关键兼容性与发现

1. 以下 Matt 技能为 `disable-model-invocation: true`（仅用户 `/命令` 触发）：`grill-me`、`grill-with-docs`、`to-spec`、`to-tickets`、`implement`、`implement-spec`、`improve-codebase-architecture`、`retro`、`wayfinder`、`setup-matt-pocock-skills`。可用底层自动技能组合替代（如 `grilling` + `domain-modeling`）。
2. Superpowers 技能正文用 `superpowers:<name>` 命名空间，CodeBuddy 中对应去前缀同名技能；未安装 `using-superpowers`，避免每次对话强制触发。
3. `implement` 的顺序是先 commit 再 `code-review`，与“先验证审查、再提交”冲突；因此默认使用自有轻量适配 `ticket-loop`。
4. `writing-plans` 默认路径为 `docs/superpowers/plans/` 并强制衔接 Superpowers 执行器；与本地 spec/tasks 体系容易重复，仅按需使用并归并。
5. `ce-dogfood`、部分 GStack 审查会修改代码或提交，与验证/修复分离冲突；不作为默认验证。
6. GStack 多个技能硬编码 `~/.claude/skills/gstack/bin/*` 并依赖 Bun 编译工具，无法作为单个项目级 Skill 直接移植；OpenSpec/Spec Kit 需要额外 CLI/Python 环境。
7. 许可证：`upstash/context7` 为 MIT；`impeccable` 为 Apache-2.0；`anthropics/skills` 根仓库元数据未声明统一许可证，但 `skills/skill-creator/LICENSE.txt` 为 Apache-2.0。

## 4. V0.1 设计结论

- 不安装 OpenSpec CLI，采用本地 `docs/architecture`、`docs/modules`、`docs/engineering`、`docs/adr`、`docs/research`、`docs/discussions`、`docs/reviews`、`docs/source`、`docs/solutions` 文档体系；保留其 current/plan/archive 的**思想**（状态字段 + 单一权威来源）。
- 默认编码方法 `tdd` / Bug 用 `systematic-debugging`；默认 Review `ce-code-review`（只报告）；全局完成 Gate `verification-before-completion`；交付默认仅本地 Commit，push/PR/merge/deploy 需授权。
- 仅新增一个轻量适配 Skill：`ticket-loop`；其余使用上游原技能。
- 旧版重型原型（`catalog/`、`workflows/`、旧 `templates/`、`docs/changes/`、`dev-workflow`、`artifact-handoff`）已移除。
