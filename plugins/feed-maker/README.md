# feed-maker

브랜드 설정에 맞춰 인스타그램 피드 이미지와 캡션을 만드는 플러그인이에요. Claude Code와 Codex에서 같은 스킬을 써요.

## 설치

```text
/plugin marketplace add meonjal/meonjaldan-plugins
/plugin install feed-maker@meonjaldan
```

Codex에서는 `codex plugin add feed-maker@meonjaldan`을 실행해요.

## 이렇게 말하면 돼요

- "오늘의 질문 기능으로 피드 만들어줘"
- "기념일이 다가올 때를 주제로 커플 질문 피드 만들어줘"
- "데이트 질문 6가지 카드뉴스 만들어줘"
- "출시 예고 공지 만들어줘"

`.feed-maker/`가 있는 레포에서 부르면 결과가 `.feed-maker/out/<이름>/`에 나와요.

## 브랜드 설정

```text
<레포>/.feed-maker/
├── config.yaml     색·폰트·로고, 무드·말투·캐릭터 규칙
├── content/        장별 문구와 캡션 (JSON)
├── screens/        앱 화면 (375×812, 3배율 PNG)
├── device/         앱 화면을 감싸는 폰 목업 (선택)
├── characters/     캐릭터나 제품 이미지 (투명 PNG)
└── out/            결과 (커밋하지 않음)
```

콩닥 설정은 `couple` 레포에 있어요. 새 브랜드는 "피드 설정 만들어줘"라고 하면 양식부터 만들어요.

## 준비

Node.js 22 이상이 필요해요. 처음 쓸 때 스킬이 `scripts/setup.sh`로 Playwright를 `~/.cache/feed-maker`에 설치해요. 새 캐릭터 포즈의 배경을 지울 때만 Python의 Pillow와 numpy가 필요해요.

이미지를 인스타그램에 올리는 기능은 없어요. 확인한 뒤 직접 올려 주세요.
