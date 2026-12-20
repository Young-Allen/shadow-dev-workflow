# shadow-dev-workflow（仓库维护说明）

本仓库维护个人 AI Development Workflow V0.1 与 Skill Library。

## 维护规则

- 先读 `WORKFLOW.md` 与 `SKILL-REGISTRY.md`，再修改流程或技能配置。
- `.codebuddy/skills/` 中的上游技能由 `npx skills add ...` / `npx skills update -p` 与本地 `skills-lock.json` 管理，不手改上游 SKILL.md；工作流选用哪些已安装技能由 `workflow-skills.json` 决定，仅 `dev-workflow`、`ticket-loop` 为自有技能。
- 新增技能后运行 `node scripts/skills.mjs check`，按需修改 `workflow-skills.json` 的 `enabled` / `optional`。
- 修改 `WORKFLOW.md` 或 `templates/` 后运行 `node scripts/skills.mjs sync`，把文档同步到 `dev-workflow` 技能引用目录；根目录 `skills-lock.json` 不提交（已 gitignore，避免隐藏可安装技能）。
- 保持轻量：不新增重型框架、重复的规范体系或复杂编排脚本；流程改动先落到 `WORKFLOW.md` 并同步 `SKILL-REGISTRY.md`、模板与 `docs/upstream-audit.md`。
- 更新上游技能后检查 `skills-lock.json` 变更，并确认关键技能依赖仍可用。
