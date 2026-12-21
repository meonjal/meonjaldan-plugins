#!/bin/sh
# 렌더러가 쓰는 패키지를 사용자 캐시에 한 번만 설치한다. 플러그인 폴더와 작업 레포는 건드리지 않는다.
set -e
DIR="${FEED_MAKER_HOME:-$HOME/.cache/feed-maker}"
mkdir -p "$DIR"
cd "$DIR"
[ -f package.json ] || echo '{"private":true}' > package.json
npm install --no-audit --no-fund --save-exact playwright@1.66.0 yaml@2
[ -n "$CHROMIUM_PATH" ] || npx playwright install chromium
echo "준비 끝: $DIR"
