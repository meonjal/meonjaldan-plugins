---
name: multi-review
description: >
  PR, 브랜치, 또는 로컬 diff를 Correctness·Architecture·Security/Perf·Test 4개 전문 관점의
  병렬 리뷰어와 Synthesizer(거짓 양성 필터링)로 심층 리뷰하고, 요청 시 타사 CLI(Claude·Codex·Gemini)로
  크로스 모델 교차 리뷰까지 수행한다.
  코드 퀄리티를 여러 눈으로 깊게 점검하거나("멀티 리뷰해줘", "PR #13 리뷰해줘", "multi-review", "deep code review",
  "cross-model review", "크로스 모델 리뷰해줘", "버그·보안·아키텍처 빡세게 봐줘") 심층 코드 품질 리뷰가 필요할 때 반드시 사용한다.
  단, 실제 코드 수정·구현(implement-issue 사용), 이슈 AC-1~N 전수 대조·CI 실행·PR 생성(verify-issue 사용),
  기획·이슈 생성(plan-issue 사용)에는 사용하지 않는다.
user-invocable: false
---

# multi-review

하나의 diff/PR을 **4개 전문 관점(병렬 서브에이전트)**과 선택적 **크로스 모델 교차 리뷰**로 독립 감사한 뒤, **Synthesizer가 오탐(False Positive)을 걸러내고 진짜 결함(P0/P1/P2)만 남기는** 심층 코드 리뷰 전용 스킬이다.

## 절대 규칙 (Hard Guardrails)
1. **프로덕션·테스트·문서 파일을 절대 수정하지 않는다.** (이유: 리뷰어가 코드를 고치면 독립 리뷰의 객관성과 변경 추적이 섞인다.)
2. **증거 없는 훈수·취향 지적을 금지한다.** 모든 지적은 반드시 `파일:라인`과 구체적 실패/위험 시나리오를 제시해야 한다. 린터/포매터가 잡는 사소한 스타일이나 추측성 의견은 Synthesizer 단계에서 과감히 버린다.
3. **생성물·락파일·바이너리로 컨텍스트를 오염시키지 않는다.** `pnpm-lock.yaml`, `package-lock.json`, `generated/`, 이미지·폰트 바이너리는 diff 분석에서 제외하고 실제 작성한 소스 코드에 집중한다.
4. **사용자 확인 없이 GitHub PR에 리뷰나 코멘트를 게시하지 않는다.** 채팅에 종합 리포트를 먼저 보여주고 승인을 받은 뒤 등록한다.
5. **환경별 Fallback을 지킨다.**
   - 서브에이전트 병렬 실행을 지원하지 않는 CLI에서는 4개 관점을 독립된 순차 패스(Pass 1→4)로 수행하고 마지막에 Synthesizer 패스를 실행한다.
   - 크로스 모델 리뷰 시 외부 CLI 호출 규칙은 `references/cross-model.md`를 따르며, 미설치·인증 오류·모델 오류·타임아웃 CLI는 건너뛰고 가능한 결과만 합산해 미실행 사유를 표기한다.
6. **레퍼런스 경로**: `references/reviewer-prompts.md`, `references/cross-model.md`, `references/report-template.md`는 현재 작업 레포가 아니라 **이 스킬이 설치된 디렉토리(`SKILL.md`와 같은 위치)** 기준이다. 각각 Step 2, Step 3(활성화 시), Step 4 시점에 읽어 사용한다.

## Pre-flight Check
1. **리뷰 대상 diff 확정**:
   - **PR 번호/URL**: `gh pr view <번호> --json title,url,baseRefName,headRefName,files` 및 `gh pr diff <번호>` 사용 (`gh` 미사용 시 로컬 브랜치 diff로 Fallback). 현재 로컬 브랜치가 PR의 `headRefName`과 다르면 이를 기록해 Step 4 검증 시 버전 혼동을 막는다.
   - **브랜치/커밋 범위**: `git fetch origin` 후 `git diff origin/<default>...HEAD` 사용 (기본 브랜치는 `gh repo view --json defaultBranchRef` 또는 `git symbolic-ref --short refs/remotes/origin/HEAD`로 판별).
   - **미커밋 로컬 작업**: staged와 unstaged를 모두 포함하도록 `git diff HEAD` (최초 커밋 전이면 `git diff --cached` + `git diff`)와 `git status --porcelain`의 untracked 신규 소스 파일을 함께 수집한다.
2. **빈 diff & 대형 diff 가드**:
   - 분석할 소스 변경이 0건이면 리뷰 대상이 없음을 알리고 즉시 종료한다.
   - 정제된 diff가 과도하게 크면(예: 소스 파일 30개 초과 또는 수천 줄 초과) `--stat`으로 변경 규모를 알리고, 핵심 비즈니스 로직·보안·API 경계 파일 우선순위로 묶어 리뷰하거나 서브에이전트가 직접 파일 경로를 열어 검토하도록 분할한다.
3. **크로스 모델 모드 확인**: 사용자가 "크로스 모델", "교차 리뷰", "다른 모델", `--cross-model` 등을 명시하면 Step 3을 활성화한다. (명시하지 않으면 기본 4관점 모드만 실행)

---

## 실행 절차

### Step 1. 레포 기준선 & 정제된 Diff 수집
- 루트 `AGENTS.md` / `CLAUDE.md`, 변경 대상 하위 프로젝트의 `AGENTS.md`, 관련 ADR을 먼저 읽어 팀 컨벤션을 기준선으로 삼는다.
- 생성물·락파일·바이너리를 제외한 변경 파일 목록(`--stat`)과 정제된 diff를 준비한다.

### Step 2. 4개 전문 관점 병렬 독립 리뷰 (기본)
이 스킬 디렉토리의 `references/reviewer-prompts.md`를 읽어 아래 4명의 리뷰어를 병렬 서브에이전트(미지원 환경은 순차 패스)로 실행한다. 각 리뷰어는 **자기 담당 관점만** 보고, `파일:라인` 근거와 심각도(`P0/P1/P2`)를 반환한다.
1. **Correctness & Edge-Case**: 로직 버그, 경계값, null/예외, 상태 불일치, 동시성/레이스 컨디션
2. **Architecture & Convention**: `AGENTS.md`·ADR·모듈 경계 위반, 중복 코드, 불필요한 복잡도, 추상화 누수
3. **Security & Performance**: 인증/권한 누락, 인젝션/비밀값 노출, N+1 쿼리, 불필요 리렌더/메모리 누수
4. **Test & Contract**: 핵심 분기 테스트 누락, 회귀 위험, API/스키마·명세 ↔ 구현 불일치

### Step 3. 크로스 모델 교차 리뷰 (옵션 활성화 시)
이 스킬 디렉토리의 `references/cross-model.md`를 읽어, 현재 실행 중인 모델과 다른 계열의 로컬 CLI(`claude`, `codex`, `gemini` 중 설치·인증된 1~2개)를 **비대화형·읽기 전용·타임아웃 적용**으로 병렬 호출해 독립 리뷰를 수집한다.

### Step 4. Synthesizer (검증 · 중복 병합 · 오탐 제거)
모든 리뷰어 출력을 모아 아래 필터를 거쳐 최종 리포트를 만든다.
1. **실제 코드 재확인(False Positive 제거)**: 각 지적의 `파일:라인`을 실제 코드와 대조해 이미 처리되어 있거나 근거가 약한 오탐은 삭제한다.
   - **원격 PR 버전 주의**: 로컬 워킹트리가 PR의 `headRefName`과 다르면 로컬 파일 대신 `git show origin/<headRefName>:<file>` 또는 PR diff 컨텍스트를 기준으로 검증한다.
2. **중복 병합 & 신뢰도 태깅**: 같은 원인을 가리키는 지적은 하나로 합치고, **2개 이상 리뷰어/모델이 공통 지적한 항목은 `[High Confidence]`**로 표시한다.
3. **심각도 정렬**: `P0 (머지 차단 — 버그·보안·데이터 손실)` → `P1 (수정 권장 — 경계 위반·테스트 공백·성능)` → `P2 (선택 개선)` 순으로 정리한다.
4. 이 스킬 디렉토리의 `references/report-template.md` 포맷으로 채팅에 출력한다.

### Step 5. 후속 액션 안내
- PR 리뷰였고 사용자가 원하면 확인 후 `gh pr comment <PR번호> --body-file - <<'EOF'`로 종합 리포트를 게시한다. (`gh` 미사용 시 복붙용 마크다운 출력)
- `P0` 또는 `P1` 결함이 있으면 수정을 안내한다. (이슈가 연결된 작업이면 `implement-issue #<번호>`로 수정 후 재리뷰 안내)
