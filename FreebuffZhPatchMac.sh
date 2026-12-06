#!/bin/bash
set -euo pipefail

if ! command -v python3 >/dev/null 2>&1; then
    printf '错误：需要 Python 3 才能运行 macOS 汉化脚本。\n' >&2
    exit 1
fi

script_dir="$(cd "$(dirname "$0")" && pwd)"
exec python3 "$script_dir/FreebuffZhPatchMac.py" "$@"
