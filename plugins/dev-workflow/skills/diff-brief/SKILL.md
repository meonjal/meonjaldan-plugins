---
name: diff-brief
description: >
  PR, 브랜치, 또는 로컬 작업의 변동 파일 전체를 영역별(CI·문서·토큰·백엔드·클라이언트 등)로 묶어
  파일마다 핵심 변경 이유를 정확히 한 줄씩 요약 브리핑한다.
  변경 내역을 빠르게 훑거나("변동 파일들 마다 한줄로 설명해줘", "변경 파일 요약해줘", "PR 변경점 파일별로 정리해줘",
  "diff-brief", "뭐가 바뀌었는지 알려줘") 머지 전 셀프 체크·리뷰어용 변경 요약이 필요할 때 반드시 사용한다.
  단, 버그·보안·아키텍처 심층 감사(multi-review 사용), 이슈 AC 전수 검증·PR 생성(verify-issue 사용),
  실제 코드 수정·구현(implement-issue 사용)에는 사용하지 않는다.
user-invocable: false
---

# diff-brief

PR·브랜치·로컬 diff의 변동 파일을 빠짐없이 수집해 **영역별 1파일 1줄 브리핑**으로 정리하는 읽기 전용 변경 요약 스킬이다.

## 절대 규칙 (Hard Guardrails)
1. **파일을 절대 수정하지 않는다.** (읽기·조회 명령만 사용한다.)
2. **소스·문서·설정 파일은 누락 없이 1파일 = 1줄로 설명한다.** 각 줄에는 변경 상태(`A` 추가 / `M` 수정 / `D` 삭제 / `R` 이동), 파일 경로(클릭 가능 링크), 핵심 변경 내용을 한 문장으로 적는다.
3. **생성물·락파일·에셋 바이너리는 노이즈를 줄이기 위해 묶어 요약한다.** (`generated/`, `APIClient/`, `openapi.json`, `pnpm-lock.yaml`, `*.png`/`*.svg`/`*.ttf`/`*.otf`/`Contents.json` 등은 폴더·유형별 1줄 요약 + 개수로 표기한다. 단, 사용자가 "생성물·에셋 포함 전부 개별로"라고 명시하면 개별 나열한다.)
4. **파일명만 보고 추측하지 않는다.** `git diff --name-status`와 `--stat` 또는 실제 diff 핵심 hunk를 확인해 사실에 근거한 한 줄 설명만 작성한다.
5. **변경 파일이 0건이면** "변동 파일 없음"을 알리고 즉시 종료한다.

## 실행 절차

### Step 1. 비교 범위 확정 & 파일 목록 수집
- **PR 번호/URL 지정 시**: `gh pr view <번호> --json title,baseRefName,headRefName` 및 `git diff --name-status origin/<base>...origin/<head>` (또는 `gh pr view <번호> --json files`) 사용.
- **브랜치 기준 (기본값)**: 기본 브랜치(`origin/main` 등) 대비 `git diff --name-status origin/<default>...HEAD` 사용.
- **미커밋 로컬 작업만 있을 때**: `git status --porcelain`과 `git diff --name-status HEAD`를 합쳐 수집.

### Step 2. 변경 내용 확인
- 소스·문서·설정 파일의 핵심 변경 의도를 `git diff --stat`과 필요한 파일의 diff hunk(또는 커밋 로그 `git log --oneline origin/<default>..HEAD`)로 확인한다.

### Step 3. 영역별 1줄 브리핑 출력
아래 순서로 관련 있는 영역만 묶어 출력한다:
1. **전체 요약** (1~2줄: 총 변동 파일 수 — 소스 N개, 생성물/에셋 M개, 핵심 변경 목적)
2. **영역별 파일 목록** (`CI / 워크플로`, `문서 / ADR`, `디자인 토큰 / 명세`, `백엔드`, `iOS`, `Android`, `웹`, `생성물 · 에셋 묶음`)
   - 형식: ``- `[A|M|D]` `파일경로` — 한 줄 설명``
   - 생성물·에셋 묶음 예시: ``- `[A]` `apps/ios/.../Assets.xcassets/` (27개) — 캐릭터 PNG 2종·아이콘 SVG 11종·AppIcon 등록``
