#!/usr/bin/env bash
# design-harness 원본 레포의 integrations/를 이 레포로 다시 복사한다.
# 사용: scripts/sync-design-harness.sh <designharness 체크아웃 경로>
# 원본: meonjal/29th-Team-MEONJALDAN-designharness. 원본 쪽을 고치고 이 스크립트로 가져온다.
set -euo pipefail

src=${1:?designharness 체크아웃 경로를 주세요}
root=$(cd "$(dirname "$0")/.." && pwd)
dest="$root/plugins/design-harness"

for host in claude codex; do
  test -d "$src/integrations/$host" || { echo "$src/integrations/$host가 없습니다" >&2; exit 1; }
  find "$dest/$host" -mindepth 1 -maxdepth 1 ! -name ".${host}-plugin" -exec rm -rf {} +
  cp -R "$src/integrations/$host/." "$dest/$host/"
  cp "$src/LICENSE" "$dest/$host/LICENSE"
done

commit=$(git -C "$src" rev-parse HEAD)
sed -i '' "s/^commit: .*/commit: $commit/" "$dest/SOURCE" 2>/dev/null || sed -i "s/^commit: .*/commit: $commit/" "$dest/SOURCE"
node "$root/scripts/check.mjs"
echo "design-harness를 $commit 기준으로 가져왔습니다. 매니페스트의 version도 확인하세요."
