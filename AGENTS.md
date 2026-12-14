# AGENTS.md

Claude Code·Codex 공용 플러그인 마켓플레이스. 구조와 설치 방법은 [README.md](README.md)를 본다.

- 플러그인을 추가·삭제·이름 변경할 때는 `.claude-plugin/marketplace.json`과 `.agents/plugins/marketplace.json`을 함께 고친다.
- 플러그인 내용을 바꾸면 그 플러그인의 `.claude-plugin/plugin.json`과 `.codex-plugin/plugin.json`의 `version`을 함께 올린다.
- 작업을 마치면 `node scripts/check.mjs`와 `claude plugin validate .`를 통과시킨다.
- `plugins/design-harness/`는 원본(meonjal/29th-Team-MEONJALDAN-designharness)의 복사본이다. 직접 고치지 않고 `scripts/sync-design-harness.sh`로 가져온다.
- 비밀 값(API 키, 토큰)은 플러그인에 넣지 않는다.
- 커밋은 Conventional Commits를 쓴다. 예: `feat(design-harness): ...`, `chore: ...`
