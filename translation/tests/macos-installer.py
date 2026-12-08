"""Exercise the macOS installer against a disposable app with simulated macOS tools."""

from contextlib import ExitStack, redirect_stdout
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import tempfile
from threading import Event
import unittest
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("mac_installer", ROOT / "FreebuffZhPatchMac.py")
installer = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(installer)

VERSION = "0.0.208"
CURRENT = b"original:startup:hosted"
PATCHED = b"original:zhstart:zhhost"


class MacInstallerTest(unittest.TestCase):
    def setUp(self):
        contexts = ExitStack()
        self.addCleanup(contexts.close)
        directory = contexts.enter_context(tempfile.TemporaryDirectory())
        self.root = Path(directory).resolve()
        self.app = self.root / "应用 (本机)" / "Freebuff.app"
        self.state = self.root / "state"
        self.library = self.root / "library"
        (self.library / "profiles").mkdir(parents=True)
        self.translation = self.library / installer.ASSET_NAME
        self.translation.write_bytes(b"Chinese translation")
        self.profile = self.library / "profiles" / f"{VERSION}.0-mac.json"
        self.profile.write_text(json.dumps({
            "appVersion": f"{VERSION}.0",
            "mode": "hosted",
            "startupOriginalText": "startup",
            "startupLocalizedText": "zhstart",
            "hostedOriginalText": "hosted",
            "hostedLocalizedText": "zhhost",
        }))
        self.make_stock(self.app)
        self.record = self.state / hashlib.sha256(os.fsencode(self.app)).hexdigest()
        contexts.enter_context(patch.dict(os.environ, {
            "FREEBUFF_APP": str(self.app),
            "FREEBUFF_STATE": str(self.state),
            "FREEBUFF_LIBRARY": str(self.library),
        }))
        contexts.enter_context(patch.object(installer.sys, "platform", "darwin"))
        contexts.enter_context(patch.object(installer, "command", side_effect=self.mac_command))
        self.quit = contexts.enter_context(patch.object(installer, "quit_app"))
        self.fault = None

    def signature_file(self, app):
        return app / "Contents/_CodeSignature/CodeResources"

    def sign(self, app, identity):
        self.signature_file(app).write_text(json.dumps({
            "identity": identity,
            "files": installer.fingerprint(app),
        }))

    def make_stock(self, app, version=VERSION, data=CURRENT):
        (app / installer.ASAR).parent.mkdir(parents=True, exist_ok=True)
        (app / installer.ASSET).parent.mkdir(parents=True, exist_ok=True)
        self.signature_file(app).parent.mkdir(parents=True, exist_ok=True)
        (app / installer.ASAR).write_bytes(data)
        (app / installer.PLIST).write_bytes(plistlib.dumps({"CFBundleShortVersionString": version}))
        (app / installer.ASSET).unlink(missing_ok=True)
        self.sign(app, "Apple Developer ID")

    def mac_command(self, *args):
        app = Path(args[-1])
        if args[0] == "ditto":
            if self.fault == "copy":
                raise subprocess.CalledProcessError(1, args)
            shutil.copytree(args[1], app)
        elif args[:2] == ("codesign", "--force"):
            self.sign(app, "ad-hoc")
            if self.fault == "sign":
                raise subprocess.CalledProcessError(1, args)
        elif args[:2] == ("codesign", "--verify"):
            signature = json.loads(self.signature_file(app).read_text())
            if installer.fingerprint(app) != signature["files"]:
                raise subprocess.CalledProcessError(1, args)
            if self.fault == "verify" and signature["identity"] == "ad-hoc":
                raise subprocess.CalledProcessError(1, args)
        else:
            self.fail(f"Unexpected command: {args}")

    def run_action(self, action):
        stdout = io.StringIO()
        with redirect_stdout(stdout):
            installer.main([action])
        return stdout.getvalue()

    def assert_stock(self):
        self.assertEqual((self.app / installer.ASAR).read_bytes(), CURRENT)
        self.assertFalse((self.app / installer.ASSET).exists())
        self.assertEqual(json.loads(self.signature_file(self.app).read_text())["identity"], "Apple Developer ID")
        installer.verify_signature(self.app)

    def assert_installed(self):
        self.assertEqual((self.app / installer.ASAR).read_bytes(), PATCHED)
        self.assertTrue(self.record.is_dir())
        self.assertIn("状态：已安装汉化", self.run_action("status"))
        installer.verify_signature(self.app)

    def test_install_restore_reinstall(self):
        stock_signature = self.signature_file(self.app).read_bytes()
        for _ in range(2):
            self.run_action("install")
            self.assert_installed()
            self.assertIn("已安装此版", self.run_action("install"))
            self.run_action("restore")
            self.assert_stock()
            self.assertEqual(self.signature_file(self.app).read_bytes(), stock_signature)
            self.assertFalse(self.record.exists())

    def test_updated_app_never_restores_old_backup(self):
        self.run_action("install")
        updated_data = b"upstream updated resources"
        self.make_stock(self.app, "0.0.209", updated_data)
        with self.assertRaisesRegex(installer.PatchError, "不匹配"):
            self.run_action("restore")
        self.assertEqual((self.app / installer.ASAR).read_bytes(), updated_data)
        self.assertEqual(installer.read_version(self.app), "0.0.209.0")
        self.assertTrue(self.record.exists())
        self.assertIn("未找到与当前应用匹配的汉化记录", self.run_action("status"))

    def test_signing_and_copy_failures_leave_original_app_and_no_record(self):
        for fault in ("copy", "sign", "verify"):
            with self.subTest(fault=fault):
                self.fault = fault
                with self.assertRaises(subprocess.CalledProcessError):
                    self.run_action("install")
                self.assert_stock()
                self.assertFalse(self.record.exists())
                self.assertIn("未找到与当前应用匹配的汉化记录", self.run_action("status"))

    def test_marker_failure_does_not_claim_installation(self):
        self.make_stock(self.app, data=b"startup:hosted:hosted")
        current = installer.fingerprint(self.app)
        with self.assertRaisesRegex(installer.PatchError, "命中"):
            self.run_action("install")
        self.assertEqual(installer.fingerprint(self.app), current)
        self.assertFalse(self.record.exists())

    def test_tampered_backup_cannot_be_restored(self):
        self.run_action("install")
        (self.record / "original.app" / installer.ASAR).write_bytes(b"damaged")
        with self.assertRaisesRegex(installer.PatchError, "备份校验失败"):
            self.run_action("restore")
        self.assert_installed()

    def test_interrupted_bundle_replacement_preserves_app_and_record(self):
        rename = Path.rename

        def fail_second_app_move(source, target):
            if source.name == self.app.name and target == self.app:
                raise OSError("simulated move failure")
            return rename(source, target)

        with patch.object(Path, "rename", fail_second_app_move):
            with self.assertRaisesRegex(OSError, "simulated move failure"):
                self.run_action("install")
        self.assert_stock()
        self.assertFalse(self.record.exists())

        self.run_action("install")
        with patch.object(Path, "rename", fail_second_app_move):
            with self.assertRaisesRegex(OSError, "simulated move failure"):
                self.run_action("restore")
        self.assert_installed()

    def test_update_while_preparing_install_leaves_updated_app(self):
        self.quit.side_effect = lambda app, report: self.make_stock(app, "0.0.209", b"new version")
        with self.assertRaisesRegex(installer.PatchError, "文件已变化"):
            self.run_action("install")
        self.assertEqual((self.app / installer.ASAR).read_bytes(), b"new version")
        self.assertFalse(self.record.exists())

    def test_bundle_replacement_and_rollback_failure_preserve_recovery_copies(self):
        rename = Path.rename

        def cannot_replace(source, target):
            if target == self.app:
                raise OSError("simulated app path unavailable")
            return rename(source, target)

        with patch.object(Path, "rename", cannot_replace):
            with self.assertRaisesRegex(installer.RollbackError, "自动回滚失败"):
                self.run_action("install")

        saved_apps = list(self.app.parent.glob(".freebuff-zh-*/previous.app"))
        self.assertEqual(len(saved_apps), 1)
        self.assertEqual((saved_apps[0] / installer.ASAR).read_bytes(), CURRENT)
        installer.verify_signature(saved_apps[0])
        installer.verify_signature(self.record / "original.app")

    def test_quit_failure_leaves_current_app_and_record(self):
        self.run_action("install")
        self.quit.side_effect = installer.PatchError("Freebuff 仍在运行")
        with self.assertRaisesRegex(installer.PatchError, "仍在运行"):
            self.run_action("restore")
        self.assert_installed()

    def test_install_after_same_version_official_reinstall_refreshes_backup(self):
        self.run_action("install")
        self.make_stock(self.app)
        self.run_action("install")
        self.assert_installed()
        self.run_action("restore")
        self.assert_stock()

    def test_other_app_location_cannot_use_backup_from_first(self):
        self.run_action("install")
        other_app = self.root / "other" / self.app.name
        shutil.copytree(self.app, other_app)
        with patch.dict(os.environ, {"FREEBUFF_APP": str(other_app)}):
            with self.assertRaisesRegex(installer.PatchError, "不匹配"):
                self.run_action("restore")
        self.assert_installed()

    def test_translation_can_be_refreshed_with_original_backup(self):
        self.run_action("install")
        self.translation.write_bytes(b"Updated translation")
        self.run_action("install")
        self.assert_installed()
        self.assertEqual((self.app / installer.ASSET).read_bytes(), b"Updated translation")
        self.run_action("restore")
        self.assert_stock()

    def test_console_progress_rotates_and_clears_its_line(self):
        full_rotation = Event()

        class Terminal(io.StringIO):
            def isatty(self):
                return True

            def write(self, text):
                if text == "\r正在测试 /":
                    full_rotation.set()
                return super().write(text)

        terminal = Terminal()
        with patch.dict(os.environ, {"TERM": "xterm"}), redirect_stdout(terminal):
            with installer.console_progress("正在测试") as report:
                self.assertTrue(full_rotation.wait(3))
                report("操作完成")
        output = terminal.getvalue()
        self.assertIn("\r正在测试 -\r正在测试 \\\r正在测试 |\r正在测试 /", output)
        self.assertIn("\r\033[K操作完成\n", output)
        self.assertTrue(output.endswith("\r\033[K"))

    def test_mac_profiles_preserve_byte_lengths(self):
        for profile in sorted((ROOT / "library/profiles").glob("*-mac.json")):
            with self.subTest(profile=profile.name):
                info = json.loads(profile.read_text(encoding="utf-8"))
                asar = self.root / "app.asar"
                asar.write_bytes("\n".join(info[f"{prefix}OriginalText"] for prefix in ("startup", "hosted")).encode())
                installer.apply_patch(asar, profile, profile.stem.rsplit("-", 1)[0])
                self.assertEqual(
                    asar.read_bytes(),
                    "\n".join(info[f"{prefix}LocalizedText"] for prefix in ("startup", "hosted")).encode(),
                )


if __name__ == "__main__":
    unittest.main(verbosity=2)
