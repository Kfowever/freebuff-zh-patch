# Freebuff 汉化助手 · Windows / macOS 简体中文

[![最新版本](https://img.shields.io/github/v/release/Kfowever/freebuff-zh-patch)](https://github.com/Kfowever/freebuff-zh-patch/releases/latest)
[![MIT 许可证](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![支持 Windows x64](https://img.shields.io/badge/Windows-x64-0078D4)](#windows-安装要求)
[![macOS 0.0.208 试用](https://img.shields.io/badge/macOS-0.0.208%20preview-8250DF)](#macos-试用)

为 Freebuff Windows 和 macOS 桌面版提供非官方简体中文界面，两者共用一套翻译库。Windows 支持一键安装和检查翻译更新，macOS 目前提供试用。

**[下载 Windows 汉化包](https://github.com/Kfowever/freebuff-zh-patch/releases/latest)** · [macOS 试用](#macos-试用) · [反馈问题](https://github.com/Kfowever/freebuff-zh-patch/issues/new/choose)

## Windows 安装要求

- Windows x64
- Freebuff 桌面版 **0.0.196.0、0.0.198.0、0.0.200.0、0.0.201.0、0.0.202.0、0.0.203.0、0.0.204.0、0.0.205.0、0.0.206.0、0.0.208.0 或 0.0.209.0**

## 三步安装

1. 先安装 [Freebuff 官方桌面版](https://freebuff.com/)，保存工作。
2. 下载 **汉化安装包**并“全部解压”。
3. 双击 **安装.cmd**。完成后重新打开 Freebuff。

无需英文命令或管理员权限。汉化助手按需运行，不会开机自启或后台驻留。保留解压目录可随时使用更新和恢复入口。

## Windows 更新

Freebuff 更新后，先退出 Freebuff，再双击 **检查更新.cmd**。助手会查询 GitHub 兼容清单，下载、校验并应用匹配的翻译库。没有适配版本时，可通过提示打开发布页或反馈 Issue。

官方下载连接超时或持续低速时，自动依次尝试两个国内可访问的加速镜像；清单验证发布签名，安装包验证 SHA-256，全部线路失败后才提示下载失败。

- **检查更新.cmd**：检查并应用匹配的翻译库。
- **查看状态.cmd**：查看状态、打开发布页或 Issue 页面。
- **恢复英文.cmd**：还原英文界面。

## Windows 安装器和翻译库独立

| 项目 | 当前版本 |
| --- | --- |
| 安装器 / 更新助手 | **0.11.9** |
| 翻译库 | **0.10.12** |
| 当前明确支持的应用 | **Freebuff 0.0.196.0 / 0.0.198.0 / 0.0.200.0 / 0.0.201.0 / 0.0.202.0 / 0.0.203.0 / 0.0.204.0 / 0.0.205.0 / 0.0.206.0 / 0.0.208.0 / 0.0.209.0，Windows x64** |

发行页的汉化安装包含所需文件。检查更新时，助手会按需下载和校验新版安装器或翻译库。

## macOS 试用

- 适配 Freebuff **0.0.208**，需要 Python 3。Apple 芯片与 Intel 版共用同一套脚本。
- 两种官方安装包都通过了补丁文件检查，当前修订的安装和启动有待 Mac 实测。
- [下载源码 ZIP](https://github.com/Kfowever/freebuff-zh-patch/archive/refs/heads/main.zip) · [安装与恢复说明](docs/macos.md)

## 备份与隐私

安装前备份并校验，失败时尝试回滚。Windows 备份保存在 `%LOCALAPPDATA%\FreebuffZhPatch`；macOS 备份保存在 `~/Library/Application Support/FreebuffZhPatch/`。

Windows 更新助手会向本项目 GitHub 获取清单与补丁。共用的界面译文脚本不联网，不上传账号、项目或聊天数据。品牌、模型、代码、路径及用户内容保留原文。

[高级用法与发布维护](docs/installation.md) · [贡献译文](CONTRIBUTING.md) · [开发验证](tests/README.md) · [MIT 许可证](LICENSE)

Unofficial Freebuff Chinese localization / Simplified Chinese language pack for Windows and macOS. Freebuff 及其商标、软件版权归各自权利人所有。
