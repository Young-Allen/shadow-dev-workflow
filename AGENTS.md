# shadow-dev-workflow（仓库维护说明）

本仓库维护个人 AI Development Workflow V0.2 与 Skill Library。

## 维护规则

- 先读 `WORKFLOW.md` 与 `SKILL-REGISTRY.md`，再修改流程或技能配置。
- `.codebuddy/skills/` 只放工作流当前选用的技能（`npx skills add` 会安装这些）；`optional-skills/` 放其余已安装的备选技能（默认不安装）。上游技能由 `npx skills add ...` / `npx skills update -p` 与本地 `skills-lock.json` 管理，不手改上游 SKILL.md；仅 `dev-workflow`、`plan-tickets`、`ticket-loop` 为自有技能。
- 工作流选用由 `workflow-skills.json` 的 `enabled` / `optional` 决定；修改后运行 `node scripts/skills.mjs sync`（自动移动技能目录、同步许可证与 WORKFLOW.md/模板到 `dev-workflow` 引用），再运行 `check`；`check` 失败必须修复，不能视为通过。
- 根目录 `skills-lock.json` 不提交（已 gitignore，避免隐藏可安装技能）。上游许可证全文在 `licenses/`，归属说明在 `THIRD_PARTY_NOTICES.md`，每个上游技能目录保留 `LICENSE.txt`；更新上游技能后运行 `sync` 重新同步。
- 保持轻量：不新增重型框架、重复的规范体系或复杂编排脚本；流程改动先落到 `WORKFLOW.md` 并同步 `SKILL-REGISTRY.md`、模板与 `docs/upstream-audit.md`。
- 更新上游技能后检查 `skills-lock.json` 变更，并确认关键技能依赖仍可用。
