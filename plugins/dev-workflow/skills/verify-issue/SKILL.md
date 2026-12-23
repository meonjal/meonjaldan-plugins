---
name: verify-issue
description: >
  구현된 브랜치를 이슈의 완료 조건·Out of Scope·CI 게이트와 하나씩 대조해 READY 또는 NEEDS_FIX를 판정하고, READY면 PR을 올린다. 코드는 고치지 않는다.
  `hori`가 고르거나 다른 dev-workflow 스킬이 부를 때만 쓴다. 사용자 요청에는 이 스킬을 바로 쓰지 않고 `hori`를 먼저 쓴다.
user-invocable: false
---

# verify-issue

구현 세션(Generator)과 분리된 독립 컨텍스트에서 **이슈의 완료 조건(AC) 충족 여부 + CI 게이트 + 실동작/명세 일치**를 냉정하게 감사하고, 통과 시 PR 생성 또는 기존 PR 갱신까지 수행하는 검증 전용(Evaluator) 스킬이다.

## 절대 규칙 (Hard Guardrails)
1. **프로덕션·테스트·문서 파일을 절대 수정하지 않는다.** (이유: 검증자가 직접 코드를 고치면 독립 평가의 객관성이 무너진다. 결함이 있으면 파일·라인과 원인을 명시해 `NEEDS_FIX`로 반려한다.)
2. **추측으로 PASS를 주지 않는다.** 모든 AC 항목은 실제 코드(파일:라인) 또는 직접 실행한 명령어 출력으로 근거를 제시한다.
   - 구현 누락·오류는 `PARTIAL` 또는 `FAIL`로 판정한다.
   - 현재 실행 환경 제약(예: 헤드리스 서버에서 GUI 시뮬레이터/브라우저 미지원)으로 실동작만 못 돌린 항목은 정적·단위·빌드 검증 근거가 충분할 때 **`SKIPPED (환경 제약)`**으로 표기한다.
3. **미커밋/untracked 파일과 생성물 일치를 반드시 점검한다.** untracked 신규 파일도 감사 대상에 포함하되, `READY` 판정 후 Push/PR 전에는 **clean working tree(모든 변경 커밋 완료)**가 필수다.
4. **사용자 확인 없이 `git push`, `gh pr create`, `gh pr comment`, `gh issue comment`를 실행하지 않는다.** 감사 보고서를 먼저 제시하고 사용자 승인을 받은 뒤 실행한다.
5. **레퍼런스 경로**: `references/report-template.md`는 현재 작업 레포가 아니라 **이 스킬이 설치된 디렉토리(`SKILL.md`와 같은 위치)** 기준이다. Step 3(감사 보고서) 시점에 읽어 사용한다.

## Pre-flight Check
1. **Git 상태 및 기준 브랜치 확인**:
   - `gh repo view --json nameWithOwner,defaultBranchRef`로 기본 브랜치(`<default>`) 확인
   - `git fetch origin`으로 원격 최신 기준 동기화 (오프라인/오류 시 로컬 `<default>` 기준임을 명시)
   - `git branch --show-current`, `git status --porcelain`, `git log --oneline origin/<default>..HEAD` 확인
   - 현재 브랜치가 기본 브랜치(`<default>`)이면 검증 대상 작업 브랜치로 전환이 필요함을 알린다. (PR 번호만 전달된 경우 `gh pr checkout <PR번호>` 또는 대상 브랜치 확인)
   - 커밋과 미커밋 변경이 모두 0건(빈 diff)이면 감사 대상 변경이 없음을 알리고 중단한다.
2. **이슈 상태 및 AC 조회**:
   - `gh issue view <번호> --json title,body,labels,state,url` 조회 (`gh` 미사용 환경이면 이슈 AC 목록을 채팅에 붙여넣어 달라고 Fallback 안내)
   - `state == CLOSED`이거나 라벨/본문 상단 `**Status**`가 `status:needs-spec`이면 사전 경고하고 진행 여부를 확인한다.
   - 이슈에 `AC-N` 형식의 완료 조건이 없으면 본문에서 판정 가능한 조건을 뽑아 `AC-1~N`으로 제시하고, 사용자가 확인한 목록으로만 감사한다. (이슈 본문은 수정하지 않는다)

---

## 실행 절차

### Step 1. 변경 범위 및 정합성 정적 감사
`git diff origin/<default>...HEAD --stat`와 `git status --porcelain`(미커밋·untracked 신규 파일 포함)으로 전체 변경 파일을 파악하고 직접 읽어 감사한다.
- **AC 1:1 대조**: 이슈의 AC-1 ~ AC-N 각각이 실제 구현과 테스트에 반영되었는지 파일·라인 단위로 확인
- **테스트 변경 감사**: `test-guard #<번호>`의 절차로 기존 테스트의 기대값 변경·삭제·skip·단언 약화와 이슈 예시 대조를 본다. 결과의 `Blocker`와 빠진 예시는 그대로 결함으로 옮긴다. (그 스킬이 없으면 diff에서 기존 테스트의 기대값 변경·삭제·skip만 직접 찾아 이슈 근거가 있는지 확인하고, 이슈에 예시 표·시나리오가 있으면 예시마다 테스트가 있는지도 본다)
- **Out of Scope 준수**: 범위 밖 코드나 불필요한 파일이 섞이지 않았는지 확인
- **명세 ↔ 구현 일치**: 공용 컴포넌트/API 명세와 실제 구현의 이름·파라미터·기본값·계약 일치 여부 확인
- **분석 이벤트 감사 (이슈에 정의된 경우)**: 이벤트명·프로퍼티·트리거 시점이 이슈 표와 1:1 일치하는지, PII(원문·이메일·토큰) 유출이나 리렌더 중복 발화가 없는지, 테스트로 검증됐는지 확인
- **경계·토큰·리소스 무결성**: 모듈 경계 위반, UI 하드코딩(색·간격·폰트 크기), 생성물 불일치, 추가된 에셋/리소스의 번들 등록 및 컴파일 가능 여부 확인

### Step 2. CI 게이트 직접 실행
`quality-gates`의 **보고만 모드**로 레포의 검증 명령을 직접 실행한다. 파일은 고치지 않는다. (그 스킬이 없으면: `.github/workflows/ci.yml`과 프로젝트 매니페스트를 참고해 포맷·문서·경계·계약 검사와 영향 프로젝트 전체의 `lint`, `typecheck`, `test`, `build`를 직접 실행한다.)
- 해당 시 E2E 테스트 및 실동작 확인 (시뮬레이터, 로컬 서버, 브라우저 등 — 환경 제약으로 실행 불가하면 사유를 `SKIPPED`로 기록)
- 시안이 있는 화면은 `visual-qa`의 **보고만 모드**로 실제 화면을 시안과 비교한다. (그 스킬이 없으면 실제 화면을 캡처해 시안과 나란히 확인한다.)

### Step 3. 독립 감사 보고서 출력
이 스킬 디렉토리의 `references/report-template.md` 포맷에 맞춰 보고한다.
- **AC-1 ~ AC-N 판정표** (`PASS` / `SKIPPED (환경 제약)` / `PARTIAL` / `FAIL` + 근거)
- **CI 게이트 실행 결과표**
- **결함 목록** (Blocker vs 경미한 개선 권장)
- **최종 판정**:
  - 모든 AC가 `PASS`(또는 환경 제약 `SKIPPED`만 존재)이고 실행 가능한 CI 게이트가 전부 통과(환경 제약 `SKIPPED`만 허용), 워킹트리가 clean → **`READY`** *(환경 제약 `SKIPPED`가 있으면 수동 확인 체크리스트를 함께 명시)*
  - 하나라도 `FAIL`/`PARTIAL`이거나 CI 실패, 또는 미커밋 변경 잔존 → **`NEEDS_FIX`** (*"`implement-issue #<번호>`로 지적 항목을 수정한 뒤 다시 `verify-issue #<번호>`를 실행하세요."* 안내)

### Step 3-1. 반려 기록 (`NEEDS_FIX` 판정 시)
구현은 다른 세션에서 하므로, 반려 내용을 이슈에 남겨 넘긴다.
1. `gh issue view <번호> --json comments`에서 `## 검증 결과: NEEDS_FIX`로 시작하는 댓글 수를 센다. 이번이 `N = 그 수 + 1`번째다.
2. 아래 형식의 댓글을 보여 주고, 승인받으면 `gh issue comment <번호> --body-file - <<'EOF'`로 남긴다. (`gh`를 못 쓰거나 원치 않으면 복붙용으로 출력한다.)

   ```markdown
   ## 검증 결과: NEEDS_FIX (N번째)
   검증한 커밋: `<짧은 해시>` · 브랜치: `<브랜치명>`

   | # | 실패한 항목 | 파일:라인 | 원인 | 고칠 방향 |
   | --- | --- | --- | --- | --- |
   | 1 | AC-2 | `path/file.ts:42` | ... | ... |
   ```

3. **N이 3 이상이면** 같은 이슈가 세 번 반려된 것이다. 구현을 한 번 더 돌리라고 안내하지 않는다. 반복해서 실패한 항목을 짚고, 스펙이나 접근을 먼저 다시 보라고 권한다(`plan-issue #<번호>`).

### Step 4. PR 생성 또는 기존 PR 갱신 (`READY` 판정 시)
1. `open-pr #<번호>`의 방식으로 PR을 만들거나 갱신한다. 감사 보고서의 AC 판정과 CI 결과, 수동 확인 항목을 넘겨 본문의 검증 결과에 넣는다. 승인은 그 스킬이 제목과 본문을 보여 줄 때 한 번만 받는다.
   - 그 스킬이 없으면: 사용자 확인 후 미푸시 커밋을 `git push -u origin <현재 브랜치>`로 올리고, `gh pr view --json number,url,state`로 열린 PR을 확인한다. 없으면 레포의 `.github/pull_request_template.md` 형식(없으면 변경 내용·영향 범위·검증 결과 순)으로 `gh pr create --title "..." --body-file - <<'EOF'`를 실행하고(`Closes #<번호>` + AC/CI 검증 결과 + 수동 확인 항목 포함), 있으면 `gh pr comment <PR번호> --body-file -`로 재검증 결과를 댓글로 남긴다. `gh`를 못 쓰면 제목과 본문을 복붙용으로 출력한다.
2. 생성 또는 갱신된 PR URL을 출력한다.
3. 이슈에 분석 이벤트가 있으면 `event-spec #<번호>`의 "카탈로그 맞추기"로 코드·이슈·카탈로그를 대조한다. 레포 안 카탈로그 문서는 고치지 않고 차이만 보고에 적고, 외부 카탈로그만 사용자 확인 후 상태를 올린다. (그 스킬이 없으면: 레포 루트 `.dev-workflow.md`의 `이벤트 카탈로그`가 접근 가능한 외부 DB를 가리킬 때 사용자 확인 후 `Event Name` 기준으로 `Implemented` / `Verified`와 PR 링크를 반영하고, 접근할 수 없으면 복붙용 표를 출력한다.)
