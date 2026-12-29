#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT_DIR/android/app"
SRC_MAIN="$APP_DIR/src/main"
OUT_DIR="$ROOT_DIR/dist"
WORK_DIR="$ROOT_DIR/build_apk_tmp"

ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
PLATFORM_JAR="$ANDROID_HOME/platforms/android-35/android.jar"

if [[ ! -f "$PLATFORM_JAR" ]]; then
  echo "ERROR: android.jar not found at $PLATFORM_JAR"
  exit 1
fi

echo "==> Syncing web/ to android assets/www/"
rm -rf "$SRC_MAIN/assets/www"
mkdir -p "$SRC_MAIN/assets/www"
cp -r "$ROOT_DIR/web/"* "$SRC_MAIN/assets/www/"

echo "==> Preparing build directories"
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"/{compiled_res,gen,classes,dex} "$OUT_DIR"

echo "==> Compiling Android resources with aapt2"
"$BUILD_TOOLS/aapt2" compile --dir "$SRC_MAIN/res" -o "$WORK_DIR/compiled_res.zip"

echo "==> Linking resources & generating R.java"
"$BUILD_TOOLS/aapt2" link \
  -o "$WORK_DIR/app-unsigned.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$SRC_MAIN/AndroidManifest.xml" \
  --min-sdk-version 24 \
  --target-sdk-version 35 \
  --version-code 1 \
  --version-name "1.0.0" \
  -A "$SRC_MAIN/assets" \
  --java "$WORK_DIR/gen" \
  --auto-add-overlay \
  "$WORK_DIR/compiled_res.zip"

echo "==> Compiling Java sources"
JAVA_FILES=$(find "$SRC_MAIN/java" "$WORK_DIR/gen" -name "*.java")
javac -source 17 -target 17 -encoding UTF-8 \
  -cp "$PLATFORM_JAR" \
  -d "$WORK_DIR/classes" \
  $JAVA_FILES

echo "==> Converting bytecode to DEX with d8"
CLASS_FILES=$(find "$WORK_DIR/classes" -name "*.class")
"$BUILD_TOOLS/d8" --lib "$PLATFORM_JAR" --min-api 24 --output "$WORK_DIR/dex" $CLASS_FILES

echo "==> Packaging classes.dex into APK"
cp "$WORK_DIR/app-unsigned.apk" "$WORK_DIR/app-with-dex.apk"
(cd "$WORK_DIR/dex" && zip -q "$WORK_DIR/app-with-dex.apk" classes.dex)

echo "==> Aligning APK with zipalign"
"$BUILD_TOOLS/zipalign" -f -p 4 "$WORK_DIR/app-with-dex.apk" "$WORK_DIR/app-aligned.apk"

KEYSTORE="$ROOT_DIR/scripts/midad-release.jks"
if [[ ! -f "$KEYSTORE" ]]; then
  echo "==> Generating signing keystore"
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "midad2026" \
    -keypass "midad2026" \
    -alias "midad" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Midad Workspace, OU=Mobile, O=Midad, L=Cairo, C=EG" \
    >/dev/null 2>&1
fi

FINAL_APK="$OUT_DIR/Midad-v1.0.0.apk"
echo "==> Signing APK with apksigner"
"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass "pass:midad2026" \
  --key-pass "pass:midad2026" \
  --ks-key-alias "midad" \
  --out "$FINAL_APK" \
  "$WORK_DIR/app-aligned.apk"

echo "==> Verifying signed APK"
"$BUILD_TOOLS/apksigner" verify --verbose "$FINAL_APK" | head -n 8
ls -lh "$FINAL_APK"

rm -rf "$WORK_DIR"
echo "==> DONE: $FINAL_APK"
