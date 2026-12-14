#!/usr/bin/env node
// Claude·Codex 마켓플레이스 목록이 서로 맞는지, 가리키는 플러그인 폴더가 올바른지 검사한다.
// 실행: node scripts/check.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const errors = [];
const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(join(root, path), 'utf8'));
  } catch (error) {
    errors.push(`${path}: JSON을 읽을 수 없습니다 (${error.message})`);
    return undefined;
  }
};
const localPath = (source) =>
  typeof source === 'string' ? source : source?.source === 'local' ? source.path : undefined;

function checkSkills(dir, label) {
  const skillsDir = join(root, dir, 'skills');
  if (!existsSync(skillsDir)) return;
  for (const name of readdirSync(skillsDir)) {
    if (!statSync(join(skillsDir, name)).isDirectory()) continue;
    const file = join(dir, 'skills', name, 'SKILL.md');
    if (!existsSync(join(root, file))) {
      errors.push(`${label}: ${file}이 없습니다`);
      continue;
    }
    const head = readFileSync(join(root, file), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    if (!head || !/^name:\s*\S/m.test(head[1]) || !/^description:\s*\S/m.test(head[1])) {
      errors.push(`${label}: ${file} 머리말에 name과 description이 필요합니다`);
    }
  }
}

function checkPlugin(entry, label, manifestPath) {
  const path = localPath(entry.source);
  if (!path) return; // 외부(git 등) 소스는 여기서 검사하지 않는다
  if (!path.startsWith('./') || path.includes('..')) {
    errors.push(`${label} ${entry.name}: source 경로는 ./로 시작하고 ..을 포함하지 않아야 합니다 (${path})`);
    return;
  }
  if (!existsSync(join(root, path))) {
    errors.push(`${label} ${entry.name}: ${path} 폴더가 없습니다`);
    return;
  }
  const manifest = join(path, manifestPath);
  if (existsSync(join(root, manifest))) {
    const json = readJson(manifest);
    if (json && json.name !== entry.name) {
      errors.push(`${label} ${entry.name}: ${manifest}의 name이 "${json.name}"입니다`);
    }
  } else if (label === 'Codex') {
    errors.push(`Codex ${entry.name}: ${manifest}이 없습니다`);
  }
  checkSkills(path, `${label} ${entry.name}`);
}

const claude = readJson('.claude-plugin/marketplace.json');
const codex = readJson('.agents/plugins/marketplace.json');

if (claude && codex) {
  if (!claude.owner?.name) errors.push('Claude 목록: owner.name이 필요합니다');
  if (claude.name !== codex.name) {
    errors.push(`두 목록의 name이 다릅니다: Claude "${claude.name}", Codex "${codex.name}"`);
  }
  const claudeNames = new Set(claude.plugins.map((p) => p.name));
  const codexNames = new Set(codex.plugins.map((p) => p.name));
  for (const name of claudeNames) if (!codexNames.has(name)) errors.push(`Codex 목록에 "${name}"이 없습니다`);
  for (const name of codexNames) if (!claudeNames.has(name)) errors.push(`Claude 목록에 "${name}"이 없습니다`);

  for (const entry of claude.plugins) checkPlugin(entry, 'Claude', '.claude-plugin/plugin.json');
  for (const entry of codex.plugins) {
    for (const key of ['policy', 'category']) {
      if (!entry[key]) errors.push(`Codex ${entry.name}: ${key}가 필요합니다`);
    }
    checkPlugin(entry, 'Codex', '.codex-plugin/plugin.json');
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ 마켓플레이스 검사 통과 (${claude.plugins.length}개 플러그인)`);
