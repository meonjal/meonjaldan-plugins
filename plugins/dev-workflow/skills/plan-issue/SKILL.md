---
name: plan-issue
description: >
  기획서(Notion 링크 또는 텍스트)와 디자인(Figma 링크 또는 설명)을 현재 코드베이스·컨벤션·기존 ADR과 대조해
  빈틈 보완, 기술 설계, 단계별 구현 플랜, (필요 시) ADR 문서, GitHub Issue 생성·업데이트·상태 관리를 수행한다.
  신규 피처 플래닝을 시작하거나("이슈 파줘", "기획서 빈틈 찾아서 설계해줘", Notion/Figma 링크 또는 텍스트 전달),
  기존 GitHub 이슈(#번호 또는 이슈 URL)에 PM/디자이너 답변이나 변경된 링크를 반영해 스펙을 확정할 때 반드시 사용한다.
  단, 이미 확정된 이슈의 실제 코드 구현, 단순 버그 리포트 작성, 단순 문서 요약·번역에는 사용하지 않는다.
---

# plan-issue

기획(Notion/텍스트) + 디자인(Figma/설명) + 현재 코드베이스·컨벤션을 3방향 대조해 **빈틈 보완 + 기술 설계 + (필요 시) ADR 생성 + GitHub Issue 생성·관리**까지 수행하는 플래닝 전용 스킬이다.

## 절대 규칙 (Hard Guardrails)
1. **프로덕션·테스트 소스 코드는 절대 수정하지 않는다.** (이유: 플래닝과 구현 컨텍스트를 분리해 설계 품질을 유지하기 위함. 허용되는 파일 쓰기는 사용자 승인 후 생성하는 ADR 문서뿐이다.)
2. **빈 부분은 코드베이스·컨벤션 기준으로 추천안(Proposed Default)을 먼저 채운다.** 단, 비즈니스 정책상 PM/디자이너 확정이 꼭 필요한 항목은 `[확인 필요]`로 구분하고 임의 확정하지 않는다.
3. **Figma 링크에 `node-id`가 없으면 전체 파일을 읽지 않는다.** (이유: 무관한 페이지로 컨텍스트가 폭발·오염되는 것을 막기 위함.) `node-id`가 있더라도 최상위 Page나 대형 Section이면 먼저 구조 메타데이터만 조회해 대상 Frame을 좁힌다.
4. **Notion 하위 페이지 탐색은 기획서 본문에서 직접 참조된 핵심 페이지로 제한**하고, 문서가 과도하게 크면 요약 범위를 먼저 확인한다.
5. **완료 조건(AC)은 테스트·실동작으로 Pass/Fail 판정 가능한 문장으로만 쓴다.** ("자연스럽게 동작한다" 같은 추상 표현 금지)
6. **사용자 확인 없이 외부 상태 변경(GitHub Issue 생성·수정, ADR 파일 생성, Slack 메시지 전송)을 실행하지 않는다.** 모드 1·2 모두 채팅에 초안·대상 채널·변경 요약을 먼저 제시하고 승인을 받은 뒤 실행한다.
7. **템플릿 참조 경로**: 본 문서의 `references/issue-template.md`, `references/adr-template.md`, `references/mixpanel-guide.md`는 현재 작업 레포가 아니라 **이 스킬이 설치된 디렉토리(`SKILL.md`와 같은 위치)** 기준이다. Step 3(Mixpanel 설계), Step 5(초안 작성), Step 6(ADR 생성) 시점에 각각 읽어 사용한다.

## Pre-flight Check
실행 전 아래를 확인한다.
1. `gh auth status` 및 `gh repo view --json nameWithOwner` 확인
   - `gh` 미설치·미인증 또는 GitHub 레포 미연결 시 바로 중단하지 말고, **"GitHub Issue 생성/수정 없이 플래닝·기술 설계·마크다운 초안만 채팅으로 출력할까요?"**라고 선택지를 제시한다.
2. **Notion/Figma 링크가 포함된 경우**: 사용 가능한 MCP/조회 도구 유무와 접근 권한 확인
   - 도구가 없거나 권한 오류(403/404)가 발생하면 임의로 추측하지 말고 즉시 알린 뒤, **"기획 텍스트나 화면 스크린샷/설명을 직접 붙여넣어 주시면 계속 진행할 수 있습니다"**라고 Fallback을 안내한다.
   - Figma URL에 `node-id`가 없으면 특정 Frame/Section 링크를 요청한다.

## 실행 모드 선택
- **모드 1 (신규 플래닝 & 이슈 생성)**: Notion/Figma 링크 또는 텍스트 기획·요구사항이 입력되고, 대상 기존 이슈가 없는 경우
- **모드 2 (기존 이슈 스펙 업데이트)**: 기존 이슈 번호(`#<번호>`) 또는 GitHub Issue URL이 함께 주어지고, 답변 반영·스펙 변경(새 링크 포함)·재검토를 요청한 경우

---

## 모드 1: 신규 피처 플래닝 & 이슈 생성

### Step 1. 코드베이스·컨벤션 스캔 & 중복 이슈 확인
- `AGENTS.md`, `CLAUDE.md`, `README.md`, 언어별 매니페스트(`package.json` 등)에서 기술 스택과 검증 커맨드(`lint`, `typecheck`, `test`, `build`)를 파악한다.
- 디렉토리 구조, 유사 피처 패턴, 공통 UI 컴포넌트, API/상태관리/에러처리 컨벤션을 확인한다.
- 기존 ADR 폴더(`docs/adr/`, `docs/decisions/`, `adr/`, `contributing/decisions/`)와 관련 ADR을 확인한다.
- `gh issue list --state open --search "<핵심 키워드>" --limit 10`으로 동일/유사 오픈 이슈가 이미 있는지 확인한다.

### Step 2. 요구사항·디자인 수집 및 3방향 대조
- **기획(Notion/텍스트)**: 핵심 목표, 비즈니스 정책, 권한/제약 조건, 예외 케이스, Out of Scope 추출
- **디자인(Figma `node-id`/설명)**: 화면 구조, 실제 문구(카피), 인터랙션, 상태별 UI(기본/로딩/에러/빈 상태), 디자인 토큰 추출
- **3방향 대조**:
  - **빈틈 보완**: 누락된 로딩/에러/빈 상태, 중복 클릭 방지, 경계값, 접근성 등을 현재 레포 패턴·공통 컴포넌트 기준 **추천안**으로 채운다.
  - **충돌·정책 질문**: 기획과 디자인이 어긋나거나 코드베이스 컨벤션만으로 정할 수 없는 비즈니스 정책만 `[확인 필요]`로 추린다.

### Step 3. 기술 설계, Mixpanel 이벤트 & 단계별 구현 플랜 작성
- **아키텍처 & 모듈 구조**: 신규/수정 모듈 책임 분리, 재사용할 기존 모듈, Out of Scope
- **데이터 & 상태 흐름**: API 요청/응답 스키마, 에러 코드 처리, 상태 관리 및 캐시 전략
- **Mixpanel 분석 이벤트 설계**: `references/mixpanel-guide.md`와 기존 이벤트 카탈로그(레포 `docs/analytics/event-catalog.md` 또는 Notion 이벤트 카탈로그 DB)를 먼저 확인해 중복·네이밍 충돌을 막고, 이번 피처에서 추적해야 할 핵심 이벤트 표(이벤트명, 트리거 시점, 프로퍼티, 플랫폼)를 정의한다. PII(원문·이메일·토큰 등)는 제외하고, 추적 대상 행동이 없는 순수 내부 리팩토링이면 "해당 없음"으로 표기한다.
- **단계별 구현 플랜**: 작은 단위로 검증 가능한 구현 순서 체크리스트

### Step 4. ADR 필요 여부 자동 판단
아래 트리거 중 **하나라도 해당**하면 ADR 생성을 제안한다. (기존 패턴 내 일상적 구현·단순 UI 추가에는 만들지 않는다.)
- 프로젝트에 없던 **새 외부 의존성/라이브러리** 도입
- 레포에 없던 **새 아키텍처·상태관리·에러처리·API 패턴** 도입
- **되돌리기 어렵고 대안 간 트레이드오프**가 뚜렷한 기술 결정
- 기존 Accepted ADR과 충돌하거나 **대체(Supersede)**하는 변경

### Step 5. 채팅 프리뷰 제시 (생성 전 확인)
이 스킬 디렉토리의 `references/issue-template.md`를 읽어 채팅에 전체 초안을 제시한다.
- **빈틈 보완(추천안)**, **기술 설계**, **중복 이슈 여부**를 명확히 보여준다.
- **라벨 사전 확인**: `gh label list --limit 100` 결과를 바탕으로 사용할 라벨(예: 레포 기존 타입 라벨 + `status:needs-spec` / `status:spec-approved`)을 안내하고, 없는 라벨을 새로 만들지 여부를 함께 묻는다.
- **ADR 제안(해당 시)**: ADR 제목, 결정 요약, 고려한 대안, 예정 파일 경로(`docs/adr/NNNN-slug.md`)를 함께 제시한다.
- 미결 질문이 있으면 바로 답할 수 있는지, PM/디자이너 확인이 필요한지 물어본다.

### Step 6. GitHub Issue & ADR 생성 (승인 후 실행)
사용자가 승인하면 **순환 의존성이 생기지 않도록 반드시 아래 순서**로 실행한다.
1. **ADR 번호·경로 사전 확정 (ADR 필요 시)**: 기존 ADR 폴더(없으면 `docs/adr/`)의 최대 번호 + 1(`NNNN`, 4자리 0패딩)로 파일 경로를 확정한다.
2. **라벨 준비**: 사용자가 생성에 동의한 라벨만 `gh label create`로 만든다. 권한이 없거나 라벨 생성을 원치 않으면 라벨 없이 생성하고 본문 상단에 상태를 표기한다.
3. **GitHub Issue 생성**: 확정된 ADR 경로 링크를 포함해 이슈를 생성하고 `#<이슈번호>`를 확보한다.
   - 마크다운 이스케이프 깨짐을 막기 위해 반드시 `--body-file -`와 quoted heredoc(`<<'EOF'`)을 사용한다.
   - 템플릿의 제목 행(`# [Feature] ...`)은 `--title`에만 넣고 본문(`--body`)에는 중복 삽입하지 않는다.
   - 상태 라벨: 미결 질문이 모두 해소되면 `status:spec-approved`, 남았으면 `status:needs-spec`.
4. **ADR 파일 생성 (ADR 필요 시)**: 현재 레포에 기존 ADR 문서가 있으면 그 포맷을 우선 따르고, 없으면 이 스킬 디렉토리의 `references/adr-template.md`를 읽어 방금 확보한 `#<이슈번호>`를 `Related Issue`에 기입해 파일을 생성한다.
   - **Git 처리**: 임의로 커밋·푸시하지 않는다. 현재 브랜치와 생성된 ADR 파일 경로를 알리고 *"별도 브랜치로 커밋/PR하거나 구현 브랜치에 포함하세요"*라고 안내한다. (사용자가 명시적으로 커밋을 요청한 경우에만 진행)
5. **종료 출력**:
   - 생성된 **GitHub Issue 번호·URL**과 (생성했다면) **ADR 파일 경로** 출력
   - `status:needs-spec`이면 **Slack 확인 요청 메시지**를 채팅에 먼저 출력한다.
     - **전송 우선순위** (항상 대상 채널과 메시지 내용을 사용자에게 확인받은 뒤 전송):
       1. `MEONJALDAN_API_KEY` 환경변수가 있으면 `meonjaldan-bot` 중계 API(`POST https://meonjaldan-bot.kkardy.dev/api/v1/messages`)로 발송 → 응답의 `permalink`, `channel`, `ts`를 `gh issue edit <번호>`로 이슈 본문 `## 2. 원본 링크`의 `Slack 확인 스레드`에 자동 기록한다. *(예: `[스레드](<permalink>) (channel: C..., ts: 1765...)`)*
       2. `MEONJALDAN_API_KEY`가 없고 Slack MCP가 사용 가능하면 Slack MCP로 발송하고 스레드 URL을 이슈 본문에 기록한다.
       3. 둘 다 없거나 사용자가 직접 보낼 경우 복붙용 텍스트만 출력한다.
   - `status:spec-approved`이면 *"이제 새 세션(Context Reset)에서 `implement-issue #<번호>`로 구현을 시작하세요."* 안내

---

## 모드 2: 기존 이슈 스펙 업데이트 (`#<번호>` 또는 이슈 URL 입력 시)

1. `gh issue view <번호> --json title,body,labels,url,state`로 현재 이슈 내용·상태·미결 질문을 조회한다. `state`가 `CLOSED`이면 이미 닫힌 이슈임을 알리고 계속 진행할지 확인한다.
2. **답변 및 변경 입력 수집**:
   - 사용자가 답변 텍스트 없이 `#<번호>`만 입력했거나 Slack 동기화를 요청한 경우: 이슈 본문의 `Slack 확인 스레드` 항목(`channel`, `ts` 또는 스레드 URL)을 찾아 아래 순서로 스레드 답글을 읽어온다.
     1. `MEONJALDAN_API_KEY`가 있고 `channel`·`ts`를 확인할 수 있으면 `GET https://meonjaldan-bot.kkardy.dev/api/v1/threads?channel=<channel>&ts=<ts>&include_root=false`로 답글을 조회한다.
     2. 그렇지 않고 Slack MCP가 있으면 Slack MCP로 스레드 답글을 조회한다.
     3. 둘 다 없으면 답글 텍스트를 붙여넣어 달라고 Fallback 안내한다. 새 답글이 없으면 알리고 종료한다.
   - 새 Notion/Figma 링크가 함께 주어졌으면 Pre-flight Check 및 Step 2 대조를 수행한다.
3. 전달받은 답변·변경 사항을 **빈틈 보완, 기술 설계, 완료 조건(AC)**에 반영하고, 해결된 질문은 `[x]`로 체크하며 결정 내용을 병기한다. 새로운 ADR 필요 여부도 재판단한다.
4. 변경 diff 요약을 채팅에 먼저 보여주고 **사용자 확인을 받는다.**
5. 확인 후 `gh issue edit <번호> --body-file - <<'EOF'`로 본문을 안전하게 업데이트한다. (ADR이 새로 승인되면 모드 1 Step 6-4 규칙대로 생성)
6. 라벨 및 후속 안내:
   - **모든 미결 질문 해소**: 기존 라벨 목록을 확인해 `status:spec-approved`가 있고 권한이 있으면 `gh issue edit <번호> --remove-label "status:needs-spec" --add-label "status:spec-approved"`를 실행한다. 라벨이 없거나 권한이 없으면(또는 본문 상단 `**Status**`로 관리 중이면) 라벨 생성 여부를 묻거나 본문 상단 `**Status**`를 `status:spec-approved`로 갱신한다. Slack 확인 스레드가 연결되어 있고 사용자가 원하면 `meonjaldan-bot` (`POST /api/v1/messages` with `thread_ts`) 또는 Slack MCP로 `✅ #<번호> 스펙 확정 완료했습니다.` 답글을 남긴다. 완료 후 새 세션에서 `implement-issue #<번호>`로 구현을 시작하라고 안내한다.
   - **일부 질문만 해소**: `status:needs-spec`을 유지하고 **남은 미결 질문용 Slack 팔로업 메시지** 출력 (연결된 스레드가 있으면 확인 후 스레드 답글로 발송 가능)
