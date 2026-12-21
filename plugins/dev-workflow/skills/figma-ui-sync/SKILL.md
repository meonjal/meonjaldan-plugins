---
name: figma-ui-sync
description: >
  Figma 화면 링크(node-id 포함)를 3~5개 시각 섹션으로 분해해 정확한 패딩·폰트·좌표·토큰을 추출하고,
  컴포넌트 폭발을 막는 3단계 승격 규칙(기존 재사용 / Figma 마스터 INSTANCE / Feature 내부 private)으로 UI를 구현한 뒤,
  Figma 스크린샷과 실제 앱·웹 스크린샷을 Vision으로 대조해 불일치를 최대 2회 자동 수정(Visual QA)한다.
  피그마 시안대로 정밀하게 UI를 맞추거나("피그마대로 정확히 맞춰줘", "화면 불일치 잡아줘", "figma-ui-sync",
  "시뮬레이터랑 피그마 비교해줘") 디자인 디테일 폴리싱이 필요할 때 반드시 사용한다.
  단, 백엔드 전용 작업, 기획서 분석·이슈 생성(plan-issue 사용), 코드 수정 없는 코드 품질 리뷰(multi-review 사용),
  이슈 AC 전수 감사·PR 생성(verify-issue 사용)에는 사용하지 않는다.
---

# figma-ui-sync

전체 화면을 대충 뭉개지 않고 **섹션별 정밀 조회(Bottom-Up) + 컴포넌트 폭발 방지 승격 규칙 + Figma↔실화면 자동 Visual QA 루프**로 시안과 픽셀 단위로 일치시키는 UI 구현·폴리싱 전용 스킬이다.

## 절대 규칙 (Hard Guardrails)
1. **Figma 링크에 `node-id`가 없으면 전체 파일을 읽지 않는다.** (이유: 무관한 페이지로 컨텍스트가 폭발·오염됨. 반드시 대상 Frame/Section의 `node-id`를 요청한다.)
2. **읽기 단위(섹션 분해)와 쓰기 단위(공용 컴포넌트 승격)를 분리한다.** (이유: 모든 블록을 공용 폴더에 넣으면 컴포넌트 폭발이 발생한다.)
   - **1순위**: 기존 `DesignSystem`·공용 컴포넌트 명세 검색 → 이미 있으면 무조건 재사용
   - **2순위**: Figma `type == INSTANCE`(원본 마스터 컴포넌트 존재) → 공용 `DesignSystem` 후보
   - **3순위**: 일반 `FRAME`(1개 화면 전용) → 기본값은 해당 Feature 내부 `private` 뷰로 작성하고, 2번째 화면에서 중복이 생길 때(Rule of 2) 공용으로 승격
3. **색·간격·모서리·폰트 크기는 레포 디자인 토큰을 사용한다.** 토큰에 없는 커스텀 값(그림자·그라데이션 등)만 명시적 사유와 함께 처리하고, 커스텀 폰트 번들 시 **PostScript명뿐 아니라 OpenType `name` 테이블의 Family Name(nid=1)·Full Name(nid=4) 존재 여부**까지 검증한다(누락 시 iOS `UIFont`가 무음으로 시스템 폰트로 fallback됨).
4. **스크린샷에 보이는 시각 이펙트를 임의로 타협하지 않는다.** Figma MCP 코드 출력이 `Texture`(손그림 울퉁불퉁한 보더) 등 이펙트를 누락해 일반 `solid` 보더로 반환하더라도, Figma 스크린샷에 보이면 커스텀 Shape/에셋으로 재현하거나 사용자 확인 없이 표준 스타일로 타협하지 않는다.
5. **Visual QA 자동 수정 루프는 최대 2회로 제한한다.** (이유: 무한 미세조정 방지. 2회 후 남은 미세 차이는 스크린샷 근거와 함께 보고한다.)
6. **실행 환경 Fallback**: 시뮬레이터·에뮬레이터·브라우저를 띄울 수 없는 헤드리스 환경에서는 섹션별 수치 정적 대조(패딩·폰트·토큰·정렬)로 완료하고 Visual QA는 `SKIPPED (환경 제약)`으로 표기한다.
7. **레퍼런스 경로**: `references/component-promotion-and-qa.md`는 현재 작업 레포가 아니라 **이 스킬이 설치된 디렉토리(`SKILL.md`와 같은 위치)** 기준이다. Step 3·4 시점에 읽어 사용한다.

## Pre-flight Check
1. Figma MCP(또는 Figma 조회 도구) 접근 가능 여부 및 URL의 `node-id` 확인 (MCP 미연결 시 시안 스크린샷·수치 직접 입력 Fallback 안내)
2. 레포의 디자인 토큰 파일, `DesignSystem/Components`, 공용 컴포넌트 명세(`components/*.md` 등) 위치 파악
3. 실화면 캡처 환경 확인 (iOS `xcrun simctl`, Android `adb`, 또는 웹 로컬 서버/브라우저)

---

## 실행 절차

### Step 1. 기준선 스캔 & 화면 구조 파악
- 레포의 기존 토큰(`Tokens.*` 등)과 공용 컴포넌트 목록을 먼저 조회한다.
- 대상 Figma 화면(`node-id`)의 메타데이터와 전체 스크린샷(`get_screenshot`)을 확보한다.

### Step 2. 3~5개 시각 섹션 분해 & 정밀 수치 조회 (Bottom-Up 읽기)
화면 전체를 한 번에 추정하지 않고, 주요 시각 블록(예: 상단 바, 프로필/헤더, 핵심 카드/말풍선, 하단 바) 3~5개의 하위 `node-id`를 골라 각각 정밀 조회한다.
- 각 블록별로 **크기, 사방 패딩, 요소 간 간격, 모서리 반경, 폰트(family/weight/size/lineHeight), 색상 토큰, 테두리·텍스처 이펙트, 그림자(CSS blur = SwiftUI radius × 2 환산), 아이콘/꼬리 좌표**를 빠짐없이 추출한다.
- 캐릭터·일러스트 등 비트맵 에셋은 **이미지 파일 내부 투명/배경 여백을 제외한 실제 픽셀 경계(bbox)** 를 측정해 시각 간격 계산에 반영한다.

### Step 3. 3단계 승격 판정 & 작은 단위부터 구현
이 스킬 디렉토리의 `references/component-promotion-and-qa.md` 기준에 따라 각 블록을 분류한다.
- **재사용** → 기존 컴포넌트 사용(필요 시 속성 확장)
- **공용 신규(Figma `INSTANCE`)** → 공용 명세(`components/<Name>.md`) + `DesignSystem` 구현
- **화면 전용(일반 `FRAME`)** → 해당 Feature 내부 `private` 뷰/함수로 구현
- 하위 블록부터 정확히 구현한 뒤 마지막에 화면 컨테이너에서 조립한다.

### Step 4. 자동 Visual QA 루프 (Figma ↔ 실화면 Vision 비교, 최대 2회)
1. 앱/웹을 빌드·실행하고 현재 화면 스크린샷을 캡처한다.
   - iOS: `xcrun simctl io booted screenshot /tmp/ui-qa.png`
   - Android: `adb exec-out screencap -p > /tmp/ui-qa.png`
   - Web: 브라우저 자동화로 뷰포트 캡처
2. **전체 비교 + 핵심 영역 3~4배 확대 크롭 대조**:
   - 전체 화면을 나란히 비교한 뒤, **텍스트(커스텀 폰트 글리프)·카드 테두리·말풍선/버튼·아이콘 영역을 3~4배 확대 크롭**해 `references/component-promotion-and-qa.md`의 6대 체크리스트 + 5대 심층 검증 항목을 대조한다.
3. **동적 상태(인터랙션) 레이아웃 시프트 검증**:
   - 클릭 시 사라지거나 토글·확장되는 요소(말풍선 닫기/읽기, 배지 소멸 등)가 있으면 동작 후 인접 핵심 요소(캐릭터·카드 등)가 밀리거나 점프하지 않는지 확인하고, 필요 시 고정 높이 슬롯이나 투명 placeholder로 위치를 고정한다.
4. 불일치가 발견되면 **해당 불일치 블록의 Figma `node-id`만 다시 정밀 조회**해 수정 → 재빌드 → 재캡처한다. (최대 2회)

### Step 5. 검증 & 보고
- 레포의 포맷·린트·테스트·빌드 게이트를 통과시킨다.
- **분류 결과(재사용 / 공용 신규 / Feature private)**, **Visual QA에서 잡아 고친 불일치 목록**, **최종 스크린샷 경로**를 보고하고 종료한다.
