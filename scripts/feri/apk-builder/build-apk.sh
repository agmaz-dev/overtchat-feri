#!/bin/bash
set -euo pipefail
rsync -a --delete --exclude node_modules --exclude .git --exclude .turbo --exclude dist --exclude .next /src/ /build/
cd /build
npm ci --no-audit --no-fund --ignore-scripts >/tmp/ci.log 2>&1 || { tail -30 /tmp/ci.log; exit 1; }
npm rebuild react-native-enriched-markdown >/tmp/rb.log 2>&1 || { tail -30 /tmp/rb.log; exit 1; }
cd apps/mobile
CI=1 npx expo prebuild --platform android --no-install --clean
cd android
export SENTRY_DISABLE_AUTO_UPLOAD=true NODE_ENV=production
./gradlew --no-daemon -Dorg.gradle.jvmargs=-Xmx4g assembleRelease
mkdir -p /out && cp app/build/outputs/apk/release/app-release.apk /out/OvertChat-Feri.apk
ls -la /out
