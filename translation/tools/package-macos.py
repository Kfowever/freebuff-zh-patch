"""Build the macOS download ZIP with only user entry points at its root."""

import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


TRANSLATION = Path(__file__).resolve().parents[1]
REPO = TRANSLATION.parent
ENTRIES = {"安装.command": "install", "恢复英文.command": "restore", "查看状态.command": "status"}

LAUNCHER = '''#!/bin/bash
cd "$(dirname "$0")" || exit 1
/bin/bash translation/FreebuffZhPatchMac.sh {action} --console-progress "$@"
result=$?
if [ -t 0 ]; then
    read -r -p '按回车键关闭此窗口。' ignored
fi
exit "$result"
'''


def add_file(archive, name, data, executable=False):
    info = ZipInfo(name)
    info.create_system = 3
    info.external_attr = (0o100755 if executable else 0o100644) << 16
    archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    profiles = sorted((TRANSLATION / "library/profiles").glob("*-mac.json"))
    if not profiles:
        parser.error("找不到 macOS 适配文件。")
    versions = [json.loads(profile.read_text(encoding="utf-8"))["appVersion"] for profile in profiles]
    versions.sort(key=lambda version: tuple(map(int, version.split("."))))
    supported = f"从 {versions[0]} 到 {versions[-1]} 的大部分版本" if len(versions) > 1 else versions[0]
    guide = (
        "Freebuff macOS 汉化安装\n\n"
        f"支持 Freebuff {supported}。Apple 芯片和 Intel 共用本包，需要 Python 3。\n\n"
        "全部解压后，双击「安装.command」。看到汉化完成后重新打开 Freebuff。\n"
        "还原时双击「恢复英文.command」，检查时双击「查看状态.command」。\n\n"
        "命令行和自定义安装位置见 translation/docs/macos.md。\n"
    )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    files = [
        TRANSLATION / "FreebuffZhPatchMac.sh",
        TRANSLATION / "FreebuffZhPatchMac.py",
        TRANSLATION / "docs/macos.md",
        TRANSLATION / "library/freebuff-zh-cn.js",
        *profiles,
    ]
    with ZipFile(args.output, "x") as archive:
        add_file(archive, "LICENSE", (REPO / "LICENSE").read_bytes())
        add_file(archive, "安装说明.txt", guide.encode("utf-8"))
        for name, action in ENTRIES.items():
            add_file(archive, name, LAUNCHER.format(action=action).encode("utf-8"), executable=True)
        for file in files:
            name = (Path("translation") / file.relative_to(TRANSLATION)).as_posix()
            add_file(archive, name, file.read_bytes(), executable=file.suffix == ".sh")
    print(args.output)


if __name__ == "__main__":
    main()
