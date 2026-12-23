# 분석 이벤트 설계 가이드 (`event-spec`)

어떤 분석 도구(Mixpanel, Amplitude, GA4 등)를 쓰든 같은 규칙을 따른다. 도구와 카탈로그 위치는 작업 레포의 `.dev-workflow.md`에서 읽고, 없으면 레포에서 이미 쓰는 것을 따른다.

## 1. 네이밍 & 프로퍼티 규칙 (레포 기존 컨벤션이 있으면 최우선)
- **Event Name**: `snake_case` + `<object>_<action>` 과거형 (예: `home_viewed`, `highlight_bubble_clicked`, `diary_created`, `heart_sent`)
- **Property Key**: `snake_case` (예: `highlight_type`, `entry_point`, `days_together`, `is_first_time`)
- **공통 규칙**:
  - 화면 진입(`*_viewed`), 핵심 CTA 클릭(`*_clicked`), 도메인 완료(`*_completed` / `*_created`), 실패(`*_failed`)를 구분한다.
  - PRD 지표(상호 공유, 자발적 공유, 리텐션 퍼널 등)와 무관한 무의미한 클릭 이벤트는 남발하지 않는다.

## 2. 절대 금지 — PII(개인정보) 및 민감 데이터
아래 값은 이벤트 프로퍼티에 절대 넣지 않는다.
- 이름/실명, 이메일, 전화번호, 주소, 비밀번호, 인증 토큰
- 사용자가 작성한 원문 콘텐츠(일기 본문, 낙서 이미지 URL, 답장 내용 등) → 대신 `has_text: boolean`, `media_count: number`, `content_length: number` 같은 메타데이터만 전송

## 3. 구현 & 테스트 원칙
- 분석 SDK를 화면 코드에서 직접 호출하지 않고, 레포의 **공통 Analytics 래퍼/포트(예: `AnalyticsTracker` 프로토콜/인터페이스)**를 통해 호출한다. (레포에 래퍼가 아직 없으면 얇은 추상화 인터페이스 + No-op/실제 SDK 구현을 제안한다.)
- 중복 발화 방지: SwiftUI `onAppear`/Compose 리컴포지션에서 화면 진입 이벤트가 중복 발화되지 않도록 가드한다.
- 단위 테스트에서 Fake/Spy 트래커로 **이벤트명, 필수 프로퍼티 키·값, 호출 횟수(중복 방지)**를 검증한다.

## 4. 이벤트 카탈로그 동기화 규칙
카탈로그는 팀 설정의 `이벤트 카탈로그`가 가리키는 레포 문서나 외부 DB다. 설정이 없고 레포에도 없으면 이슈의 이벤트 표가 카탈로그를 대신한다.
- **표준 컬럼**: `Event Name` (중복 체크 키), `화면 / 도메인`, `상태` (`Planned` → `Implemented` → `Verified` → `Deprecated`), `카테고리` (`View`/`Click`/`Action`/`Error`), `트리거 시점`, `프로퍼티`, `플랫폼` (`iOS`/`Android`/`Backend`/`Web`), `연결 지표`, `관련 이슈 / PR`
- **단계별 동기화**:
  - 계획: 카탈로그를 먼저 읽어 네이밍 충돌·중복을 막고, 새 이벤트를 `Planned`로 설계한다.
  - 구현: 코드·테스트와 함께 레포 안의 카탈로그 문서가 있으면 `Implemented`로 갱신한다.
  - 검증: 코드와 카탈로그를 대조하고, 승인받은 뒤 외부 카탈로그에 `Event Name` 기준으로 반영한다. (있으면 갱신, 없으면 추가, 행마다 JSON 예시 포함. 접근할 수 없으면 복붙용 표 출력)
