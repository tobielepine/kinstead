#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_HOME:-/tmp/android-sdk}"
BUILD_TOOLS="$SDK/build-tools/35.0.0"
if [[ ! -x "$BUILD_TOOLS/d8" ]]; then
  BUILD_TOOLS="$SDK/build-tools/34.0.0"
fi
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
OUT="$ROOT/android/build"
DIST="$ROOT/dist"
ASSETS="$OUT/assets/www"

rm -rf "$OUT"
mkdir -p "$OUT/compiled" "$OUT/gen" "$OUT/classes" "$ASSETS" "$DIST"

cp "$ROOT/index.html" "$ASSETS/"
cp -R "$ROOT/css" "$ROOT/js" "$ASSETS/"

"$BUILD_TOOLS/aapt2" compile --dir "$ROOT/android/app/src/main/res" -o "$OUT/compiled"
"$BUILD_TOOLS/aapt2" link \
  -o "$OUT/kinstead-unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$ROOT/android/app/src/main/AndroidManifest.xml" \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  -A "$OUT/assets" \
  "$OUT/compiled"/*.flat

javac -encoding UTF-8 --release 8 \
  -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" \
  "$OUT/gen/com/kinstead/family/R.java" \
  "$ROOT/android/app/src/main/java/com/kinstead/family/MainActivity.java" \
  "$ROOT/android/app/src/main/java/com/kinstead/family/KinsteadWifi.java"

"$BUILD_TOOLS/d8" --min-api 24 --lib "$ANDROID_JAR" --output "$OUT" $(find "$OUT/classes" -name '*.class')
(
  cd "$OUT"
  zip -q -u kinstead-unsigned.apk classes.dex
)

"$BUILD_TOOLS/zipalign" -f 4 "$OUT/kinstead-unsigned.apk" "$OUT/kinstead-aligned.apk"

KEYSTORE="$ROOT/android/kinstead-beta.keystore"
if [[ ! -f "$KEYSTORE" ]]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -alias kinstead \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass kinstead-beta -keypass kinstead-beta \
    -dname "CN=Kinstead Beta, OU=Family, O=Kinstead, L=Local, ST=NA, C=CA"
fi

"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:kinstead-beta \
  --key-pass pass:kinstead-beta \
  --out "$DIST/kinstead-beta.apk" \
  "$OUT/kinstead-aligned.apk"

"$BUILD_TOOLS/apksigner" verify "$DIST/kinstead-beta.apk"
echo "APK ready: $DIST/kinstead-beta.apk"
