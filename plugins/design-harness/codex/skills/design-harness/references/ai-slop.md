# AI slop 판정 원칙

화면의 장식이나 카피가 제품의 정보·행동·상태 전달을 방해할 때 수정한다. 기준은 사용자 요청, 제품 문맥, 프로젝트의 DESIGN.md, 해당 대안의 화면과 실제 동작이다. 스타일만 보고 화면의 제작 주체를 추정하지 않는다.

## 증거와 판정

1. 데스크톱과 모바일 캡처를 직접 확인하고 같은 대안의 브라우저 보고서를 읽는다. `renderedSlop`, `eyebrowReview`, `cardBorderReview`는 후보를 찾는 근거다. 보고서가 없거나 검사 범위가 잘린 경우를 검출 0건과 구분한다.
2. 후보의 위치와 화면에서 하는 일을 확인한다. 정보나 조작을 방해하는 근거가 있으면 슬롭으로 판단한다. 접근성·사용성 결함과 선택적 취향은 별도로 표현한다. 여러 검사기가 같은 문제를 찾으면 한 번만 기록한다.
3. `issues`에는 확인된 문제와 구체적인 수정안을 넣는다. 사용자가 보는 문구나 컴포넌트, 해당 뷰포트, 실제 영향, 재검증할 동작을 적는다. 합리적인 선택이나 불확실한 후보는 요약에 설명하고 수정 지시로 넘기지 않는다.

## 규칙

- **TYPE-02 · 제목 위 문구**. 제목을 반복하거나 내용 없이 관심만 끄는 아이브로우가 위계를 흐리면 빼거나 기존 제목과 합친다. 분류, 경로, 단계, 상태, 접근성에 필요한 라벨은 남긴다. 후보의 실제 역할을 확인한 뒤 삭제를 판단한다.
- **CARD-BORDER · 과한 카드 테두리**. 강한 테두리가 그림자나 중첩 경계와 겹쳐 내용보다 앞서 보이거나, 모든 카드에 같은 강조 테두리가 반복되어 구분이 어려우면 기본 테두리를 가볍게 하거나 경계를 간격·구분선으로 정리한다. 단일 얇은 구분선, 키보드 포커스 링, 선택·오류·진행을 전달하는 경계는 유지한다.
- **LAYOUT-04 · 장식용 번호**. 순서나 진행을 전달하는 번호는 남긴다. 순서와 무관한 구역들을 번호만으로 강조하고 목록 이외의 의미가 없다면 빼는 것을 검토한다.
- **VISUAL-02 · 반복 아이콘 타일**. 반복되는 아이콘이 항목의 빠른 구분이나 다음 행동을 돕는지 본다. 모든 항목에 같은 장식이 붙어 시선을 분산하면 덜어낸다. 구분·상태·조작을 알려주는 아이콘은 남긴다.
- **기타 시각 항목**. 크림색 배경, 그라데이션 문자, 한쪽 강조 테두리는 화면에서 구체적인 불편을 만드는지 확인한다. 색이 브랜드를 표현하거나 테두리가 상태를 전달하면 그 역할을 남긴다.

## 내장 검사 범위

아래는 이전에 사용한 감지기 0.1.35의 62개 규칙을 대응시킨 목록이다. 현재 검사는 캡처 시점의 DOM·CSS와 브라우저 이벤트를 사용한다. 같은 이름이라도 이전 감지기와 세부 임계값, 정적 소스 검사 범위, 결과 개수가 일치한다고 가정하지 않는다.

| 범위                  | 대응 규칙                                                                                                                                                                                                                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 색과 표면             | `side-tab`, `gradient-text`, `ai-color-palette`, `cream-palette`, `buried-raster`, `hard-offset-shadow`, `dark-glow`, `radial-halo`, `radial-spotlight-glow`, `gray-on-color`, `gpt-thin-border-wide-shadow`, `repeating-stripes-gradient`, `codex-grid-background`                                                        |
| 글자와 줄             | `overused-font`, `flat-type-hierarchy`, `italic-serif-display`, `oversized-h1`, `extreme-negative-tracking`, `low-contrast`, `line-length`, `tight-leading`, `skipped-heading`, `heading-rhythm`, `justified-text`, `straggler`, `unbalanced-heading`, `tiny-text`, `undersized-ui-text`, `all-caps-body`, `wide-tracking` |
| 배치와 가시성         | `nested-cards`, `monotonous-spacing`, `numbered-section-labels`, `content-hidden-at-rest`, `edge-flush-cards`, `text-occlusion`, `first-viewport-column-overflow`, `cramped-padding`, `body-text-viewport-edge`, `text-overflow`, `repeated-container-text`, `clipped-overflow-container`                                  |
| 장식과 동작           | `bounce-easing`, `pulsing-dot`, `blinking-cursor`, `shape-assembled-illustration`, `organic-clip-path`, `marquee`, `icon-tile-stack`, `broken-image`                                                                                                                                                                       |
| 카피                  | `em-dash-overuse`, `marketing-buzzword`, `aphoristic-cadence`, `theater-slop-phrase`. 언어별 사례가 한정되어 있으므로 문맥과 반복 여부를 확인한다.                                                                                                                                                                         |
| 기존 보고서 필드      | `hero-eyebrow-chip`과 `kicker-above-heading`은 `eyebrowReview`의 TYPE-02, `border-accent-on-rounded`는 `cardBorderReview`의 CARD-BORDER, `script-error`는 브라우저 오류 이벤트에서 확인한다.                                                                                                                               |
| 명시적 토큰이 있을 때 | `design-system-font`, `design-system-color`, `design-system-radius`, `design-system-font-size`. 검증된 허용 목록이 선언된 그룹만 비교한다.                                                                                                                                                                                 |

글자 대비는 단색 배경과 계산된 글자색을 합성해 4.5:1 또는 큰 글자의 3:1 기준으로 확인한다. 이미지·그라데이션·혼합 효과 때문에 배경을 확정할 수 없는 텍스트는 `contrastSkipped`에 기록한다. 겹침은 화면 안의 일부 텍스트 지점에서 위에 그려진 불투명 요소를 확인하고, 잘림은 글자 범위가 숨김·클립 경계를 벗어나는지 본다. 의도된 스크롤 영역은 잘림으로 분류하지 않는다. 줄 길이는 실제 줄을 재서 긴 줄이 둘 이상인 경우를 찾는다. 보고서의 `truncated`가 참이면 검사가 정한 측정 상한에 도달했다.

토큰 검사는 대상의 `.design-harness/v2/design-tokens.json` 또는 평가 옵션 `designTokens`에 들어온 선택적 `fonts`, `colors`(6자리 HEX), `radii`(px 또는 %), `fontSizes`(px 숫자) 목록을 사용한다. `checkedTokenGroups`가 비어 있으면 토큰 검사는 수행하지 않았다. 숨겨진 다른 화면 상태, 상호작용 이후의 레이어, 글자 대비를 확정하지 못한 배경은 필요한 상태를 직접 열고 비평에서 확인한다.

## 수정과 재검사

비평 결과는 수정 대상 방향을 정제하는 디자이너에게 전달한다. 디자이너는 확인된 지적만 필요한 범위에서 수정하고 콘텐츠, 데이터, 의미 있는 라벨, 상태별 동작을 유지한다. 수정본의 같은 화면과 뷰포트를 다시 검사하고, 해당 문제가 줄었는지와 기능이 유지되는지를 따로 보고한다. 제품 소스 반영은 하네스의 기존 승인 절차를 따른다.

참고: [oh-my-design slop-audit](https://github.com/kwakseongjae/oh-my-design/blob/main/skills/omd-slop-audit/references/pattern-catalog.md).
