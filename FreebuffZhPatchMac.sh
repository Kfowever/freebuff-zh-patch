#!/bin/bash
# =============================================================================
# Freebuff 汉化助手 · macOS
#
# 与 Windows 版同一套翻译库，但 Mac 上有两处不同：
#
#   1. 换行符
#      Windows 打包用 CRLF，macOS 用 LF。所以 Mac 需要单独的 profile，
#      同一个 Freebuff 版本对应 profiles/<版本>-mac.json。
#
#   2. 代码签名
#      Mac 的 .app 是 Developer ID 签名 + 苹果公证的。改动 app.asar 之后
#      签名失效，必须用 codesign --force --deep --sign - 重新做 ad-hoc 签名，
#      否则系统会直接拒绝启动。因此本脚本改完文件后会自动重签。
#
# 修改方式与 Windows 版一致：在 app.asar 里做**等长字节替换**。
# 译文必须与原文的 UTF-8 字节数完全相同，脚本会强制校验，不等长就中止。
#
# 用法：
#   ./FreebuffZhPatchMac.sh install   安装汉化（默认）
#   ./FreebuffZhPatchMac.sh restore   还原英文
#   ./FreebuffZhPatchMac.sh status    查看状态
# =============================================================================

set -euo pipefail

ACTION="${1:-install}"
APP_PATH="${FREEBUFF_APP:-/Applications/Freebuff.app}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
LIBRARY_DIR="${FREEBUFF_LIBRARY:-$SCRIPT_DIR/library}"
STATE_DIR="${FREEBUFF_STATE:-$HOME/Library/Application Support/FreebuffZhPatch}"
PATCH_ASSET="freebuff-zh-cn.js"

ASAR="$APP_PATH/Contents/Resources/app.asar"
UI_ASSETS="$APP_PATH/Contents/Resources/orchestrator/ui/assets"
INFO_PLIST="$APP_PATH/Contents/Info.plist"
VERSION_PLIST="$APP_PATH/Contents/Info.plist"
MANIFEST="$STATE_DIR/manifest.json"

die()  { printf '错误：%s\n' "$1" >&2; exit 1; }
say()  { printf '%s\n' "$1"; }

sha256_file() {
    [ -f "$1" ] || { printf ''; return; }
    shasum -a 256 "$1" | awk '{print $1}'
}

read_app_version() {
    # CFBundleShortVersionString 是 0.0.208，翻译库用四段的 0.0.208.0
    local short
    short=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$VERSION_PLIST" 2>/dev/null || true)
    [ -n "$short" ] || return 1
    case "$short" in
        *.*.*.*) printf '%s' "$short" ;;
        *.*.*)   printf '%s.0' "$short" ;;
        *)       printf '%s.0.0' "$short" ;;
    esac
}

require_app() {
    [ -d "$APP_PATH" ] || die "没有找到 Freebuff：$APP_PATH。可用 FREEBUFF_APP 指定其他位置。"
    [ -f "$ASAR" ]     || die "找不到 app.asar：$ASAR"
    [ -f "$INFO_PLIST" ] || die "找不到 Info.plist：$INFO_PLIST"
}

quit_app() {
    if pgrep -f "$APP_PATH/Contents/MacOS/Freebuff" >/dev/null 2>&1; then
        say "正在退出 Freebuff…"
        osascript -e 'tell application "Freebuff" to quit' >/dev/null 2>&1 || true
        for _ in $(seq 1 20); do
            pgrep -f "$APP_PATH/Contents/MacOS/Freebuff" >/dev/null 2>&1 || return 0
            sleep 1
        done
        pkill -f "$APP_PATH/Contents/MacOS/Freebuff" >/dev/null 2>&1 || true
        sleep 2
    fi
}

# 用 Python 做字节级替换：读出 profile，校验等长，逐处替换，写回。
# 之所以不用 sed/perl：这里的替换必须精确、可回滚、且要验证命中次数。
apply_patch() {
    local profile="$1"
    python3 - "$ASAR" "$profile" <<'PY'
import json, sys

asar_path, profile_path = sys.argv[1], sys.argv[2]
profile = json.load(open(profile_path, encoding='utf-8'))

data = bytearray(open(asar_path, 'rb').read())
pairs = [
    ('startupOriginalText', 'startupLocalizedText'),
    ('hostedOriginalText',  'hostedLocalizedText'),
]
if profile.get('mode') != 'hosted':
    pairs = pairs[:1]

for src_key, dst_key in pairs:
    src = profile[src_key].encode('utf-8')
    dst = profile[dst_key].encode('utf-8')
    if len(src) != len(dst):
        sys.exit(f"译文与原文长度不一致：{src_key} {len(src)} vs {len(dst)} 字节")
    hits = data.count(src)
    if hits != 1:
        sys.exit(f"{src_key} 命中 {hits} 次（应当恰好 1 次）。应用结构可能已变化，未修改任何文件。")
    idx = data.find(src)
    data[idx:idx + len(dst)] = dst

open(asar_path, 'wb').write(data)
print("  已替换 %d 处文本" % len(pairs))
PY
}

resign_app() {
    say "重新签名（ad-hoc）…"
    # 改动资源后原签名失效。ad-hoc 签名足以让本机运行，
    # 代价是首次启动需要右键 →「打开」确认一次。
    codesign --force --deep --sign - "$APP_PATH" 2>&1 | sed 's/^/  /' || die "重新签名失败"
    codesign --verify --deep "$APP_PATH" >/dev/null 2>&1 \
        && say "  签名校验通过" \
        || die "签名校验失败，应用可能无法启动"
}

do_status() {
    require_app
    local version
    version=$(read_app_version) || die "无法读取 Freebuff 版本"
    say "Freebuff：$APP_PATH"
    say "版本：$version"

    local profile="$LIBRARY_DIR/profiles/$version-mac.json"
    if [ -f "$profile" ]; then
        say "适配数据：$profile ✓"
    else
        say "适配数据：缺少 $version-mac.json ✗（该版本尚未适配 macOS）"
    fi

    if [ -f "$MANIFEST" ]; then
        say "状态：已安装汉化（清单：${MANIFEST}）"
    else
        say "状态：未安装（英文原版）"
    fi
}

do_install() {
    require_app
    local version
    version=$(read_app_version) || die "无法读取 Freebuff 版本"
    say "Freebuff 版本：$version"

    local profile="$LIBRARY_DIR/profiles/$version-mac.json"
    [ -f "$profile" ] || die "当前版本（${version}）没有 macOS 适配数据。请等待该版本的 profile 发布。"

    local asset="$LIBRARY_DIR/$PATCH_ASSET"
    [ -f "$asset" ] || die "缺少界面译文脚本：$asset"

    quit_app
    mkdir -p "$STATE_DIR"

    # 备份：只在第一次安装时保存，避免把已汉化的文件当成原版备份
    local backup_asar="$STATE_DIR/app.asar.orig"
    if [ ! -f "$backup_asar" ]; then
        say "备份原始 app.asar…"
        cp "$ASAR" "$backup_asar"
        cp "$INFO_PLIST" "$STATE_DIR/Info.plist.orig"
        local orig_plist_hash
        orig_plist_hash=$(sha256_file "$INFO_PLIST")
        cat > "$MANIFEST" <<EOF
{
  "schemaVersion": 1,
  "appPath": "$APP_PATH",
  "appVersion": "$version",
  "originalAsarSha256": "$(sha256_file "$backup_asar")",
  "originalPlistSha256": "$orig_plist_hash"
}
EOF
    else
        say "已存在原始备份，继续使用（${backup_asar}）"
    fi

    say "应用汉化…"
    apply_patch "$profile"

    say "安装界面译文脚本…"
    cp "$asset" "$UI_ASSETS/$PATCH_ASSET"

    resign_app

    say ""
    say "完成。重新打开 Freebuff 即可看到中文界面。"
    say "首次启动如提示「无法验证开发者」，右键点应用图标选「打开」即可。"
    say "要还原英文：./FreebuffZhPatchMac.sh restore"
}

do_restore() {
    require_app
    [ -f "$MANIFEST" ] || die "没有安装记录（$MANIFEST 不存在），无需还原。"

    local backup_asar="$STATE_DIR/app.asar.orig"
    [ -f "$backup_asar" ] || die "找不到原始备份：$backup_asar"

    quit_app

    say "还原原始 app.asar…"
    cp "$backup_asar" "$ASAR"

    if [ -f "$STATE_DIR/Info.plist.orig" ]; then
        cp "$STATE_DIR/Info.plist.orig" "$INFO_PLIST"
    fi

    rm -f "$UI_ASSETS/$PATCH_ASSET"

    resign_app
    rm -f "$MANIFEST"

    say ""
    say "已还原为英文界面。"
}

case "$ACTION" in
    install) do_install ;;
    restore) do_restore ;;
    status)  do_status ;;
    *) die "未知操作：${ACTION}（可用：install / restore / status）" ;;
esac
