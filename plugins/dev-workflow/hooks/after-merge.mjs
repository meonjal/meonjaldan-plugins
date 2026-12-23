#!/usr/bin/env node
// `gh pr merge`가 성공한 뒤, 이 레포에 태그로 시작하는 배포 워크플로가 있으면
// release-after-merge 스킬로 배포 여부를 물어보라고 Claude에게 알린다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

let event;
try {
  event = JSON.parse(input);
} catch {
  process.exit(0);
}

const command = event?.tool_input?.command ?? '';
if (!/(^|[\s;&|(])gh\s+pr\s+merge\b/.test(command)) process.exit(0);

const response = event?.tool_response ?? {};
if (response.interrupted || (typeof response.exitCode === 'number' && response.exitCode !== 0)) process.exit(0);

// 태그 트리거(push.tags)가 있는 워크플로만 배포 대상으로 본다.
// `-R`/`--repo`로 다른 레포를 머지했으면 로컬에서 확인할 수 없으니 스킬에 판단을 맡긴다.
const otherRepo = /\s(-R|--repo)[\s=]/.test(command);
if (!otherRepo) {
  const workflowsDir = join(event?.cwd ?? process.cwd(), '.github', 'workflows');
  if (!existsSync(workflowsDir)) process.exit(0);
  const hasTagDeploy = readdirSync(workflowsDir)
    .filter((name) => /\.ya?ml$/.test(name))
    .some((name) => /^\s+tags:/m.test(readFileSync(join(workflowsDir, name), 'utf8')));
  if (!hasTagDeploy) process.exit(0);
}

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PostToolUse',
      additionalContext:
        'PR을 머지했습니다. dev-workflow의 hori 스킬을 거쳐 release-after-merge로 이 레포에 태그 배포 워크플로가 있는지, 앱 변경이 있는지 확인하고 배포할지 사용자에게 물어보세요. 승인 없이 태그를 푸시하지 마세요.',
    },
  }),
);
