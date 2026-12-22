# `.dev-workflow.md` 양식

작업 레포 루트에 `.dev-workflow.md`로 저장한다. 모든 항목은 선택이고, 쓰지 않는 줄은 지운다. 비밀 값과 비공개 주소는 적지 않는다.

```md
# dev-workflow 설정

- 기획서: Notion
- 디자인: Figma
- 분석 도구: Mixpanel
- 이벤트 카탈로그: docs/analytics/event-catalog.md
- 질문 채널: Slack #채널이름
- 질문 중계 API: 주소 `TEAM_BOT_API_URL`, 키 `TEAM_BOT_API_KEY`
- 배포: iOS `ios-v*` (앱 경로: apps/ios, packages/design-tokens)
```

| 항목 | 없을 때 |
| :--- | :--- |
| 기획서, 디자인 | 입력받은 링크나 텍스트를 쓴다 |
| 분석 도구 | 레포에서 이미 쓰는 도구를 따르고, 없으면 이벤트 설계를 건너뛴다 |
| 이벤트 카탈로그 | 이슈의 이벤트 표만 쓴다 |
| 질문 채널 | 보낼 채널을 사용자에게 묻는다 |
| 질문 중계 API | 메신저 연결을 쓰거나 복붙용 메시지를 출력한다 |
| 배포 | 태그로 시작하는 워크플로(`push.tags`)를 찾고, 앱 경로는 `apps/<이름>/`과 `packages/`로 본다 (`release-after-merge`가 읽음) |
