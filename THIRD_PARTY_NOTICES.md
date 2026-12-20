# Third-Party Notices

本仓库的 `.codebuddy/skills/` 与 `optional-skills/` 中包含以下上游 Agent Skills（按锁定版本保留，原始文件未修改）。各技能的原始许可证与版权声明随仓库保存，并同时复制到每个上游技能目录的 `LICENSE.txt`（`impeccable` 额外包含 `NOTICE.md`），以便通过 `npx skills add` 分发时随技能一起保留。

| 来源仓库 | 锁定 Commit | 许可证 | 版权声明 | 许可证文件 |
|---|---|---|---|---|
| `mattpocock/skills` | `6634aff` | MIT | Copyright (c) 2026 Matt Pocock | `licenses/mattpocock-skills-LICENSE.txt` |
| `obra/superpowers` | `522986d` | MIT | Copyright (c) 2025 Jesse Vincent | `licenses/obra-superpowers-LICENSE.txt` |
| `EveryInc/compound-engineering-plugin` | `2797c4f` | MIT | Copyright (c) 2025 Every | `licenses/everyinc-compound-engineering-LICENSE.txt` |
| `upstash/context7` | `c06841e` | MIT | Copyright (c) 2021 Upstash, Inc. | `licenses/upstash-context7-LICENSE.txt` |
| `pbakaus/impeccable` | `46fe6de` | Apache-2.0 | 见 LICENSE 与 NOTICE | `licenses/pbakaus-impeccable-LICENSE.txt` + `licenses/pbakaus-impeccable-NOTICE.md` |

`dev-workflow` 与 `ticket-loop` 为本仓库自有技能，不属于上述第三方来源。

许可证文本与版权声明从对应上游仓库的锁定 Commit 取得；更新上游技能时需同步检查 `licenses/` 与各技能目录中的 `LICENSE.txt`。
