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

安装脚本会修改副本并重新签名，通过签名校验后才替换正在使用的应用。首次启动时，macOS 可能要求确认打开。

> Electron 的 `ElectronAsarIntegrity` 在 Freebuff 里是**关闭**的（`EnableEmbeddedAsarIntegrityValidation: Disabled`），所以 `Info.plist` 里的 asar 哈希不需要同步更新。

## 用法

需要 Python 3、对 Freebuff 安装位置的写权限，以及容纳完整备份和临时副本的磁盘空间。安装包全部解压后，双击 `安装.command`、`恢复英文.command` 或 `查看状态.command`。也可以进入源码或安装包中的 `translation` 目录，在终端运行以下命令。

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

完整原版应用的备份按安装位置保存在 `~/Library/Application Support/FreebuffZhPatch/`。恢复时会校验当前安装与备份，放回带原签名的应用。脚本操作的是应用文件，聊天和应用设置仍存放在原来的用户目录中。

## 兼容范围

- Freebuff 更新后，请用对应版本的适配文件重新安装。旧版备份无法用于新版应用。
- 脚本在副本上校验原文命中次数与字节长度，再检查签名。替换失败时会尝试回滚；如果回滚也失败，脚本会显示恢复副本的位置。

## 已验证的版本

| Freebuff | macOS | 说明 |
| --- | --- | --- |
| 0.0.208 | Apple Silicon (arm64) | 初版脚本实测通过；当前修订已通过官方安装包的补丁检查和安装恢复模拟测试 |
| 0.0.208 | Intel (x64) | 官方安装包的应用归档与 Apple Silicon 版相同，补丁检查通过，有待真机验证 |
| 0.0.210 | Apple Silicon (arm64)、Intel (x64) | 两种官方包的应用归档相同，已验证补丁匹配及模拟安装、重装、恢复 |
| 0.0.211 | Apple Silicon (arm64)、Intel (x64) | 两种官方包的应用归档相同，已验证补丁匹配及模拟安装、重装、恢复 |

## 新增一个 macOS profile

1. 复制 `library/profiles/<版本>.json` 为 `<版本>-mac.json`。
2. 把四个文本字段里的 `\r\n` 全部替换成 `\n`。
3. 确认 `startupOriginalText` 与 `startupLocalizedText` 字节数相等。
4. 确认 `hostedOriginalText` 与 `hostedLocalizedText` 字节数相等；不等时调整译文末尾的填充空格。
5. 用 `python3` 验证两处文本在原版 `app.asar` 里各命中 1 次。

第 4 步要注意：`hostedLocalizedText` 的结尾必须保留一个换行，它后面紧跟 `const STDERR_TAIL_CHARS = 3000`。若用空格补足长度，会被拼成 `...env)  const STDERR_TAIL_CHARS`，`node --check` 会报 `Unexpected token 'const'`。
