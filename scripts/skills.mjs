#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// .codebuddy/skills/ 只放当前工作流选用的技能（会被 npx skills add 发现）
// optional-skills/ 放其余已安装技能（备选池，npx skills add 不会发现）
const POOL = path.join(ROOT, '.codebuddy', 'skills');
const OPTIONAL_POOL = path.join(ROOT, 'optional-skills');
const MANIFEST = path.join(ROOT, 'workflow-skills.json');
const SKILL_REFS = path.join(POOL, 'dev-workflow', 'references');

const AGENT_DIRS = {
  codebuddy: '.codebuddy/skills',
  claude: '.claude/skills',
  agents: '.agents/skills',
};

function readManifest() {
  return JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
}

function skillDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'SKILL.md')))
    .map((d) => d.name)
    .sort();
}

function allInstalled() {
  return [...new Set([...skillDirs(POOL), ...skillDirs(OPTIONAL_POOL)])].sort();
}

function collect(manifest) {
  const enabled = new Set([...(manifest.own_skills || []), ...(manifest.support || [])]);
  const optional = new Set();
  for (const stage of Object.values(manifest.stages || {})) {
    for (const s of stage.enabled || []) enabled.add(s);
    for (const s of stage.optional || []) optional.add(s);
  }
  for (const s of enabled) optional.delete(s);
  return { enabled: [...enabled].sort(), optional: [...optional].sort() };
}

function syncWorkflowDocs() {
  fs.mkdirSync(path.join(SKILL_REFS, 'templates'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'WORKFLOW.md'), path.join(SKILL_REFS, 'WORKFLOW.md'));
  const templatesDir = path.join(ROOT, 'templates');
  const templates = fs.existsSync(templatesDir)
    ? fs.readdirSync(templatesDir).filter((f) => f.endsWith('.md'))
    : [];
  for (const f of templates) {
    fs.copyFileSync(path.join(templatesDir, f), path.join(SKILL_REFS, 'templates', f));
  }
  console.log(`已同步 WORKFLOW.md 与 ${templates.length} 个模板到 ${path.relative(ROOT, SKILL_REFS)}`);
}

function workflowDocsOutOfSync() {
  const pairs = [[path.join(ROOT, 'WORKFLOW.md'), path.join(SKILL_REFS, 'WORKFLOW.md')]];
  const templatesDir = path.join(ROOT, 'templates');
  if (fs.existsSync(templatesDir)) {
    for (const f of fs.readdirSync(templatesDir).filter((x) => x.endsWith('.md'))) {
      pairs.push([path.join(templatesDir, f), path.join(SKILL_REFS, 'templates', f)]);
    }
  }
  return pairs
    .filter(([src, dst]) => {
      if (!fs.existsSync(dst)) return true;
      return !fs.readFileSync(src).equals(fs.readFileSync(dst));
    })
    .map(([src]) => path.relative(ROOT, src));
}

function moveSkill(fromDir, toDir, name) {
  const src = path.join(fromDir, name);
  const dst = path.join(toDir, name);
  fs.mkdirSync(toDir, { recursive: true });
  fs.rmSync(dst, { recursive: true, force: true });
  try {
    fs.renameSync(src, dst);
  } catch {
    fs.cpSync(src, dst, { recursive: true });
    fs.rmSync(src, { recursive: true, force: true });
  }
}

function syncSelection(manifest) {
  const { enabled } = collect(manifest);
  const enabledSet = new Set(enabled);
  const movedOut = [];
  const movedIn = [];
  const missing = [];
  for (const name of skillDirs(POOL)) {
    if (!enabledSet.has(name)) {
      moveSkill(POOL, OPTIONAL_POOL, name);
      movedOut.push(name);
    }
  }
  for (const name of enabled) {
    if (fs.existsSync(path.join(POOL, name, 'SKILL.md'))) continue;
    if (fs.existsSync(path.join(OPTIONAL_POOL, name, 'SKILL.md'))) {
      moveSkill(OPTIONAL_POOL, POOL, name);
      movedIn.push(name);
    } else {
      missing.push(name);
    }
  }
  console.log(`已选技能 ${enabled.length} 个：移入 .codebuddy/skills/ ${movedIn.length} 个，移出到 optional-skills/ ${movedOut.length} 个`);
  if (movedIn.length) console.log(`  移入: ${movedIn.join(', ')}`);
  if (movedOut.length) console.log(`  移出: ${movedOut.join(', ')}`);
  if (missing.length) console.error(`缺少已选技能（未安装）: ${missing.join(', ')}`);
  return { missing };
}

function check(manifest, quiet = false) {
  const selected = new Set(skillDirs(POOL));
  const installed = new Set(allInstalled());
  const { enabled, optional } = collect(manifest);
  const missingEnabled = enabled.filter((s) => !selected.has(s));
  const missingOptional = optional.filter((s) => !installed.has(s));
  const unlisted = [...installed].filter((s) => !enabled.includes(s) && !optional.includes(s));

  if (!quiet) {
    console.log(`工作流已选技能：${enabled.length} 个（位于 .codebuddy/skills/）`);
    console.log(`可选技能（清单中）：${optional.length} 个`);
    console.log(`备选池已安装技能：${skillDirs(OPTIONAL_POOL).length} 个（optional-skills/）`);
    console.log(`全部已安装技能：${installed.size} 个`);
    if (unlisted.length) console.log(`未在清单中列出的池中技能：${unlisted.join(', ')}`);
    if (missingEnabled.length) console.log(`缺失的已选技能：${missingEnabled.join(', ')}`);
    if (missingOptional.length) console.log(`缺失的可选技能：${missingOptional.join(', ')}`);
  }
  return { missingEnabled, missingOptional, unlisted };
}

function cmdList(manifest) {
  console.log('# 工作流已选技能（按阶段）\n');
  if (manifest.own_skills?.length) console.log(`own: ${manifest.own_skills.join(', ')}`);
  if (manifest.support?.length) console.log(`support: ${manifest.support.join(', ')}`);
  for (const [stage, cfg] of Object.entries(manifest.stages || {})) {
    console.log(`\n## ${stage}`);
    console.log(`  enabled : ${(cfg.enabled || []).join(', ') || '-'}`);
    console.log(`  optional: ${(cfg.optional || []).join(', ') || '-'}`);
  }
  console.log('');
  const res = check(manifest, true);
  if (res.missingEnabled.length) {
    console.log(`警告：enabled 中有未安装技能：${res.missingEnabled.join(', ')}`);
  }
  console.log(`npx skills add 会安装 .codebuddy/skills/ 中 ${skillDirs(POOL).length} 个已选技能；optional-skills/ 中 ${skillDirs(OPTIONAL_POOL).length} 个默认不安装。`);
}

function cmdExport(manifest, args) {
  const target = args.find((a) => !a.startsWith('--'));
  const all = args.includes('--all');
  const dryRun = args.includes('--dry-run');
  const agentArg = args.find((a) => a.startsWith('--agent='));
  const agent = agentArg ? agentArg.slice('--agent='.length) : 'codebuddy';
  if (!target) {
    console.error('用法: node scripts/skills.mjs export <target-project-dir> [--agent=codebuddy|claude|agents] [--all] [--dry-run]');
    process.exit(1);
  }
  if (!AGENT_DIRS[agent]) {
    console.error(`未知 agent: ${agent}（支持 codebuddy / claude / agents）`);
    process.exit(1);
  }
  const targetRoot = path.resolve(target);
  if (!fs.existsSync(targetRoot)) {
    console.error(`目标目录不存在: ${targetRoot}`);
    process.exit(1);
  }
  const { missingEnabled } = check(manifest, true);
  if (missingEnabled.length) {
    console.error(`无法导出，缺少已选技能: ${missingEnabled.join(', ')}`);
    process.exit(1);
  }
  const names = all ? allInstalled() : collect(manifest).enabled;
  const destRoot = path.join(targetRoot, AGENT_DIRS[agent]);
  console.log(`${dryRun ? '[dry-run] ' : ''}导出 ${names.length} 个技能 -> ${destRoot}`);
  for (const name of names) {
    const src = fs.existsSync(path.join(POOL, name, 'SKILL.md'))
      ? path.join(POOL, name)
      : path.join(OPTIONAL_POOL, name);
    const dest = path.join(destRoot, name);
    console.log(`  ${dryRun ? '- ' : '✓ '}${name}`);
    if (!dryRun) {
      fs.mkdirSync(destRoot, { recursive: true });
      fs.rmSync(dest, { recursive: true, force: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  }
  console.log(dryRun ? 'dry-run 完成，未写入文件。' : '导出完成。');
}

const [cmd = 'list', ...args] = process.argv.slice(2);
const manifest = readManifest();

if (cmd === 'list') {
  cmdList(manifest);
} else if (cmd === 'check') {
  const { missingEnabled, missingOptional } = check(manifest);
  const outOfSync = workflowDocsOutOfSync();
  if (outOfSync.length) {
    console.log(`警告：以下文档与 dev-workflow 技能引用不同步（运行 node scripts/skills.mjs sync）：${outOfSync.join(', ')}`);
  } else {
    console.log('dev-workflow 引用的 WORKFLOW.md 与模板已同步。');
  }
  if (missingEnabled.length) process.exit(1);
  console.log(missingOptional.length ? '检查通过（有部分可选技能未安装）。' : '检查通过。');
} else if (cmd === 'sync') {
  syncWorkflowDocs();
  const { missing } = syncSelection(manifest);
  if (missing.length) process.exit(1);
} else if (cmd === 'export') {
  cmdExport(manifest, args);
} else {
  console.error('用法: node scripts/skills.mjs <list|check|sync|export>');
  process.exit(1);
}
