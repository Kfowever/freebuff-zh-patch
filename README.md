# Freebuff 汉化助手 · Windows / macOS 简体中文

[![最新版本](translation/docs/release-badge.svg)](https://github.com/Kfowever/freebuff-zh-patch/releases/latest)
[![MITNC-1.0 许可证（含附加条款）](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)
[![支持 Windows x64](https://img.shields.io/badge/Windows-x64-0078D4)](#windows-安装要求)
[![macOS 0.0.212](https://img.shields.io/badge/macOS-0.0.212-8250DF)](#macos-安装)

为 Freebuff Windows 和 macOS 桌面版提供非官方简体中文界面。

**[下载 Windows 汉化包](https://github.com/Kfowever/freebuff-zh-patch/releases/download/v0.11.17/Freebuff-Setup-0.11.17.zip)** · **[下载 macOS 汉化包](https://github.com/Kfowever/freebuff-zh-patch/releases/download/v0.11.17/Freebuff-macOS-0.0.212.zip)**

## Windows 安装要求

Windows x64，支持从 **0.0.196.0** 到 **0.0.212.0** 的大部分版本。

1. 安装 [Freebuff 官方桌面版](https://freebuff.com/)，保存工作并退出 Freebuff。
2. 下载 Windows 汉化包，选择“全部解压”。
3. 双击 **安装.cmd**，完成后重新打开 Freebuff。

Freebuff 更新后，退出应用并双击 **检查更新.cmd**。如需查看状态或恢复英文，双击 **查看状态.cmd** 或 **恢复英文.cmd**。

安装器 **0.11.13** 与翻译库 **0.10.15** 独立更新。汉化助手按需运行，不会开机自启或后台驻留。

## macOS 安装

支持从 **0.0.208.0** 到 **0.0.212.0** 的大部分版本。Apple 芯片和 Intel 共用一个包，需要 Python 3。

退出 Freebuff，解压 macOS 汉化包，双击 **安装.command**。完成后重新打开 Freebuff。[安装与恢复说明](translation/docs/macos.md)

## 备份与隐私

安装前备份并校验，失败时尝试回滚。Windows 备份保存在 `%LOCALAPPDATA%\FreebuffZhPatch`；macOS 备份保存在 `~/Library/Application Support/FreebuffZhPatch/`。

Windows 更新助手会向本项目 GitHub 获取清单与补丁。共用的界面译文脚本不联网，不上传账号、项目或聊天数据。品牌、模型、代码、路径及用户内容保留原文。

[高级用法与发布维护](translation/docs/installation.md) · [贡献译文](.github/CONTRIBUTING.md) · [开发验证](translation/tests/README.md) · [MITNC-1.0 许可证（含附加条款）](LICENSE)

Unofficial Freebuff Chinese localization / Simplified Chinese language pack for Windows and macOS. Freebuff 及其商标、软件版权归各自权利人所有。

遇到问题请[提交 Issue](https://github.com/Kfowever/freebuff-zh-patch/issues/new/choose)。
