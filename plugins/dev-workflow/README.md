# dev-workflow

이슈를 정리하고, 구현하고, 검증해서 PR을 만들기까지를 스킬 6개로 나눈 플러그인이에요. Claude Code와 Codex에서 똑같이 쓸 수 있어요.

![dev-workflow 전체 흐름: plan-issue로 이슈를 확정하고 implement-issue로 구현한 뒤 verify-issue로 검증해요. READY면 PR을 만들고 NEEDS_FIX면 구현으로 돌아가요.](./assets/workflow.svg)

계획, 구현, 검증은 **각각 새 세션에서** 실행해요. 구현한 세션이 자기 코드를 스스로 검증하면 놓치는 게 생기기 때문이에요.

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

이슈 하나를 처음부터 끝까지 진행하면 이런 순서예요. Codex에서는 `/dev-workflow:` 대신 `$`를 붙여요. 예: `$plan-issue`

```text
/dev-workflow:plan-issue <Notion 링크> <Figma 링크>     # 이슈 #11이 만들어져요

# 새 세션
/dev-workflow:implement-issue #11

# 새 세션
/dev-workflow:verify-issue #11                          # READY면 승인 후 PR을 만들어요
```

"이슈 #11 구현해줘"처럼 말로 요청해도 돼요.

## 스킬

| 스킬 | 이럴 때 써요 | 결과 | 코드 수정 |
| --- | --- | --- | --- |
| [`plan-issue`](./skills/plan-issue/SKILL.md) | 기획서와 시안으로 이슈를 만들거나, 답변을 받아 스펙을 확정할 때 | GitHub 이슈, 필요하면 ADR | 안 해요 |
| [`implement-issue`](./skills/implement-issue/SKILL.md) | 확정된 이슈를 구현하거나 `NEEDS_FIX`를 고칠 때 | 작업 브랜치와 커밋 | 해요 |
| [`figma-ui-sync`](./skills/figma-ui-sync/SKILL.md) | 화면을 시안과 똑같이 맞출 때 | 맞춘 UI와 비교 스크린샷 | 해요 |
| [`multi-review`](./skills/multi-review/SKILL.md) | 버그·구조·보안과 성능·테스트를 깊게 볼 때 | `P0`~`P2` 결함 목록 | 안 해요 |
| [`diff-brief`](./skills/diff-brief/SKILL.md) | 무엇이 바뀌었는지 빠르게 훑을 때 | 파일별 한 줄 요약 | 안 해요 |
| [`verify-issue`](./skills/verify-issue/SKILL.md) | 완료 조건을 확인하고 PR을 올릴 때 | `READY` 또는 `NEEDS_FIX` 보고서, PR | 안 해요 |

`multi-review`에 "크로스 모델로 리뷰해줘"라고 하면 설치된 다른 AI CLI(Claude·Codex·Gemini)의 의견도 함께 모아요.

## 이슈 상태

구현을 시작해도 되는지는 이슈 라벨로 알 수 있어요.

| 라벨 | 뜻 | 다음에 할 일 |
| --- | --- | --- |
| `status:needs-spec` | PM이나 디자이너에게 확인할 질문이 남았어요 | 답변을 받은 뒤 `plan-issue #번호` |
| `status:spec-approved` | 스펙이 확정됐어요 | 새 세션에서 `implement-issue #번호` |

## 준비물

| 도구 | 쓰는 곳 | 없으면 |
| --- | --- | --- |
| GitHub CLI(`gh`) 로그인 | 이슈·PR 조회와 생성 | 이슈 내용을 붙여넣고, 결과는 복사해서 써요 |
| Notion 연결(MCP) | 기획서 읽기 | 기획 내용을 붙여넣어요 |
| Figma 연결(MCP) | 시안 읽기 | 스크린샷과 수치를 직접 전달해요 |
| `MEONJALDAN_API_KEY` 환경 변수 또는 Slack 연결 | 확인 질문을 Slack으로 보내고 답글 읽기 | 복사해서 보낼 메시지를 만들어 줘요 |
| 시뮬레이터·에뮬레이터·브라우저 | 실제 화면을 시안과 비교 | 수치만 비교하고 화면 비교는 건너뛰어요 |

Figma 링크에는 `node-id`가 있어야 해요. Figma에서 화면을 선택하고 링크를 복사하면 들어가요.

## 꼭 지키는 규칙

- **먼저 물어봐요.** 이슈 생성, 푸시, PR 생성, 댓글, Slack 전송은 내용을 보여 주고 승인을 받은 뒤에 해요.
- **`main`에 직접 커밋하지 않아요.** 항상 작업 브랜치에서 구현하고 git hook을 건너뛰지 않아요.
- **끝없이 고치지 않아요.** 같은 검사가 3번 실패하면 멈추고 원인을 알려요. 화면 비교 후 수정은 2번까지만 해요.
- **추측으로 통과시키지 않아요.** 검증 결과에는 파일 위치나 실행 결과를 근거로 붙여요.
