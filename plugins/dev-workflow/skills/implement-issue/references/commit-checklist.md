# 커밋 쪼개기 체크리스트 (`implement-issue`)

## 원칙
1. **Conventional Commits + 프로젝트/영역 scope** 사용 (레포 `AGENTS.md` 규칙이 있으면 최우선)
   - 예: `docs: ...`, `feat(api): ...`, `feat(web): ...`, `fix(ios): ...`
2. **원본과 생성물은 반드시 같은 커밋에 묶는다**
   - 디자인 토큰 원본 + 생성된 토큰 파일
   - 백엔드 API/스키마 원본 + 생성된 OpenAPI/클라이언트/마이그레이션 파일
3. **각 커밋이 독립적으로 git hook(pre-commit)을 통과해야 한다**
   - `--no-verify`는 절대 사용하지 않는다.
4. **권장 커밋 순서** (변경된 영역만 선택):
   1. `docs:` — ADR 및 문서 인덱스
   2. `feat(<shared/tokens>):` — 공용 패키지·토큰·명세 + 생성물
   3. `feat(<backend/api>):` — 서버 모듈 + 테스트 + API/DB 생성물
   4. `feat(<client/app>):` — 클라이언트 구현 + 에셋 + 테스트
5. **`NEEDS_FIX` 반려 수정 시**: 기존 히스토리를 임의로 리베이스하지 않고 `fix(<scope>): ...` 추가 커밋으로 쌓는다.
