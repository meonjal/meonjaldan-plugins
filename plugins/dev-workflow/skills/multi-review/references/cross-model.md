# 크로스 모델 CLI 실행 가이드 (`multi-review` Step 3)

Step 3(크로스 모델 교차 리뷰)이 활성화된 경우에만 이 문서를 읽고 따른다.

## 1. 자가 제외 규칙
- 현재 실행 중인 에이전트와 **같은 계열 CLI는 제외**하고, 설치되어 있는 다른 계열 CLI 1~2개만 호출한다.
  - Claude Code 실행 중 → `codex`, `gemini` 대상
  - Codex 실행 중 → `claude`, `gemini` 대상
  - Gemini CLI / Antigravity 실행 중 → `claude`, `codex` 대상
- 먼저 `which claude codex gemini`로 설치 여부를 확인한다.

## 2. 안전한 Diff 전달 (`ARG_MAX` 및 셸 인젝션 방지)
- diff 문자열을 커맨드라인 인자(`"..."`)로 직접 넘기지 않는다.
- 정제된 diff를 임시 파일(예: `/tmp/multi-review-diff-$$.patch`)에 저장한 뒤 **stdin 리다이렉션**으로 전달하고, 완료 후 임시 파일을 삭제한다.
- 외부 CLI 실행에는 반드시 타임아웃(권장 **120초**)을 둔다. 인증 대기·모델 미지원·네트워크 오류·타임아웃 발생 시 해당 CLI는 건너뛰고 보고서 상단에 미실행 사유만 짧게 기록한다.

## 3. CLI별 비대화형 · 읽기 전용 호출 예시
공통 프롬프트 요약: *"아래 diff를 읽기 전용으로 리뷰해 P0/P1/P2 상위 5개 결함만 `파일:라인`, 위험 시나리오, 수정 방향으로 출력하라. 파일은 절대 수정하지 마라."*

- **Claude CLI** (도구 비활성화로 순수 텍스트·읽기 전용 보장):
  ```bash
  claude -p "<리뷰 프롬프트>" --tools "" < /tmp/multi-review-diff-$$.patch
  ```
- **Codex CLI** (비대화형 + 읽기 전용 샌드박스 + 승인 프롬프트 비활성화):
  ```bash
  codex exec --sandbox read-only --config 'approval_policy="never"' "<리뷰 프롬프트>" < /tmp/multi-review-diff-$$.patch
  ```
- **Gemini CLI** (비대화형 프롬프트 모드, 읽기 전용):
  ```bash
  gemini -p "<리뷰 프롬프트>" < /tmp/multi-review-diff-$$.patch
  ```

*(환경이나 CLI 버전에 따라 플래그가 다를 수 있으므로, 에러 시 `<cli> --help`로 확인하거나 해당 CLI를 스킵하고 사유를 보고한다.)*
