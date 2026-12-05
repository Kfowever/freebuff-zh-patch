# macOS 适配说明

仓库主体面向 Windows，但 Freebuff 的桌面版在 macOS 上使用**同一套界面代码**。本目录下的 macOS 支持复用同一份 `library/freebuff-zh-cn.js`，只额外提供平台差异部分。

## 和 Windows 版的两处差异

### 1. 换行符

Freebuff 的 Windows 构建把 `electron/main.cjs` 和启动页打包成 **CRLF**，macOS 构建用的是 **LF**。

汉化靠「等长字节替换」工作——译文的 UTF-8 字节数必须和原文完全相同，否则会破坏 asar 的文件偏移表。CRLF 变 LF 后每行少 1 字节，因此同一段文本在 macOS 上短很多，Windows 的 profile 直接拿来用会**长度不匹配**。

所以 macOS 需要单独的 profile：`library/profiles/<版本>-mac.json`。它与 Windows 版内容相同，只是换行归一为 LF，并重新平衡长度。

实测（Freebuff 0.0.208）：

| 字段 | Windows（CRLF） | macOS（LF） |
| --- | --- | --- |
| `startupOriginalText` | 196 字节 | 192 字节 |
| `hostedOriginalText` | 7987 字节 | 7839 字节 |

### 2. 代码签名

macOS 的 `.app` 带 Developer ID 签名和苹果公证。改动 `app.asar` 之后签名立即失效，系统会拒绝启动。

安装脚本因此在替换完成后执行：

```bash
codesign --force --deep --sign - /Applications/Freebuff.app
```

ad-hoc 签名的代价：首次启动需要**右键 →「打开」**确认一次，之后正常。

> Electron 的 `ElectronAsarIntegrity` 在 Freebuff 里是**关闭**的（`EnableEmbeddedAsarIntegrityValidation: Disabled`），所以 `Info.plist` 里的 asar 哈希不需要同步更新。

## 用法

```bash
# 安装（默认）
./FreebuffZhPatchMac.sh install

# 查看状态
./FreebuffZhPatchMac.sh status

# 还原英文
./FreebuffZhPatchMac.sh restore
```

自定义位置：

```bash
FREEBUFF_APP="/Applications/Freebuff.app" \
FREEBUFF_STATE="$HOME/Library/Application Support/FreebuffZhPatch" \
./FreebuffZhPatchMac.sh install
```

备份和安装清单保存在 `~/Library/Application Support/FreebuffZhPatch/`，`restore` 会用其中的 `app.asar.orig` 还原并校验。

## 安全隐患与限制

- **每次 Freebuff 自动更新后都要重新安装。** 更新会覆盖 `app.asar`，汉化随之消失。
- **不要用系统「自动更新」后直接打开**，先跑 `status` 确认 profile 是否覆盖了新版本。
- 脚本会在替换前校验：每处文本必须**恰好命中 1 次**，译文与原文必须**长度相等**。任一条件不满足就中止，不修改任何文件。
- 只支持 `mode: hosted` 的版本（0.0.196 起的全部版本都是 hosted）。

## 已验证的版本

| Freebuff | macOS | 说明 |
| --- | --- | --- |
| 0.0.208 | Apple Silicon (arm64) | install / status / restore 三项均实测通过，`restore` 后 asar 哈希与原版逐字节一致 |

其他版本尚未生成 macOS profile。需要时按下面的做法补：把对应 Windows profile 的两个 `*OriginalText` 字段的 CRLF 换成 LF，重新计算译文长度使两者相等，存为 `<版本>-mac.json`。

## 新增一个 macOS profile

1. 复制 `library/profiles/<版本>.json` 为 `<版本>-mac.json`。
2. 把四个文本字段里的 `\r\n` 全部替换成 `\n`。
3. 确认 `startupOriginalText` 与 `startupLocalizedText` 字节数相等。
4. 确认 `hostedOriginalText` 与 `hostedLocalizedText` 字节数相等；不等时调整译文末尾的填充空格。
5. 用 `python3` 验证两处文本在原版 `app.asar` 里各命中 1 次。

第 4 步要注意：`hostedLocalizedText` 的结尾必须保留一个换行，它后面紧跟 `const STDERR_TAIL_CHARS = 3000`。若用空格补足长度，会被拼成 `...env)  const STDERR_TAIL_CHARS`，`node --check` 会报 `Unexpected token 'const'`。
