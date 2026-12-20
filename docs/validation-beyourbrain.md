# BeYourBrain 试点验证记录

日期：2026-12-20
试点项目：`Young-Allen/BeYourBrain`（本地 `d:/project/BeYourBrain`，分支 `main`，未 push）
试点目标：验证模块详细设计、需求规范、Ticket 拆分、增量实现、Verify、Review、Commit、文档更新与跨会话恢复。

## 1. 试点任务

为 BeYourBrain 增加无依赖的文档相对链接检查能力 `pnpm check:docs`（`scripts/check-docs.mjs` + 测试），用于守护其相对链接与 SSOT 文档体系。

- Change：`docs/engineering/tooling/changes/add-docs-link-check.md`（active）→ 实现后合并到 `docs/engineering/tooling/docs-link-check.md`（current-spec）并归档到 `docs/engineering/tooling/archive/2026-12-20-add-docs-link-check.md`（archived）。
- T-001：实现检查脚本、测试、package script，并更新 change Tasks/验证/Review 后一起提交。
- T-002：在干净工作区继续，发布 current spec、归档变更、更新 `docs/README.md` 入口后提交。

提交（均在 BeYourBrain `main`，未 push）：

- `f438705 feat(tooling): add docs link integrity check`（代码 + 测试 + package.json + change 文档）
- `55ffa97 docs(tooling): record docs link checker commit`（紧接记录 Commit 哈希的极小文档提交）
- `6c2b97a docs(tooling): publish docs link check capability spec`（current spec + archive + docs/README 入口）

## 2. 验证结果

| 命令 | 结果 |
|---|---|
| `pnpm.cmd check:docs` | 通过：`29 files, 103 relative links, 0 broken` |
| `pnpm.cmd check:deps` | 通过（9 workspace packages，0 cycles） |
| `pnpm.cmd -r typecheck` | 全部通过 |
| `pnpm.cmd exec vitest run --project contracts tests/contracts/check-docs.test.ts` | 3/3 通过 |
| `pnpm.cmd test:contracts` 整套 | 未通过：现有 `extension-boundaries.test.ts` 依赖 PostgreSQL 16；环境无 Docker，`ECONNREFUSED 127.0.0.1:5432`；已如实记录，未改动相关代码 |
| BeYourBrain 基线 `pnpm.cmd -r test` | 同上，因 `packages/persistence` 的 PG 测试未运行导致退出码 1；非本次变更引入 |

## 3. 跨会话恢复检查

T-001 提交后工作区干净；T-002 仅依据 `AGENTS.md`、`docs/README.md`、变更文档状态与 `git log`/`git status` 继续，不依赖之前对话内容，成功产出 current spec 与 archive。新会话所需信息（完成什么、为什么、约束、当前状态、验收标准、下一步）均可从上述文件获得。

## 4. 实际摩擦点

1. **现有项目文档体系与通用 Workflow 路径不完全一致**：BeYourBrain 已有 `docs/modules/`（产品逻辑模块）和受保护的历史 `personal_agent/engineering/specs/`，没有 `docs/engineering/`，且 `AGENTS.md` 禁止修改 `personal_agent/`。试点按项目 AGENTS 为准，新建 `docs/engineering/tooling/`，同时保持 `docs/README.md` 为入口。后续可在 WORKFLOW 中明确：若项目已有权威 spec 目录，优先沿用/链接，不强建第二套。
2. **项目 commit 规范与通用 `Ticket:` trailer 冲突**：BeYourBrain AGENTS 明确禁止在 commit message 中引用内部阶段/任务/spec 编号。试点遵循项目规范使用纯 Conventional Commit，T-001 的 SHA 由紧随的极小文档提交记录，未把文档修改混入 T-002。已回写 `WORKFLOW.md` 与 `ticket-loop`：项目 commit 规范优先。
3. **环境依赖导致全量测试无法运行**：无 Docker/PostgreSQL 16，`pnpm -r test` 与完整 `test:contracts` 失败；按风险选择不依赖数据库的验证命令并如实记录未运行项，避免误判为全量通过。后续验证应显式列明“环境未运行的检查”。
4. **Review 技能未在试点项目独立运行**：为避免污染 BeYourBrain 的技能配置，本次未安装 `ce-code-review` 等技能，只做了结构化自查并记录为自查。真实使用时建议在项目安装工作流技能（或独立会话/独立 reviewer）完成独立 Review。
5. **`ce-commit` 默认行为与项目要求有差异**：`ce-commit` 在默认分支会自动建 feature 分支且可能拆分提交；BeYourBrain 现有实践在主分支按单一逻辑提交推进。试点使用显式 `git add` + `git commit`，符合其 AGENTS 规则。已在工作流中明确该差异与替代方式。
6. **单一测试文件的执行方式**：`pnpm test:contracts` 会一并运行依赖 PG 的契约测试，无法只跑新增测试；试点改用 `pnpm exec vitest run --project contracts <file>` 精确验证。可记录为后续改进测试脚本的候选，不在本次试点修改项目既有测试架构。

## 5. 结论

Workflow V0.1 的 Ticket Loop（同步产物 → 一起提交）、current/delta/archive 轻量规范、模块文档状态约束与上下文恢复在真实项目中可执行；需在后续迭代中吸收上述摩擦点（项目规则优先、验证环境限制披露、独立 Review 接入方式），不扩展新的重型流程。
