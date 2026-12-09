#!/bin/bash
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd)
cd "$root"
build_dir=${1:?Temporären Ausgabeordner außerhalb des Schreibtischs angeben}
model_dir=${OVERTCHAT_PARAKEET_MODEL_DIR:-"/Applications/Jan Deutsch.app/Contents/Resources/parakeet-tdt-0.6b-v3-coreml"}
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"

test -d "$model_dir"
export CLANG_MODULE_CACHE_PATH="$build_dir/modules"
swift build --build-system native --package-path speech/apple/coreml --scratch-path "$build_dir/swift" \
  --cache-path "$build_dir/swift-cache" --config-path "$build_dir/swift-config" \
  --security-path "$build_dir/swift-security" -c release -j 4
package_args=(--arm64 --config.directories.output="$build_dir/desktop" --config.mac.minimumSystemVersion=14.0)
if [[ -n ${OVERTCHAT_ELECTRON_DIST:-} ]]; then
  package_args+=(--config.electronDist="$OVERTCHAT_ELECTRON_DIST")
fi
npm run package:mac -w apps/desktop -- "${package_args[@]}"

app="$build_dir/desktop/mac-arm64/OvertChat Feri.app"
resources="$app/Contents/Resources/overtchat-speech"
mkdir -p "$resources/parakeet"
cp speech/apple/server.py "$resources/"
cp "$build_dir/swift/release/OvertChatParakeet" "$resources/parakeet/"
cp "$build_dir/swift/checkouts/FluidAudio/LICENSE" "$resources/parakeet/FluidAudio-LICENSE.txt"
ditto "$model_dir" "$resources/parakeet/parakeet-tdt-0.6b-v3-coreml"
if [[ ${OVERTCHAT_BUILD_LOCAL_BACKEND:-1} == 1 ]]; then
  standalone="apps/web/.next/standalone"
  backend="$app/Contents/Resources/overtchat-local"
  test -f "$standalone/apps/web/server.js"
  ditto "$standalone" "$backend"
  ditto apps/web/.next/static "$backend/apps/web/.next/static"
  ditto apps/web/public "$backend/apps/web/public"
  test -f "$backend/apps/web/drizzle/meta/_journal.json"
  python3 scripts/feri/bundle-local-node.py /opt/homebrew/opt/node@22/bin/node "$backend/runtime"
  "$backend/runtime/bin/node" -e '
    const root = require("node:path").resolve(process.argv[1]);
    const Database = require(require.resolve("better-sqlite3", { paths: [root] }));
    new Database(":memory:").prepare("SELECT 1").get();
  ' "$backend/apps/web"
fi

codesign --force -s AB3FBE4D2A5AA0F881BD90A24691BF09F8B31AA6 "$resources/parakeet/OvertChatParakeet"
codesign --force --deep -s AB3FBE4D2A5AA0F881BD90A24691BF09F8B31AA6 "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent --norsrc --noextattr "$app" "$build_dir/OvertChat-Feri-Mac.zip"
mv "$build_dir/OvertChat-Feri-Mac.zip" "$root/OvertChat-Feri-Mac.zip"
