# meonjaldan-plugins

먼잘단 팀이 Claude Code와 Codex에서 함께 쓰는 플러그인 마켓플레이스예요. 레포 하나에 두 도구의 목록 파일을 나란히 두었어요.

## 설치

비공개 레포라서 `meonjal` 조직 멤버만 설치할 수 있어요. 설치할 때 내 git 인증으로 레포를 받아 오니, 먼저 `gh auth setup-git`을 한 번 실행해 두세요.

**Claude Code**

```text
/plugin marketplace add meonjal/meonjaldan-plugins
/plugin install design-harness@meonjaldan
```

**Codex**

```sh
codex plugin marketplace add meonjal/meonjaldan-plugins
codex plugin add design-harness@meonjaldan
```

새 버전을 받으려면 Claude Code에서는 `/plugin marketplace update meonjaldan`, Codex에서는 `codex plugin marketplace upgrade meonjaldan`을 실행해요.

## 플러그인

| 플러그인 | 내용 | 호출 |
| --- | --- | --- |
| `design-harness` | 제품 화면 대안을 여러 개 만들어 실제 브라우저에서 비교하고 다듬어요 | Claude `/design-harness:design-harness`, Codex `$design-harness` |
| [`dev-workflow`](plugins/dev-workflow/README.md) | `hori` 하나로 시작하면 상태를 보고 맞는 스킬로 보내요. 이슈 플래닝(`plan-issue`) → 구현(`implement-issue`) → 피그마 싱크(`figma-ui-sync`) → 멀티 리뷰(`multi-review`) → 변경 요약(`diff-brief`) → 최종 검증·PR(`verify-issue`) → 머지 후 배포 확인(`release-after-merge`). 따로 떼어 쓰는 작은 스킬 11개(`ask-team`·`event-spec`·`write-adr`·`spec-examples`·`examples-to-tests`·`test-guard`·`quality-gates`·`scoped-commit`·`open-pr`·`token-map`·`visual-qa`) | Claude `/dev-workflow:hori`, Codex `$hori` |
| [`feed-maker`](plugins/feed-maker/README.md) | 브랜드 설정에 맞춰 인스타그램 피드(기능 설명·질문·카드뉴스·공지) 이미지와 캡션을 만들어요 | Claude `/feed-maker:feed-maker`, Codex `$feed-maker` |

### design-harness 사용 전 준비

플러그인에는 스킬과 역할 에이전트만 들어 있어요. 스킬이 불러 쓰는 하네스 라이브러리는 따로 빌드해야 해요.

```sh
git clone https://github.com/meonjal/29th-Team-MEONJALDAN-designharness.git
cd 29th-Team-MEONJALDAN-designharness
pnpm install --frozen-lockfile && pnpm build
pnpm exec playwright install chromium
```

처음 호출할 때 빌드한 `dist/index.js`의 절대 경로를 알려 주면 돼요. Claude용과 Codex용 스킬은 원본에서 내용이 달라서 도구별 폴더에 따로 들어 있어요. `ui-states` 스킬은 Codex용에만 있어요.

## 구조

```text
.claude-plugin/marketplace.json     # Claude Code 목록
.agents/plugins/marketplace.json    # Codex 목록
plugins/<플러그인>/
├── claude/                         # Claude Code가 설치하는 폴더 (.claude-plugin/plugin.json, skills/, agents/)
├── codex/                          # Codex가 설치하는 폴더 (.codex-plugin/plugin.json, skills/)
└── SOURCE                          # 다른 레포에서 가져온 경우 원본 위치와 커밋
scripts/check.mjs                   # 두 목록과 플러그인 폴더 검사
scripts/sync-design-harness.sh      # design-harness 원본에서 다시 가져오기
```

두 도구가 같은 스킬을 쓸 수 있으면 `plugins/<플러그인>/` 한 폴더에 `.claude-plugin/`과 `.codex-plugin/`을 함께 두고 두 목록이 같은 경로를 가리키게 해도 돼요.

## 플러그인 추가·수정

1. `plugins/<이름>/`에 플러그인 폴더를 만들어요. 스킬은 `skills/<스킬>/SKILL.md`에 두고 머리말에 `name`과 `description`을 써요.
2. `.claude-plugin/marketplace.json`과 `.agents/plugins/marketplace.json`에 같은 이름으로 추가해요.
3. 내용을 바꿨으면 두 매니페스트(`plugin.json`)의 `version`을 올려요. 버전이 같으면 이미 설치한 사람에게 갱신되지 않을 수 있어요.
4. 검사를 통과시켜요. 지운 스킬의 이름이 문서에 남아 있으면 여기서 알려 줘요.

```sh
node scripts/check.mjs
claude plugin validate .
```

design-harness는 이 레포에서 직접 고치지 않아요. 원본 레포를 고친 뒤 `scripts/sync-design-harness.sh <원본 체크아웃 경로>`로 가져와요.
