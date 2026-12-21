# 콘텐츠 JSON

```json
{
  "slides": [{ "type": "cover", "eyebrow": "커플 질문", "title": "답장이\n3시간째 없을 때", "sub": "너는 어떤 쪽이야?", "characters": ["phone.png"] }],
  "caption": "첫 줄에 핵심을 쓴다\n\n본문\n\n#해시태그"
}
```

줄바꿈은 자동으로 되지 않는다. `\n`으로 직접 나눈다.

## 장 종류

| `type` | 필수 | 선택 | 글자 수 |
| --- | --- | --- | --- |
| `cover` | `eyebrow`, `title`, `sub` | `characters` | 제목 두 줄, 한 줄 9자 안팎. 부제 한 줄 20자 안팎 |
| `closing` | `title`, `sub` | `characters` | 표지와 같음. 로고가 위에 붙는다 |
| `feature` | `title`, `screen` | `callouts`, `character`, `characterSide`, `photos`, `photos2` | 말풍선 두 줄, 한 줄 7자 안팎, 최대 2개 |
| `answer` | `eyebrow`, `title`, `character` | | 제목 두 줄, 한 줄 8자 안팎 |
| `choice` | `title`, `options` 2개 | `sub` | 이름 5자, 설명 두 줄에 한 줄 9자 안팎 |
| `list` | `title`, `items` 3개 | `start`, `character` | 제목 한 줄, 항목 20자 안팎 |
| `notice` | `eyebrow`, `title`, `sub`, `screen` | `character`, `characterSide`, `photos` | 제목 **한 줄** 10자 안팎 |

## 값

- `characters`: 표지·마무리의 큰 그림. 둘이 함께 있는 그림은 1개, 따로 있는 그림은 2개.
- `character`: 혼자 쓰는 그림 하나. `characterSide`는 `left` 또는 `right`이며 `character`와 함께 쓴다.
- `callouts`: `[{ "text": "하루 3번까지\n콕콕", "side": "left", "y": 1010 }]`. `y`는 1080×1350 이미지에서 말풍선 위쪽 위치다. `feature`의 폰 화면은 이미지 y 369에서 시작하고 1.3배로 그려지므로, 시안의 y가 `v`인 요소 옆에 두려면 `369 + v × 1.3 - 70`쯤이다. 아래쪽 캐릭터(y 1050 아래)와 같은 쪽에 두면 겹친다.
- `options`: `[{ "character": "rabbit.png", "name": "토끼", "text": "궁금해서\n자꾸 열어봐요" }, …]`
- `start`: 목록이 여러 장일 때 이어지는 번호. 둘째 장은 보통 4.
- `photos`, `photos2`: `{ "y": 370, "h": 108, "images": ["together.png"] }`. 화면 속 사진 줄을 덮는다. 시안의 375pt 기준 좌표이고 가로는 28~360으로 고정이다. 사진이 이 범위 밖에 있으면 화면 이미지에서 직접 지운다.

## 캡션

첫 줄은 표지와 이어지는 한 문장으로 쓴다. 본문은 짧은 줄 여러 개로 나누고, 마지막에 행동 하나(태그, 저장, 번호 댓글 등)를 권한다. 해시태그는 5개 안팎.
