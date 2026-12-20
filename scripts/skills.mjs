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
const LOCK = path.join(ROOT, 'skills-lock.json');
const SKILL_REFS = path.join(POOL, 'dev-workflow', 'references');
const NOTICES = path.join(ROOT, 'THIRD_PARTY_NOTICES.md');
const LICENSES_DIR = path.join(ROOT, 'licenses');

const LICENSE_BY_SOURCE = {
  'mattpocock/skills': ['mattpocock-skills-LICENSE.txt'],
  'obra/superpowers': ['obra-superpowers-LICENSE.txt'],
  'EveryInc/compound-engineering-plugin': ['everyinc-compound-engineering-LICENSE.txt'],
  'upstash/context7': ['upstash-context7-LICENSE.txt'],
  'pbakaus/impeccable': ['pbakaus-impeccable-LICENSE.txt', 'pbakaus-impeccable-NOTICE.md'],
};

const AGENT_DIRS = {
  codebuddy: '.codebuddy/skills',
  claude: '.claude/skills',
  agents: '.agents/skills',
};

function readManifest() {
  return JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
}

function readLock() {
  if (!fs.existsSync(LOCK)) return null;
  try {
    return JSON.parse(fs.readFileSync(LOCK, 'utf8')).skills ?? {};
  } catch {
    return null;
  }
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

function ownSkillNames(manifest) {
  return new Set(manifest.own_skills || []);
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

function syncLicenses(manifest) {
  const lock = readLock();
  if (!lock) {
    console.log('跳过许可证同步：未找到本地 skills-lock.json（无法确定技能来源）。');
    return [];
  }
  const own = ownSkillNames(manifest);
  const missing = [];
  let count = 0;
  for (const base of [POOL, OPTIONAL_POOL]) {
    for (const name of skillDirs(base)) {
      if (own.has(name)) continue;
      const source = lock[name]?.source;
      const files = LICENSE_BY_SOURCE[source];
      if (!files) {
        missing.push(`${name}（来源 ${source ?? '未知'}）`);
        continue;
      }
      const dir = path.join(base, name);
      files.forEach((file, index) => {
        const src = path.join(LICENSES_DIR, file);
        if (!fs.existsSync(src)) {
          missing.push(`${name}（缺少 licenses/${file}）`);
          return;
        }
        fs.copyFileSync(src, path.join(dir, index === 0 ? 'LICENSE.txt' : file));
      });
      count += 1;
    }
  }
  console.log(`已同步 ${count} 个上游技能的许可证声明到技能目录。`);
  if (missing.length) console.error(`许可证缺失：${missing.join(', ')}`);
  return missing;
}

function moveSkill(fromDir, toDir, name) {
  const src = path.join(fromDir, name);
  const dst = path.join(toDir, name);
  if (fs.existsSync(dst)) {
    throw new Error(`目标目录已存在同名技能，拒绝静默覆盖：${path.relative(ROOT, dst)}`);
  }
  fs.mkdirSync(toDir, { recursive: true });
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
  const conflicts = [];
  for (const name of skillDirs(POOL)) {
    if (enabledSet.has(name)) continue;
    if (skillDirs(OPTIONAL_POOL).includes(name)) {
      conflicts.push(`技能同时存在于两个池：${name}`);
      continue;
    }
    moveSkill(POOL, OPTIONAL_POOL, name);
    movedOut.push(name);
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
  if (conflicts.length) console.error(conflicts.join('\n'));
  if (missing.length) console.error(`缺少已选技能（未安装）: ${missing.join(', ')}`);
  return { missing, conflicts };
}

function check(manifest, quiet = false) {
  const selectedList = skillDirs(POOL);
  const optionalList = skillDirs(OPTIONAL_POOL);
  const selected = new Set(selectedList);
  const optionalSet = new Set(optionalList);
  const { enabled, optional } = collect(manifest);
  const own = ownSkillNames(manifest);

  const missingEnabled = enabled.filter((s) => !selected.has(s));
  const extraSelected = selectedList.filter((s) => !enabled.includes(s));
  const missingOptional = optional.filter((s) => !optionalSet.has(s));
  const duplicates = selectedList.filter((s) => optionalSet.has(s));
  const docsOutOfSync = workflowDocsOutOfSync();

  const missingLicenses = [];
  for (const base of [POOL, OPTIONAL_POOL]) {
    for (const name of skillDirs(base)) {
      if (own.has(name)) continue;
      if (!fs.existsSync(path.join(base, name, 'LICENSE.txt'))) {
        missingLicenses.push(path.relative(ROOT, path.join(base, name)));
      }
    }
  }
  const noticeErrors = [];
  if (!fs.existsSync(NOTICES)) noticeErrors.push('THIRD_PARTY_NOTICES.md');
  if (!fs.existsSync(LICENSES_DIR) || fs.readdirSync(LICENSES_DIR).length === 0) {
    noticeErrors.push('licenses/');
  }

  if (!quiet) {
    console.log(`工作流已选技能：${enabled.length} 个（位于 .codebuddy/skills/）`);
    console.log(`可选技能（清单中）：${optional.length} 个`);
    console.log(`备选池已安装技能：${optionalList.length} 个（optional-skills/）`);
    console.log(`全部已安装技能：${allInstalled().length} 个`);
    const unlisted = optionalList.filter((s) => !optional.includes(s));
    if (unlisted.length) console.log(`未在清单中列出的池中技能：${unlisted.join(', ')}`);
  }

  const errors = [];
  if (missingEnabled.length) errors.push(`缺少已选技能：${missingEnabled.join(', ')}`);
  if (extraSelected.length) errors.push(`.codebuddy/skills/ 中有未按清单选中/未归位的技能：${extraSelected.join(', ')}（运行 sync）`);
  if (missingOptional.length) errors.push(`清单 optional 中缺失的已安装技能：${missingOptional.join(', ')}`);
  if (duplicates.length) errors.push(`两个池存在同名技能：${duplicates.join(', ')}`);
  if (docsOutOfSync.length) errors.push(`dev-workflow 引用未同步：${docsOutOfSync.join(', ')}（运行 sync）`);
  if (missingLicenses.length) errors.push(`上游技能缺少 LICENSE.txt：${missingLicenses.join(', ')}`);
  if (noticeErrors.length) errors.push(`缺少第三方许可声明：${noticeErrors.join(', ')}`);

  if (!quiet) {
    for (const e of errors) console.log(`ERROR: ${e}`);
  }
  return { errors, extraSelected };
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
  console.log(`npx skills add 会安装 .codebuddy/skills/ 中 ${skillDirs(POOL).length} 个已选技能；optional-skills/ 中 ${skillDirs(OPTIONAL_POOL).length} 个默认不安装。`);
  const { errors } = check(manifest, true);
  console.log(errors.length ? `存在问题，请运行 check 查看（${errors.length} 项）。` : '检查通过。');
}

function copyDirWithConflictCheck(src, dest, force, dryRun) {
  if (fs.existsSync(dest) && !force) return false;
  if (!dryRun) {
    if (force) fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
  }
  return true;
}

function cmdExport(manifest, args) {
  const target = args.find((a) => !a.startsWith('--'));
  const all = args.includes('--all');
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const agentArg = args.find((a) => a.startsWith('--agent='));
  const agent = agentArg ? agentArg.slice('--agent='.length) : 'codebuddy';
  if (!target) {
    console.error('用法: node scripts/skills.mjs export <target-project-dir> [--agent=codebuddy|claude|agents] [--all] [--force] [--dry-run]');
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
  const { errors } = check(manifest, true);
  const blocking = errors.filter((e) => e.startsWith('缺少已选技能'));
  if (blocking.length) {
    console.error(`无法导出：${blocking.join('; ')}`);
    process.exit(1);
  }
  const names = all ? allInstalled() : collect(manifest).enabled;
  const destRoot = path.join(targetRoot, AGENT_DIRS[agent]);
  console.log(`${dryRun ? '[dry-run] ' : ''}导出 ${names.length} 个技能 -> ${destRoot}${force ? '（--force 覆盖已存在技能）' : ''}`);
  const conflicts = [];
  for (const name of names) {
    const src = fs.existsSync(path.join(POOL, name, 'SKILL.md'))
      ? path.join(POOL, name)
      : path.join(OPTIONAL_POOL, name);
    const dest = path.join(destRoot, name);
    const exists = fs.existsSync(dest);
    if (exists && !force) {
      console.log(`  ! 已存在，跳过（使用 --force 才覆盖）: ${name}`);
      conflicts.push(name);
      continue;
    }
    console.log(`  ${dryRun ? '- ' : exists ? '↻ ' : '✓ '}${name}`);
    if (!dryRun) {
      if (exists) fs.rmSync(dest, { recursive: true, force: true });
      fs.mkdirSync(destRoot, { recursive: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  }
  if (!dryRun) {
    const noticeDest = path.join(targetRoot, 'THIRD_PARTY_NOTICES.md');
    if (!fs.existsSync(noticeDest)) {
      fs.copyFileSync(NOTICES, noticeDest);
      console.log('已复制 THIRD_PARTY_NOTICES.md');
    }
    const licensesDest = path.join(targetRoot, 'licenses');
    if (!fs.existsSync(licensesDest)) {
      fs.cpSync(LICENSES_DIR, licensesDest, { recursive: true });
      console.log('已复制 licenses/');
    }
  }
  if (conflicts.length && !force) {
    console.error(`有 ${conflicts.length} 个技能已存在且未覆盖（未静默覆盖）：${conflicts.join(', ')}`);
    console.error('如需覆盖请显式传入 --force。');
    process.exit(1);
  }
  console.log(dryRun ? 'dry-run 完成，未写入文件。' : '导出完成。');
}

const [cmd = 'list', ...args] = process.argv.slice(2);
const manifest = readManifest();

if (cmd === 'list') {
  cmdList(manifest);
} else if (cmd === 'check') {
  const { errors } = check(manifest);
  if (errors.length) {
    console.error(`检查失败（${errors.length} 项）。`);
    process.exit(1);
  }
  console.log('检查通过。');
} else if (cmd === 'sync') {
  syncWorkflowDocs();
  const { missing, conflicts } = syncSelection(manifest);
  const licenseMissing = syncLicenses(manifest);
  if (missing.length || conflicts.length || licenseMissing.length) process.exit(1);
} else if (cmd === 'export') {
  cmdExport(manifest, args);
} else {
  console.error('用法: node scripts/skills.mjs <list|check|sync|export>');
  process.exit(1);
}
