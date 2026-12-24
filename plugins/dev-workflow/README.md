# dev-workflow

이슈를 정리하고, 구현하고, 검증해서 PR을 만들기까지를 스킬 19개로 나눈 플러그인이에요. 머지한 뒤 배포할지 묻는 것까지 해요. `hori` 하나만 부르면 지금 상태를 보고 맞는 스킬로 보내 줘요. 그 아래에 흐름을 이끄는 스킬 7개와, 하나씩 따로 떼어 쓸 수 있는 작은 스킬 11개가 있어요. Claude Code와 Codex에서 똑같이 쓸 수 있어요.

![dev-workflow 전체 흐름: plan-issue로 이슈를 확정하고 implement-issue로 구현한 뒤 verify-issue로 검증해요. READY면 PR을 만들고 NEEDS_FIX면 구현으로 돌아가요. PR을 머지하면 release-after-merge가 배포할지 물어요. 맨 위의 hori가 지금 상태를 보고 맞는 단계로 보내요. 각 단계 아래에는 불러 쓰는 작은 스킬이 적혀 있어요.](./assets/workflow.svg)

계획, 구현, 검증은 **각각 새 세션에서** 실행해요. 배포 확인은 머지한 세션에서 바로 이어서 해도 돼요. 구현한 세션이 자기 코드를 스스로 검증하면 놓치는 게 생기기 때문이에요.

## 시작하기

레포를 받을 수 있게 `gh auth setup-git`을 한 번 실행한 뒤 설치해요.

**Claude Code**

```text
/plugin marketplace add meonjal/meonjaldan-plugins
/plugin install dev-workflow@meonjaldan
```

**Codex**

```sh
codex plugin marketplace add meonjal/meonjaldan-plugins
codex plugin add dev-workflow@meonjaldan
```

`hori`만 부르면 돼요. 요청과 이슈·브랜치·PR 상태를 보고 지금 필요한 스킬을 골라 진행해요. Codex에서는 `/dev-workflow:` 대신 `$`를 붙여요. 예: `$hori #11`

```text
/dev-workflow:hori <기획서 링크> <디자인 링크>   # 계획: 이슈 #11이 만들어져요
/dev-workflow:hori 로그인 버튼이 두 번 눌려요     # 작은 수정: 가벼운 이슈를 만들어요

# 새 세션
/dev-workflow:hori #11                           # 스펙이 확정됐으면 구현해요

# 새 세션
/dev-workflow:hori #11                           # 구현이 끝났으면 검증하고, READY면 PR을 올려요
                                               # NEEDS_FIX면 다음 hori #11이 반려된 곳을 고쳐요
```

직접 부르는 스킬은 `hori` 하나예요. 나머지 스킬은 `/` 목록에 나오지 않고 `hori`가 골라서 불러요. "이슈 #11 구현해줘", "커밋 나눠줘"처럼 말로 요청해도 `hori`를 먼저 거쳐요. 나머지 스킬의 설명에 "`hori`가 고를 때만 쓴다"고 적어 두었기 때문이에요.

PR을 머지하면 Claude Code는 훅이 배포할지 물어요. Codex에서는 `$hori 배포해줘`라고 하면 돼요.

## 스킬

### 입구

| 스킬 | 이럴 때 써요 | 결과 | 코드 수정 |
| --- | --- | --- | --- |
| [`hori`](./skills/hori/SKILL.md) | 어떤 스킬을 쓸지 모르거나 다음 단계를 이어 갈 때 | 고른 스킬과 이유 한 줄, 그 스킬 실행, 다음 행동 추천 | 안 해요 (고르기만 해요) |

`hori`는 한 번에 스킬 하나만 고르고, 고른 스킬의 승인 절차는 그대로 거쳐요. 스킬이 끝나면 다음 행동을 추천 하나와 대안 둘까지 보여 주고, 고르면 이어서 진행해요. `hori`만 부르면 지금 상태를 보고 다음 할 일을 추천해요. 아래 스킬들은 `user-invocable: false`라서 `/` 목록에는 `hori`만 보여요. `hori`를 빼고 쓰려면 직접 부를 스킬에서 그 줄과 설명의 "`hori`가 고르거나…" 문장을 지워요.

### 흐름 스킬

이슈 하나를 처음부터 끝까지 끌고 가는 스킬이에요. 세부 작업은 아래 작은 스킬의 방식으로 해요.

| 스킬 | 이럴 때 써요 | 결과 | 코드 수정 |
| --- | --- | --- | --- |
| [`plan-issue`](./skills/plan-issue/SKILL.md) | 기획서와 시안으로 이슈를 만들거나, 답변을 받아 스펙을 확정할 때. 버그·작은 수정은 가벼운 이슈로 만들어요 | GitHub 이슈, 필요하면 ADR | 안 해요 |
| [`implement-issue`](./skills/implement-issue/SKILL.md) | 확정된 이슈를 구현하거나 `NEEDS_FIX`를 고칠 때 | 작업 브랜치와 커밋 | 해요 |
| [`figma-ui-sync`](./skills/figma-ui-sync/SKILL.md) | 화면을 시안과 똑같이 맞출 때 | 맞춘 UI, 토큰 대조표, 비교 스크린샷 | 해요 |
| [`multi-review`](./skills/multi-review/SKILL.md) | 버그·구조·보안과 성능·테스트를 깊게 볼 때 | `P0`~`P2` 결함 목록 | 안 해요 |
| [`diff-brief`](./skills/diff-brief/SKILL.md) | 무엇이 바뀌었는지 빠르게 훑을 때 | 파일별 한 줄 요약 | 안 해요 |
| [`verify-issue`](./skills/verify-issue/SKILL.md) | 완료 조건을 확인하고 PR을 올릴 때 | `READY` 또는 `NEEDS_FIX` 보고서, PR | 안 해요 |
| [`release-after-merge`](./skills/release-after-merge/SKILL.md) | PR을 머지한 뒤 배포할지 정할 때 | 앱 변경 확인, 승인 후 버전 태그와 배포 결과 | 안 해요 (태그만 달아요) |

### 작은 스킬

한 가지 일만 하는 스킬이에요. 흐름 스킬이 불러 쓰지만, 직접 불러도 되고 이 폴더만 다른 곳에 복사해도 동작해요.

| 스킬 | 이럴 때 써요 | 결과 | 코드 수정 | 불러 쓰는 곳 |
| --- | --- | --- | --- | --- |
| [`ask-team`](./skills/ask-team/SKILL.md) | PM·디자이너에게 확인 질문을 보내거나 답글을 읽을 때 | 보낸 질문과 스레드 위치, 읽어 온 답 | 안 해요 | `plan-issue` |
| [`event-spec`](./skills/event-spec/SKILL.md) | 추적할 분석 이벤트를 정하고 카탈로그를 맞출 때 | 이벤트 표, 카탈로그 상태 | 카탈로그 문서만 써요 | `plan-issue`, `verify-issue` |
| [`write-adr`](./skills/write-adr/SKILL.md) | 되돌리기 어려운 기술 결정을 기록할 때 | ADR 문서와 인덱스 | 문서만 써요 | `plan-issue` |
| [`spec-examples`](./skills/spec-examples/SKILL.md) | 완료 조건을 사람이 검토할 예시로 풀어 쓸 때 | 이슈의 예시 표(입력 → 기대 결과)와 시나리오 | 안 해요 | `plan-issue` |
| [`examples-to-tests`](./skills/examples-to-tests/SKILL.md) | 예시를 테스트로 옮길 때 | 표 기반 테스트, 시나리오 테스트 | 테스트만 써요 | `implement-issue` |
| [`test-guard`](./skills/test-guard/SKILL.md) | 테스트가 몰래 약해졌는지 볼 때 | 기대값 변경·삭제·skip 목록과 예시 대조 | 안 해요 | `verify-issue` |
| [`quality-gates`](./skills/quality-gates/SKILL.md) | CI와 같은 검사를 로컬에서 돌릴 때 | 검사 결과표 (고치기 모드는 3번까지 수정) | 모드에 따라요 | `implement-issue`, `verify-issue`, `figma-ui-sync` |
| [`scoped-commit`](./skills/scoped-commit/SKILL.md) | 변경을 영역별 커밋으로 나눌 때 | Conventional Commits 커밋 | 안 해요 (커밋만 해요) | `implement-issue` |
| [`open-pr`](./skills/open-pr/SKILL.md) | 브랜치를 푸시하고 PR을 올리거나 갱신할 때 | PR 또는 변경 요약 댓글 | 안 해요 | `verify-issue` |
| [`token-map`](./skills/token-map/SKILL.md) | 시안 값과 디자인 토큰을 맞출 때 | 토큰 대조표 | 안 해요 | `figma-ui-sync` |
| [`visual-qa`](./skills/visual-qa/SKILL.md) | 실제 화면이 시안과 같은지 볼 때 | 비교 스크린샷과 불일치 목록 (고치기 모드는 2번까지 수정) | 모드에 따라요 | `figma-ui-sync`, `verify-issue` |

작은 스킬을 지워도 흐름 스킬은 그대로 돌아가요. 흐름 스킬이 "그 스킬이 없으면" 할 일을 짧게 적어 두었기 때문이에요. 반대로 흐름 스킬 없이 작은 스킬만 써도 돼요.

`spec-examples`, `examples-to-tests`, `test-guard`는 예시를 쓰고, 테스트로 옮기고, 지키는 세 단계예요. 서로 이슈의 `### 예시 표`와 `### 시나리오`로만 이어져요.

Claude Code에서는 `gh pr merge`로 머지하면 훅이 `release-after-merge`를 불러 "배포할까요?"를 물어요. 앱 코드가 안 바뀐 머지(CI·문서만)면 배포할 게 없다고만 알려요. Codex에는 훅이 없어서 "배포해줘"라고 말하면 돼요.

`multi-review`에 "크로스 모델로 리뷰해줘"라고 하면 설치된 다른 AI CLI(Claude·Codex·Gemini)의 의견도 함께 모아요.

## 이슈 상태

구현을 시작해도 되는지는 이슈 라벨로 알 수 있어요.

| 라벨 | 뜻 | 다음에 할 일 |
| --- | --- | --- |
| `status:needs-spec` | PM이나 디자이너에게 확인할 질문이 남았어요 | 답변을 받은 뒤 `plan-issue #번호` |
| `status:spec-approved` | 스펙이 확정됐어요 | 새 세션에서 `implement-issue #번호` |

## 팀 설정

팀마다 다른 도구는 스킬이 아니라 작업 레포 루트의 `.dev-workflow.md`에 적어요. 파일이 없어도 동작하고, 쓰지 않는 줄은 지우면 돼요.

```md
# dev-workflow 설정

- 기획서: Notion
- 디자인: Figma
- 분석 도구: Mixpanel
- 이벤트 카탈로그: docs/analytics/event-catalog.md
- 질문 채널: Slack #채널이름
- 질문 중계 API: 주소 `MEONJALDAN_API_URL`, 키 `MEONJALDAN_API_KEY`
- 배포: iOS `ios-v*` (앱 경로: apps/ios, packages/design-tokens)
```

중계 API의 주소와 키는 각자 환경 변수로 설정하고, 파일에는 **변수 이름만** 적어요. 주소에는 `/api/v1`까지 넣어요. 항목별 설명은 [설정 양식](./skills/plan-issue/references/config-template.md)에 있어요.

## 스킬 바꾸기

스킬끼리는 파일을 공유하지 않고 이슈에 적힌 내용으로만 이어져요. 아래 약속만 지키면 한 단계를 다른 스킬이나 직접 쓴 이슈로 바꿔도 돼요.

| 약속 | 쓰는 쪽 | 읽는 쪽 |
| --- | --- | --- |
| 완료 조건 `AC-1`~`AC-N` | 계획 | 구현, 검증 |
| `Out of Scope` | 계획 | 구현, 검증 |
| `status:needs-spec`, `status:spec-approved` | 계획 | 구현, 검증 |
| `READY`, `NEEDS_FIX` | 검증 | 구현 |
| 이슈 댓글 `## 검증 결과: NEEDS_FIX (N번째)`와 고칠 파일 위치 표 | 검증 | 구현, `hori` |
| `### 예시 표`, `### 시나리오` ([형식](./skills/spec-examples/references/format.md)) | `spec-examples` | `examples-to-tests`, `test-guard` |
| 예시별 결과표 (예시 → 테스트 → 결과) | 검증 | `open-pr` (PR 본문) |
| `### 분석 이벤트` 표 | `event-spec` | 구현, 검증 |
| `확인 스레드` 줄 (채널과 `ts`) | `ask-team` | `ask-team` (답글 읽기) |
| `관련 ADR` 줄 | 계획, `write-adr` | 구현 |
| 검사 결과표 | `quality-gates` | 검증 보고서, `open-pr` |
| 토큰 대조표 (`실측` 칸은 `visual-qa`가 채워요) | `token-map` | `visual-qa` |

- **하나만 가져가기**: `skills/<스킬>/` 폴더를 통째로 복사해요. `hori` 없이 쓰려면 `SKILL.md` 맨 위의 `user-invocable: false` 줄과 설명의 "`hori`가 고르거나…" 문장을 지워요.
- **빼기**: 폴더를 지우고 `node scripts/check.mjs`를 실행해요. 지운 스킬을 아직 언급하는 곳을 알려 줘요. "그 스킬이 없으면"이 적힌 줄은 그대로 둬도 통과해요.
- **넣기**: `skills/<스킬>/SKILL.md`를 만들고 이 문서의 [스킬](#스킬) 표에 소개를 추가해요. 다른 스킬에서 부를 때는 "`<스킬>`의 방식으로 … (그 스킬이 없으면: …)"처럼 없을 때 할 일도 함께 적어요.

## 준비물

| 도구 | 쓰는 곳 | 없으면 |
| --- | --- | --- |
| GitHub CLI(`gh`) 로그인 | 이슈·PR 조회와 생성 | 이슈 내용을 붙여넣고, 결과는 복사해서 써요 |
| Notion 같은 기획서 도구 연결(MCP) | 기획서 읽기 | 기획 내용을 붙여넣어요 |
| Figma 연결(MCP) | 시안 읽기 | 스크린샷과 수치를 직접 전달해요 |
| Slack 같은 메신저 연결 또는 질문 중계 API | 확인 질문을 보내고 답글 읽기 | 복사해서 보낼 메시지를 만들어 줘요 |
| 시뮬레이터·에뮬레이터·브라우저 | 실제 화면을 시안과 비교 | 수치만 비교하고 화면 비교는 건너뛰어요 |

Figma 링크에는 `node-id`가 있어야 해요. Figma에서 화면을 선택하고 링크를 복사하면 들어가요.

## 꼭 지키는 규칙

- **먼저 물어봐요.** 이슈 생성, 푸시, PR 생성, 배포 태그, 댓글, 메시지 전송은 내용을 보여 주고 승인을 받은 뒤에 해요.
- **`main`에 직접 커밋하지 않아요.** 항상 작업 브랜치에서 구현하고 git hook을 건너뛰지 않아요.
- **끝없이 고치지 않아요.** 같은 검사가 3번 실패하면 멈추고 원인을 알려요. 화면 비교 후 수정은 2번까지만 해요. 같은 이슈가 검증에서 3번 반려되면 더 고치지 않고 스펙을 다시 봐요.
- **테스트 기대값은 몰래 바꾸지 않아요.** 구현 중 기존 테스트의 기대값을 바꾸거나 skip해야 하면 멈추고 승인받아요.
- **추측으로 통과시키지 않아요.** 검증 결과에는 파일 위치나 실행 결과를 근거로 붙여요.
