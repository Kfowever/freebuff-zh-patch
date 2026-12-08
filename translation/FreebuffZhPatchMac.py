"""Install and restore Freebuff's shared translation library on macOS."""

import argparse
from contextlib import contextmanager
import hashlib
from itertools import cycle
import json
import os
from pathlib import Path
import plistlib
import re
import shutil
import subprocess
import sys
import tempfile
from threading import Event, Lock, Thread
import time


ASAR = "Contents/Resources/app.asar"
PLIST = "Contents/Info.plist"
ASSET = "Contents/Resources/orchestrator/ui/assets/freebuff-zh-cn.js"
ASSET_NAME = Path(ASSET).name


class PatchError(Exception):
    pass


class RollbackError(PatchError):
    pass


@contextmanager
def console_progress(label):
    output = sys.stdout
    if not output.isatty() or os.environ.get("TERM") == "dumb":
        print(label, flush=True)
        yield print
        return

    finished = Event()
    line_lock = Lock()
    frames = cycle("-\\|/")
    clear_line = "\r\033[K"

    def show():
        output.write(f"\r{label} {next(frames)}")
        output.flush()

    def animate():
        while not finished.wait(0.11):
            with line_lock:
                show()

    def report(message):
        with line_lock:
            output.write(clear_line)
            print(message, file=output, flush=True)

    show()
    timer = Thread(target=animate)
    timer.start()
    try:
        yield report
    finally:
        finished.set()
        timer.join()
        output.write(clear_line)
        output.flush()


def command(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True)


def file_hash(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def fingerprint(app):
    asset = app / ASSET
    return {
        "asar": file_hash(app / ASAR),
        "plist": file_hash(app / PLIST),
        "asset": file_hash(asset) if asset.is_file() else None,
    }


def read_version(app):
    with (app / PLIST).open("rb") as file:
        version = plistlib.load(file).get("CFBundleShortVersionString")
    if not isinstance(version, str) or not re.fullmatch(r"\d+\.\d+\.\d+(?:\.\d+)?", version):
        raise PatchError("无法识别已安装的 Freebuff 版本。")
    return f"{version}.0" if version.count(".") == 2 else version


def read_record(record, version):
    try:
        info = json.loads((record / "manifest.json").read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        return {}
    return info if isinstance(info, dict) and info.get("appVersion") == version else {}


def quit_app(app, report):
    executable = str(app / "Contents/MacOS/Freebuff")
    pattern = "^" + re.sub(r"([.\\^$*+?{}\[\]|()])", r"\\\1", executable) + "([[:space:]]|$)"

    def running():
        result = subprocess.run(["pgrep", "-f", pattern], capture_output=True)
        if result.returncode not in (0, 1):
            raise PatchError("无法检查 Freebuff 是否已退出。")
        return result.returncode == 0

    if not running():
        return
    report("正在退出 Freebuff…")
    try:
        command("osascript", "-e", "on run argv\nset appPath to item 1 of argv\n"
                "tell application appPath to quit\nend run", str(app))
    except subprocess.CalledProcessError:
        pass
    for _ in range(20):
        if not running():
            return
        time.sleep(1)
    raise PatchError("Freebuff 仍在运行。请保存工作并退出后再试。")


def apply_patch(asar, profile_path, version):
    profile = json.loads(profile_path.read_text(encoding="utf-8"))
    if profile.get("mode") != "hosted" or profile.get("appVersion") != version:
        raise PatchError("适配文件和当前 Freebuff 版本不匹配。")

    data = asar.read_bytes()
    for prefix in ("startup", "hosted"):
        original = profile[f"{prefix}OriginalText"].encode("utf-8")
        translated = profile[f"{prefix}LocalizedText"].encode("utf-8")
        if not original or len(original) != len(translated):
            raise PatchError(f"{prefix} 译文与原文长度不一致。")
        if data.count(original) != 1:
            raise PatchError(f"{prefix} 原文没有恰好命中一次，当前应用未修改。")
        data = data.replace(original, translated, 1)
    asar.write_bytes(data)


def verify_signature(app):
    command("codesign", "--verify", "--deep", str(app))


def replace_installation(app, app_work, record, state_work):
    original = app_work / "previous.app"
    old_record = state_work / "previous"
    new_record = state_work / "next"
    record_created = False
    try:
        if record.exists():
            record.rename(old_record)
        if new_record.exists():
            new_record.rename(record)
            record_created = True
        app.rename(original)
        (app_work / app.name).rename(app)
    except BaseException:
        try:
            if original.exists():
                original.rename(app)
            if record_created:
                record.rename(new_record)
            if old_record.exists():
                old_record.rename(record)
        except OSError as error:
            raise RollbackError(f"自动回滚失败。应用副本位于 {app_work}，备份位于 {state_work}。") from error
        raise


def change_installation(action, app, state, record, library, version, current, info, report):
    installed = current == info.get("patched")
    if action == "restore" and not installed:
        raise PatchError("当前 Freebuff 与汉化记录不匹配，已停止恢复。")

    profile = library / "profiles" / f"{version}-mac.json"
    asset = library / ASSET_NAME
    if action == "install":
        if not profile.is_file():
            raise PatchError(f"Freebuff {version} 尚无 macOS 适配文件。")
        if not asset.is_file():
            raise PatchError(f"缺少界面译文脚本：{asset}")
        if not installed and current["asset"] is not None:
            raise PatchError("当前应用已有未知汉化记录。请用同版本的官方应用覆盖安装后再试。")
        if installed and current["asset"] == file_hash(asset):
            report("当前 Freebuff 已安装此版汉化。")
            return

    source = record / "original.app" if installed else app
    expected = info["original"] if installed else current
    if fingerprint(source) != expected:
        raise PatchError("原版应用备份校验失败，当前应用未修改。")
    verify_signature(source)

    app_work = Path(tempfile.mkdtemp(prefix=".freebuff-zh-", dir=app.parent))
    state_work = None
    preserve = False
    try:
        state_work = Path(tempfile.mkdtemp(prefix=".transaction-", dir=state))
        staged = app_work / app.name
        command("ditto", str(source), str(staged))
        if fingerprint(staged) != expected:
            raise PatchError("原版应用复制校验失败，当前应用未修改。")

        if action == "install":
            new_record = state_work / "next"
            new_record.mkdir()
            backup = new_record / "original.app"
            command("ditto", str(staged), str(backup))
            if fingerprint(backup) != expected:
                raise PatchError("原版应用备份校验失败，当前应用未修改。")
            verify_signature(backup)

            apply_patch(staged / ASAR, profile, version)
            shutil.copyfile(asset, staged / ASSET)
            command("codesign", "--force", "--deep", "--sign", "-", str(staged))
            verify_signature(staged)
            (new_record / "manifest.json").write_text(
                json.dumps({"appVersion": version, "original": expected, "patched": fingerprint(staged)}) + "\n",
                encoding="utf-8",
            )
        else:
            verify_signature(staged)

        quit_app(app, report)
        if fingerprint(app) != current:
            raise PatchError("Freebuff 文件已变化，已停止操作。请重新运行。")
        replace_installation(app, app_work, record, state_work)
    except RollbackError:
        preserve = True
        raise
    finally:
        if not preserve:
            shutil.rmtree(app_work, ignore_errors=True)
            if state_work is not None:
                shutil.rmtree(state_work, ignore_errors=True)

    if action == "install":
        report("汉化完成。请重新打开 Freebuff。")
    else:
        report("已恢复原版 Freebuff，可重新打开。")


def main(argv=None):
    parser = argparse.ArgumentParser(description="Freebuff 汉化助手 · macOS")
    parser.add_argument("action", choices=("install", "restore", "status"), nargs="?", default="install")
    parser.add_argument("--console-progress", action="store_true")
    args = parser.parse_args(argv)
    if args.console_progress:
        label = {"install": "正在安装汉化", "restore": "正在还原英文", "status": "正在查看状态"}[args.action]
        with console_progress(label) as report:
            run(args.action, report)
    else:
        run(args.action, print)


def run(action, report):
    if sys.platform != "darwin":
        raise PatchError("此安装脚本仅供 macOS 使用。")
    app = Path(os.environ.get("FREEBUFF_APP", "/Applications/Freebuff.app")).expanduser().resolve()
    state = Path(os.environ.get(
        "FREEBUFF_STATE", "~/Library/Application Support/FreebuffZhPatch"
    )).expanduser().resolve()
    bundled_library = Path(__file__).resolve().parent / "library"
    library = Path(os.environ.get("FREEBUFF_LIBRARY", bundled_library)).expanduser().resolve()
    if not (app / ASAR).is_file() or not (app / PLIST).is_file():
        raise PatchError(f"找不到 Freebuff：{app}。可以用 FREEBUFF_APP 指定安装位置。")
    app_key = hashlib.sha256(os.fsencode(app)).hexdigest()
    record = state / app_key
    if action == "status":
        version = read_version(app)
        current = fingerprint(app)
        info = read_record(record, version)
        report(f"Freebuff：{app}\n版本：{version}")
        report("状态：已安装汉化" if current == info.get("patched") else
               "状态：未找到与当前应用匹配的汉化记录")
        if not (library / "profiles" / f"{version}-mac.json").is_file():
            report("当前版本尚无 macOS 适配文件。")
        return

    state.mkdir(parents=True, exist_ok=True)
    lock = state / f"{app_key}.lock"
    try:
        lock.mkdir()
    except FileExistsError as error:
        raise PatchError("已有安装或恢复操作正在进行。") from error
    try:
        version = read_version(app)
        current = fingerprint(app)
        info = read_record(record, version)
        change_installation(action, app, state, record, library, version, current, info, report)
    finally:
        lock.rmdir()


if __name__ == "__main__":
    try:
        main()
    except (PatchError, OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        print(f"错误：{getattr(error, 'stderr', None) or error}", file=sys.stderr)
        sys.exit(1)
