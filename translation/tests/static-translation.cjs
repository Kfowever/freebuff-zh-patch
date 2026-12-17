const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

global.Node = {
  ELEMENT_NODE: 1,
  TEXT_NODE: 3,
  DOCUMENT_NODE: 9,
  DOCUMENT_FRAGMENT_NODE: 11,
}
global.NodeFilter = { SHOW_ELEMENT: 1, SHOW_TEXT: 4 }
global.document = {
  readyState: 'loading',
  addEventListener() {},
}

const patchPath = process.argv[2] ?? require('node:path').join(__dirname, '..', 'library/freebuff-zh-cn.js')
vm.runInThisContext(fs.readFileSync(patchPath, 'utf8'), { filename: patchPath })
const translate = global.__FREEBUFF_ZH_PATCH__.translate

const cases = [
  ['You reached Gold Fire!', '你已达到“金焰”等级！'],
  ['You earned Streak Fire. Reach a 14-day streak to unlock Gold Streak.', '已解锁“橙焰”主题。连续使用 14 天即可解锁“金焰”主题。'],
  ['About 1,234 people use Rainbow Streak', '约有 1,234 人使用“彩虹焰”'],
  ['Plasma Streak unlocks with a 50-day streak.', '连续使用 50 天即可解锁“等离子焰”主题。'],
  ['Storage by kind', '各类数据的存储占用'],
  ['453 bytes', '453 字节'],
  ['Remove 12 worktrees?', '要移除 12 个工作树吗？'],
  ['5 worktrees were kept. Couldn’t remove this worktree.', '已保留 5 个工作树。无法移除此工作树。'],
  ['Snoozed until 8:30', '将在 8:30 提醒'],
  ['Settle New chat', '将“新建聊天”标为已完成'],
  ['Change settle thread shortcut', '更改快捷键：将聊天标为已完成'],
  ['Answer all 3 questions to get 500 XP', '答完全部 3 个问题即可获得 500 经验值'],
  ['Close tab (Ctrl+W)', '关闭标签页（Ctrl+W）'],
  ['Paid through May 2, no renewal.', '已付费至 May 2，不会续订。'],
  ['Waiting for 3 sessions to end, the last at 9:00.', '正在等待 3 个会话结束，最后一个将在 9:00 结束。'],
  ['Freebuff will commit 35 files as this repository’s first commit “Handoff”.', 'Freebuff 将提交 35 个文件，作为此仓库的首次提交“Handoff”。'],
  ['Pushed this chat’s files to feature-1 on owner/repo. Open a pull request there to merge them.', '此聊天的文件已推送到 owner/repo 的 feature-1 分支。请在那里创建拉取请求以合并。'],
  ['Freebuff: One free AI for everything', 'Freebuff：满足各种需求的免费 AI'],
  ['New chat in a new project', '在新项目中新建聊天'],
  ['Top-up amount: US$25 for 500 hours', '充值金额：US$25 可购买 500 小时额度'],
  ['Top-up amount: $8.50 for 1 hour', '充值金额：$8.50 可购买 1 小时额度'],
  ['Sticker pack, $5 gift card, 25,000 XP', '贴纸包、$5 礼品卡，25,000 经验值'],
  ['Chats that finish', '聊天完成时'],
  ['Questions from Freebuff', 'Freebuff 提问时'],
  ['Silence my phone while I’m at my computer', '使用电脑时静音手机通知'],
  ['Desktop notifications', '桌面通知'],
  ['Connect and join the Freebuff Discord to earn 500 XP as a new member.', '关联账户并加入 Freebuff Discord，新成员可获得 500 经验值。'],
  ['and join the Freebuff Discord to earn 750 XP as a new member.', '并加入 Freebuff Discord，新成员可获得 750 经验值。'],
  ['Refer 3 friends or earn 997 XP to unlock themes', '邀请 3 位好友或赚取 997 经验值即可解锁主题'],
  ['Refer 1 more friend or earn 1,250 XP to unlock themes', '再邀请 1 位好友或赚取 1,250 经验值即可解锁主题'],
  ['Peak day, Aug 16, 2026', '用量最高日，2026年8月16日'],
  ['Peak day, Dec 2, 2025', '用量最高日，2025年12月2日'],
  ['Buy US$25', '购买 US$25 的额度'],
  ['Charges your card US$25 for 550 hours automatically when your hours run low (under 100 hours), with 10% extra. Separate from your plan.', '当额度低于 100 小时时，会自动从支付卡扣款 US$25，购买 550 小时额度，其中包含 10% 的赠送额度。此充值独立于套餐。'],
  ['Charges your card €19.50 for 335 hours automatically when your hours run low (under 65 hours), with 15% extra. Separate from your plan.', '当额度低于 65 小时时，会自动从支付卡扣款 €19.50，购买 335 小时额度，其中包含 15% 的赠送额度。此充值独立于套餐。'],
  ['Saving a card charges nothing and leaves auto top-up off.', '保存支付卡不会扣款，也不会开启自动充值。'],
  ['Quit while work is running?', '任务运行期间退出？'],
  ['Keep working', '继续工作'],
  ['Undo the last message and its file changes', '撤销上一条消息及其文件更改'],
  ['Who can open it: Anyone with the link can edit', '谁可以打开：任何持有链接的人都可编辑'],
  ['Couldn’t share with teammate+work@example.com. Try again.', '无法与 teammate+work@example.com 分享，请重试。'],
  ['You’ve used today’s 3 Cloud hours. Run this chat on your computer instead, or push its work to GitHub.', '今天的 3 小时云端额度已用完。请改在本机运行此聊天，或将更改推送到 GitHub。'],
  ['You’ve used today’s 3 Cloud hours.', '你今天的 3 小时云端额度已用完。'],
  ['Pushed this chat’s files to feature/localization on Kfowever/freebuff-zh-patch. Open a pull request there to merge them.', '此聊天的文件已推送到 Kfowever/freebuff-zh-patch 的 feature/localization 分支。请在那里创建拉取请求以合并。'],
  ['Drag in a chat from this project', '将此项目中的聊天拖到这里'],
  ['Previous match', '上一处匹配'],
  ['Nothing archived in the loaded history.', '已加载的历史中没有归档内容。'],
  ['Choose a folder on this computer for the project’s files.', '选择此电脑上用于保存项目文件的文件夹。'],
  ['Editing a sent message. Sending replaces it and everything after it.', '正在编辑已发送的消息。发送后将替换这条消息及其后的内容。'],
  ["We couldn't confirm your region from this device. If you live in a full-access country, verify a mobile number from there below to restore full access.", '我们无法通过此设备确认你所在的地区。如果你居住在支持完整访问的国家或地区，请在下方验证当地手机号码以恢复完整访问权限。'],
  ['Live in a full-access country?', '你居住在支持完整访问的国家或地区吗？'],
  ['Verify a mobile number from there to restore full access. It can take a few minutes to apply everywhere.', '请验证当地手机号码以恢复完整访问权限。此更改可能需要几分钟才会全面生效。'],
  ['Refer 3 friends to unlock themes', '邀请 3 位好友即可解锁主题'],
  ['Refer 1 more friend to unlock themes', '再邀请 1 位好友即可解锁主题'],
  ['Send a message 7 days in a row to unlock Streak Fire.', '连续 7 天发送消息，即可解锁“橙焰”主题。'],
  ['You earned Streak Fire. Reach a 14-day streak to unlock Gold Streak Fire.', '已解锁“橙焰”主题。连续使用 14 天即可解锁“金焰”主题。'],
  ['Apps & downloads', '应用与下载'],
  ['Artifacts', '作品'],
  ['Show in Discord status', '在 Discord 状态中显示'],
  ['Could not create the project on this computer. Try again.', '无法在此电脑上创建项目，请重试。'],
  ['Mark all read', '全部标为已读'],
  ['Upgrade for 4x more usage', '升级以获得 4 倍用量'],
  ["You have used today's Powerful and Balanced hours, so this chat is on GPT-6.2-Sol, which is free. They come back tomorrow.", '你今天的强大模式和均衡模式时长已用完，此聊天现已切换到免费模型 GPT-6.2-Sol。额度明天恢复。'],
  ['Invite emailed to teammate+work@example.com. They’ll see it once they sign up with that address.', '邀请邮件已发送至 teammate+work@example.com。对方使用此邮箱注册后即可看到邀请。'],
  ['Images can be up to 12 MB.', '单张图片不得超过 12 MB。'],
  ['Share chat', '分享聊天'],
  ['Shared Cloud chats can’t be forked yet.', '共享的云端聊天暂时无法创建分支。'],
  ['Already shared with teammate+work@example.com', '已和 teammate+work@example.com 分享过'],
  ['Remove teammate+work@example.com', '移除 teammate+work@example.com 的访问权限'],
  ['Copy support email address, support@example.com', '复制客服邮箱地址：support@example.com'],
  ['Use a six-digit hex color, such as #759e58.', '请使用六位十六进制颜色值，例如 #759e58。'],
  ['Send and restart the answer', '发送并重新生成回答'],
  ['Failed to create worktree, disk is full.', '磁盘空间不足，无法创建工作树。'],
  ['Start a streak', '开始连续使用'],
  ['Thought', '思考'],
  ['Send a message today to start one.', '今天发送一条消息，开始记录连续使用天数。'],
  ['Keep it going', '继续保持'],
  ['7 more days to a 7-day streak.', '再坚持 7 天，即可达成连续使用 7 天。'],
  ['1 more day to a 14-day streak.', '再坚持 1 天，即可达成连续使用 14 天。'],
  ['Unlock the Streak Fire theme', '解锁“橙焰”主题'],
  ['Gold Streak Fire theme unlocked', '已解锁“金焰”主题'],
  ['Use Rainbow Streak Fire', '使用“彩虹焰”主题'],
  ['2 of 7 days, days 8 to 14', '已完成 2/7 天，第 8 至 14 天'],
  ['Ask Freebuff... Use / for commands, @ for files', '向 Freebuff 提问…输入 / 查看命令，输入 @ 搜索文件'],
  ["5:00 left of today's 5:00. Daily hours refill each day and don't carry over. Balances now read in hours instead of Freebucks: 1 hour = 5 Freebucks, an hour on DeepSeek V4.1 Flash Slow. Nothing was taken from your balance, and a 3x model uses 3 hours per session hour.", '今日额度剩余 5:00 / 5:00（时:分）。每日额度按天重置，未用部分不结转。余额现已改用小时显示。1 小时额度等于 5 Freebucks，可使用 DeepSeek V4.1 Flash Slow 一小时。你的余额没有减少。使用 3 倍费率的模型时，会话每运行 1 小时会消耗 3 小时额度。'],
  ["4:59 left of today's 5:00. A running session's hours count down as its hour runs. The accounts on this device share one daily allowance. Daily hours refill each day and don't carry over. Includes today's +2 hours streak bonus: the streak adds to the daily pool, never the wallet. Last known balance; refreshing.", '今日额度剩余 4:59 / 5:00（时:分）。进行中的会话会随时间消耗额度。此设备上的账户共用每日限额。每日额度按天重置，未用部分不结转。其中包含今日连续使用奖励的额外 2 小时额度；该奖励加入每日额度，不会存入钱包。当前为上次确认的余额，正在刷新。'],
  ['A promotional price that goes up when the promotion ends. Open with a US connection or a paid plan. One session a day on every plan.', '促销结束后价格会上涨。通过美国网络或订阅付费方案即可使用。所有方案每天可开启一次会话。'],
  ['Runs on DeepSeek’s own API.', '使用 DeepSeek 自有 API。'],
  ['OpenAI · 2 sessions a day', 'OpenAI · 每天 2 个会话'],
  ['Claude Fable 5.2', 'Claude Fable 5.2'],
  ['Gold Streak Fire', '金焰'],
  ['Environment variables (optional)\nAPI_KEY=…', '环境变量（可选）\nAPI_KEY=…'],
  ['Background task', '后台任务'],
  ['Background command', '后台命令'],
  ['This Codex can’t roll back to that message. Update Codex, then send again.', '此 Codex 版本无法回滚到该消息。请更新 Codex 后重新发送。'],
  ['Chats can’t use the MCP servers on this computer yet: this computer’s MCP list is too large for Freebuff to accept. Freebuff keeps trying.', '聊天暂时无法使用此电脑上的 MCP 服务器：此电脑的 MCP 列表过大，Freebuff 无法接收。Freebuff 会继续尝试。'],
  ['Chats can’t use the MCP servers on this computer yet: Freebuff asked this computer to connect again (HTTP 410). Freebuff keeps trying.', '聊天暂时无法使用此电脑上的 MCP 服务器：Freebuff 要求此电脑重新连接（HTTP 410）。Freebuff 会继续尝试。'],
  ['Chats can’t use the MCP servers on this computer yet: Freebuff refused this computer’s connection (HTTP 503). Freebuff keeps trying.', '聊天暂时无法使用此电脑上的 MCP 服务器：Freebuff 拒绝了此电脑的连接（HTTP 503）。Freebuff 会继续尝试。'],
  ['Chats can’t use the MCP servers on this computer yet: Freebuff didn’t answer in time. Freebuff keeps trying.', '聊天暂时无法使用此电脑上的 MCP 服务器：Freebuff 响应超时。Freebuff 会继续尝试。'],
  ['Get 7x usage for $5 →', '花费 $5 获得 7 倍用量 →'],
  ['Unlimited messages and tool calls. DeepSeek V4.1 Flash: 7 hours a day on Starter instead of 1 hour for free. $5 first month, $8/mo after.', '消息和工具调用次数不限。DeepSeek V4.1 Flash：Starter 套餐每天可用 7 小时，免费额度为 1 小时。首月 $5，之后每月 $8。'],
  ['Get 7x usage for $5', '花费 $5 获得 7 倍用量'],
  ['Get 7x usage for $5. DeepSeek V4.1 Flash: 7 hours a day on Starter instead of 1 hour for free. $5 first month, $8/mo after.', '花费 $5 获得 7 倍用量。DeepSeek V4.1 Flash：Starter 套餐每天可用 7 小时，免费额度为 1 小时。首月 $5，之后每月 $8。'],
  ['7 hours a day on Starter instead of 1 hour for free. $5 first month, $8/mo after.', 'Starter 套餐每天可用 7 小时，免费额度为 1 小时。首月 $5，之后每月 $8。'],
  ['Context', '上下文'],
  ['Cached input (included)', '缓存输入（已计入）'],
  ['First-tab discount · up to 1.5 Freebucks off', '首个标签页优惠 · 最多减免 1.5 Freebucks'],
  ['Limited-time first-tab discount: up to 2 Freebucks off one session at a time, shared across Web, Desktop and CLI. Prices shown include the discount; the crossed-out price is the regular one.', '限时首个标签页优惠：每次最多为一个会话减免 2 Freebucks，网页端、桌面端和 CLI 共享。显示价格已包含优惠；划线价格为原价。'],
  ['Off-peak pricing · 3 Freebucks/hour at peak', '低峰价格 · 高峰时段为 3 Freebucks/小时'],
  ['Peak pricing · 0.5 Freebucks/hour off-peak', '高峰价格 · 低峰时段为 0.5 Freebucks/小时'],
  ['Off-peak · normally 3/hr · until 9:00 AM PDT', '低峰时段 · 原价 3/小时 · 截至 9:00 AM PDT'],
  ['Off-peak 0.5/hr · 1:00 AM–9:00 AM PDT', '低峰时段 0.5/小时 · 1:00 AM–9:00 AM PDT'],
  ['Off-peak: 0.5 Freebucks/hour, daily 1:00 AM–9:00 AM PDT. Regular price: 3 Freebucks/hour. The price at session start is locked for the full hour.', '低峰价格：0.5 Freebucks/小时，每日 1:00 AM–9:00 AM PDT。原价：3 Freebucks/小时。会话开始时的价格在整小时内保持不变。'],
  ['Off-peak: 0.5 Freebucks/hour, daily 1:00 AM–9:00 AM PDT. Regular price: 3 Freebucks/hour. The price at session start is locked for the full hour. Your first-tab discount is also included in the displayed price.', '低峰价格：0.5 Freebucks/小时，每日 1:00 AM–9:00 AM PDT。原价：3 Freebucks/小时。会话开始时的价格在整小时内保持不变。显示价格还包含首个标签页优惠。'],
  ['Peak pricing: +2 Freebucks a session while DeepSeek charges double, 9:00 AM–5:00 PM PDT on weekdays. Back to 3 Freebucks at 5:00 PM.', '高峰价格：工作日 9:00 AM–5:00 PM PDT，DeepSeek 收费翻倍期间，每个会话加收 2 Freebucks。5:00 PM 恢复为 3 Freebucks。'],
  ['Next refill: Sep 20, 12:00 AM (your device time).', '下次补充：Sep 20, 12:00 AM（设备时间）。'],
  ['Next refill: 9月20日 00:00 (your device time). Reset timezone: Asia/Shanghai.', '下次补充：9月20日 00:00（设备时间）。重置时区：Asia/Shanghai。'],
  ["daily: 3.5 of today's 5 Freebucks left. Spent before your wallet; unused daily Freebucks do not carry over. Next refill: 9月20日 00:00 (your device time). Reset timezone: Asia/Shanghai. Timezone changes apply after the next refill.", '每日：今日 5 Freebucks 中剩余 3.5。优先于钱包余额使用；未使用的每日 Freebucks 不会结转。下次补充：9月20日 00:00（设备时间）。重置时区：Asia/Shanghai。 时区更改将在下次补充后生效。'],
  ["0 of today's 5 Freebucks left. Spent before your wallet; unused daily Freebucks do not carry over. The daily refill is due. This is the last confirmed balance; an updated balance will appear shortly. Timezone changes apply after the next refill.", '今日 5 Freebucks 中剩余 0。优先于钱包余额使用；未使用的每日 Freebucks 不会结转。已到每日额度补充时间。当前显示的是上次确认的余额，更新后的余额即将显示。 时区更改将在下次补充后生效。'],
  ['Compacted · 128k → 25.5k', '已压缩 · 128k → 25.5k'],
  ['Checking the installed Claude Code CLI…', '正在检查已安装的 Claude Code CLI…'],
  ['Copies `npm install -g example` and opens Terminal', '复制 `npm install -g example`并打开终端'],
  ['Copies `example --version`', '复制 `example --version`'],
  ['Copied `example login` — run it in your terminal', '已复制 `example login` — 请在终端中运行'],
  ['Prepare this project for Supabase authentication.', '为在此项目中使用 Supabase 身份验证做好准备。'],
  ['Supabase may help with storage in this project.', 'Supabase 可为此项目提供存储支持。'],
  ['Send now to go first, or resume the queue.', '立即发送以优先处理，或恢复队列。'],
  ['Type a message — sent before the queue', '输入消息 — 优先于队列发送'],
  ['Key replaced. Select this updated connection in the model picker to continue your task.', '密钥已更换。请在模型选择器中选择更新后的连接，继续任务。'],
  ['Compact context', '压缩上下文'],
  ['Claude Fable 5.1', 'Claude Fable 5.1'],
  ['Freebucks balance temporarily unavailable.', '暂时无法获取 Freebucks 余额。'],
  ['Smart & Fast · May use data for AI training', '智能且快速 · 可能将数据用于 AI 训练'],
  ['Queue · May use data for AI training', '需要排队 · 可能将数据用于 AI 训练'],
  ['Your API providers', '你的 API 服务商'],
  ['YOUR API PROVIDERS', '你的 API 服务商'],
  ['Your keys · Your provider’s billing', '使用你的密钥 · 由你的服务商计费'],
  ['Connect a provider…', '连接服务商…'],
  ['Connect a provider...', '连接服务商…'],
  ['Connect your first provider', '连接你的第一个服务商'],
  ['Manage providers ', '管理服务商 '],
  ['Connect a provider to use your own API key. Available across projects on this computer.', '连接服务商以使用你自己的 API 密钥。此电脑上的各项目均可使用。'],
  ['Your models. Your provider account.', '使用你的模型和服务商账户。'],
  ['Model requests go directly to your provider and use its billing. BYOK tasks are ad-free.', '模型请求直接发送到你的服务商，并由其计费。使用自有 API 密钥的任务不含广告。'],
  ['Bring an OpenRouter key, or connect another OpenAI-compatible service.', '使用 OpenRouter 密钥，或连接其他兼容 OpenAI 接口的服务。'],
  ['You can switch this task to your API provider. After switching, start a new task to use Freebuff models again.', '你可以将此任务切换到自己的 API 服务商。切换后，如需再次使用 Freebuff 模型，请新建任务。'],
  ['About privacy and supported features', '隐私与支持的功能'],
  ['Changes are saved immediately.', '更改会立即保存。'],
  ['Done', '完成'],
  ['Provider API key', '服务商 API 密钥'],
  ['Paste your API key', '粘贴你的 API 密钥'],
  ['New API key for Personal', 'Personal 的新 API 密钥'],
  ['Saved in your OS credential store. Never in project files.', '保存在操作系统凭据存储中，不会写入项目文件。'],
  ['Credential verified. Coding support is still untested.', '凭据已验证。编程能力尚未测试。'],
  ['Context window tokens', '上下文窗口 Token 数'],
  ['Use limits supported by your model. These are budgets, not detected capabilities.', '请填写模型支持的限制值。这些是用量上限，并非自动检测到的模型能力。'],
  ['https://provider.example/v1', 'https://provider.example/v1'],
  ['provider/model-name', 'provider/model-name'],
  ['All connectors (100)', '全部连接器（100）'],
  ['Details for Linear', 'Linear 的详细信息'],
  ['Reasoning effort for GLM 5.3 Flash', 'GLM 5.3 Flash 的推理力度'],
  ['Commit · Effort 3', '提交 · 投入程度 3'],
  ['Claim earned Freebucks when starting this session, then spend 12 Freebucks and end your current session?', '启动此会话时领取已赚取的 Freebucks，然后花费 12 Freebucks并结束当前会话？'],
  ['Claim earned Freebucks when starting this session, then spend 3 Freebucks?', '启动此会话时领取已赚取的 Freebucks，然后花费 3 Freebucks？'],
  ['Part of the interface did not start. Reload once; if this screen returns, reinstall the\n            latest version. Your projects and conversations are safe.', '部分界面未能启动。请重新加载一次；若再次出现此页面，请重新安装最新版本。你的项目和对话不会丢失。'],
  ['Type a message — / for skills, @ for threads or files', '输入消息 — / 选择技能，@ 引用任务或文件'],
  ['Project threads and files', '项目中的任务和文件'],
  ['Thread mentions', '任务引用'],
  ['New space', '新建空间'],
  ['Return to latest', '返回最新消息'],
  ['Older messages', '更早的消息'],
  ['Saved thread snapshot · read-only', '已保存的任务快照 · 只读'],
  ['Refund processing', '退款处理中'],
  ['0.5 Freebucks refunded', '已退还 0.5 Freebucks'],
  ['Retrying 2 session ends', '正在重试结束 2 个会话'],
  ['3 refunds processing', '3 笔退款处理中'],
  ['Session started 9月12日 19:30', '会话开始于 9月12日 19:30'],
  ['Choose tools for GitHub', '为 GitHub 选择工具'],
  ['Connected · Manage GitHub', '已连接 · 管理 GitHub'],
  ['No connector matches “example”.', '没有匹配“example”的连接器。'],
  ['Connect to my-server?', '连接到 my-server？'],
  ['Run my-server?', '运行 my-server？'],
  ['Enable my-server', '启用 my-server'],
  ['Disable my-server', '禁用 my-server'],
  ['Safe only', '仅选择标记为安全的工具'],
  ['Your connectors', '你的连接器'],
  ['Find, create, and update issues, projects, and comments.', '查找、创建和更新问题、项目及评论。'],
  ['Couldn’t refresh your connectors.', '无法刷新你的连接器。'],
  ['Freebuff couldn’t load', 'Freebuff 无法加载'],
  ['GLM 5.3 Flash', 'GLM 5.3 Flash'],
  ['DeepSeek V4.1 Flash', 'DeepSeek V4.1 Flash'],
  ['@Auth redesign', '@Auth redesign'],
  ['~/.agents/mcp.json', '~/.agents/mcp.json'],
  ['Relaunch', '重新启动'],
  ['The dev server process exited.', '开发服务器进程已退出。'],
  ['The dev server died.', '开发服务器已异常退出。'],
  ['0.5 sessions · 31:01 left', '0.5 个会话 · 剩余 31:01'],
  ['1 premium session · 1:00:00 left', '1 个高级会话 · 剩余 1:00:00'],
  ['1/6 sessions', '1/6 个会话'],
  ['2.5/8 premium sessions', '2.5/8 个高级会话'],
  [
    'Used 0.5 sessions so far. Stays active between turns; ends when you close the tab or its 1-hour window expires. 1/6 sessions used today. Shared across all available free models. Each lasts up to 1 hour; closing the tab ends it early, counts only time used (rounded up to 0.1). Resets 周一15:00.',
    '已使用 0.5 个会话。会话会在多轮对话间保持有效；关闭标签页或 1 小时窗口到期时结束。今日已使用 1/6 个会话。所有可用免费模型共享此额度。每个会话最长持续 1 小时；提前关闭标签页会结束会话，仅按实际使用时长计算（以 0.1 小时为单位向上取整）。重置时间：周一15:00。',
  ],
  [
    'Used 1 premium session so far. Stays active between turns; ends when you close the tab or its 1-hour session expires. 2/4 premium sessions used this week. Specific to this model. Each lasts up to 1 hour; closing the tab ends it early, counts only time used (rounded up to 0.1). Resets 周日09:00.',
    '已使用 1 个高级会话。会话会在多轮对话间保持有效；关闭标签页或 1 小时窗口到期时结束。本周已使用 2/4 个高级会话。此额度仅适用于当前模型。每个会话最长持续 1 小时；提前关闭标签页会结束会话，仅按实际使用时长计算（以 0.1 小时为单位向上取整）。重置时间：周日09:00。',
  ],
  [
    '1/6 sessions used today. Shared across all premium models. Each lasts up to 1 hour; closing the tab ends it early, counts only time used (rounded up to 0.1). Resets 周一15:00.',
    '今日已使用 1/6 个会话。所有高级模型共享此额度。每个会话最长持续 1 小时；提前关闭标签页会结束会话，仅按实际使用时长计算（以 0.1 小时为单位向上取整）。重置时间：周一15:00。',
  ],
  [
    "You've used all 6 sessions today. Switch to DeepSeek V4 Flash to keep going. Resets 周一15:00.",
    '你已用尽今日的 6 个会话。切换到 DeepSeek V4 Flash 以继续。重置时间：周一15:00。',
  ],
  [
    "You've used all 3 premium sessions this week. Resets 周日09:00.",
    '你已用尽本周的 3 个高级会话。重置时间：周日09:00。',
  ],
  ['Out of sessions today · resets in 2h 10m', '今日的会话已用尽 · 将在 2h 10m 后重置'],
  ['Out of sessions for this model this week · resets in 3d', '本周的当前模型的会话已用尽 · 将在 3d 后重置'],
  ['…and 12 more — keep typing to narrow it down', '…还有 12 项 — 继续输入以缩小范围'],
  ['Open the stash (2 messages)', '打开暂存（2 条消息）'],
  [
    'Include your project’s AGENTS.md (or CLAUDE.md) instructions in the agent’s context. Applies to every thread from its next message.',
    '将项目中的 AGENTS.md（或 CLAUDE.md）指令加入智能体上下文。从下一条消息开始，适用于该项目的所有任务。',
  ],
  ['Starting Freebuff orchestrator…', 'Freebuff 编排器正在启动…'],
  ['Mission', '目标'],
  ['Edit mission', '编辑目标'],
  ['Mission prompt', '目标提示词'],
  ['Effort', '投入程度'],
  ['Minimal — only a major concrete gain', '最小 — 仅追求重大且具体的改进'],
  ['Lean — buy clear improvements', '精简 — 追求明确改进'],
  ['Balanced — refine while gains are clear', '平衡 — 在收益明确时继续改进'],
  ['Thorough — pursue smaller credible gains', '详尽 — 即使改进幅度较小，只要有把握就继续'],
  ['Exhaustive — stop when gains are marginal', '穷尽 — 直到改进微乎其微时才停止'],
  ['Explore', '探索'],
  ['Commit', '提交'],
  ['Merge PR', '合并 PR'],
  ['Custom', '自定义'],
  ['Take it all the way to a merged pull request', '一直推进到拉取请求合并完成'],
  ['Pause queued work', '暂停排队中的任务'],
  ['Let the current turn finish, then pause queued work', '等待本轮结束后，再暂停排队中的任务'],
  ['Mission stopped: the queue was paused', '目标已停止：the queue was paused'],
  ['Close tab when queue finishes', '队列处理完毕后关闭标签页'],
  ['Wait for this thread to finish', '等待此任务完成'],
  ['Could not open tab', '无法打开标签页'],
  ['Turn failed', '本轮执行失败'],
  ['Merge conflict', '合并冲突'],
  ['Freebuff couldn’t load', 'Freebuff 无法加载'],
  ['Reload Freebuff', '重新加载 Freebuff'],
  ['100% free agent', '100% 免费智能体'],
  ['Images', '图像'],
  ['Balanced', '平衡'],
  ["Some models aren't available in Japan yet", '部分模型暂未在日本提供'],
  [
    "DeepSeek V4 Flash 07/31 is paused here after a steep price increase — pausing it is what keeps these sessions free for everyone. We're working to bring it back.",
    'DeepSeek V4 Flash 07/31 因价格大幅上涨而暂停使用，以便继续为所有人提供免费会话。我们正努力恢复该模型的服务。',
  ],
  ['Refer friends for more free sessions', '邀请好友，获得更多免费会话'],
  ['Each qualified referral adds +1 session per day (up to +3)', '每位符合条件的受邀好友每天增加 1 个会话（最多 +3）'],
  ['Copy invite link', '复制邀请链接'],
  ['✓ Copied!', '✓ 已复制！'],
  ['GLM 5.2 dashboard ↗', 'GLM 5.2 面板 ↗'],
  ['Claim bounties and track referrals', '领取悬赏奖励并查看邀请进度'],
  [
    'Referrals qualify once a GitHub account (4+ months old) is connected',
    '关联注册满 4 个月的 GitHub 账户后，邀请才会计入奖励',
  ],
  ['Connect GitHub to qualify ↗', '关联 GitHub 以满足条件 ↗'],
  ['Max bonus earned (3/3)', '已获得最高奖励（3/3）'],
  ['Refer more friends for +1/day (1/3)', '继续邀请好友，每天增加 1 个会话（1/3）'],
  ['invite friends for +1/day (2 earned)', '邀请好友，每天增加 1 个会话（已获得 2）'],
  ['3 sessions left today', '今日剩余 3 个会话'],
  ["Some models aren't available on this connection", '当前网络连接下无法使用部分模型'],
  ["Some models aren't available in Germany yet", '部分模型暂未在德国提供'],
  ["Some models aren't available in your region yet", '部分模型暂未在你所在的地区提供'],
  ['Using a VPN? More models are available on a direct connection', '检测到正在使用VPN；使用直连网络可获得更多模型'],
  [
    'Using a VPN, Tor, or residential proxy? More models are available on a direct connection',
    '检测到正在使用VPN、Tor、住宅代理；使用直连网络可获得更多模型',
  ],
  [
    "We couldn't confirm your region, so we're showing models available everywhere",
    '无法确认你所在的地区，因此目前只显示全球可用的模型',
  ],
  [
    "We couldn't finish a network check, so we're showing models available everywhere",
    '网络检查未能完成，因此目前只显示全球可用的模型',
  ],
  ['GLM 5.2 promo — bounties pay up to 3 a day', 'GLM 5.2 活动 — 悬赏任务每天最多奖励 3 个会话'],
  ['2 left today · ends Aug 31', '今日剩余 2 个会话 · 结束时间：Aug 31'],
  ['Complete a bounty to unlock · ends Aug 31', '完成一个悬赏任务即可解锁 · 结束时间：Aug 31'],
  ['+2 sessions/day from referrals', '邀请奖励：每天 +2 个会话'],
  ['GLM 5.2 unlocked', 'GLM 5.2 已解锁'],
  [
    '2 sessions left today · resets in 3h · earned from bounties',
    '今日剩余 2 个会话 · 将在 3h 后重置 · 通过悬赏任务获得',
  ],
  ['2 sessions left today · earned from bounties', '今日剩余 2 个会话 · 通过悬赏任务获得'],
  [
    '2 sessions left today · resets in 3h · invite friends for +1/day (1 earned)',
    '今日剩余 2 个会话 · 将在 3h 后重置 · 邀请好友每天增加 1 个会话（已获得 1）',
  ],
  ['GLM 5.2 — today’s sessions used', 'GLM 5.2 — 今日会话已用尽'],
  [
    'Resets in 3h · refer more friends for +1/day (2 earned)',
    '将在 3h 后重置 · 继续邀请好友每天增加 1 个会话（已获得 2）',
  ],
  ['Refer friends to unlock GLM 5.2', '邀请好友以解锁 GLM 5.2'],
  [
    'Each qualified referral earns a daily 1-hour session of the most powerful open-source model',
    '每成功邀请一位符合条件的好友，你每天即可获得一次使用最强开源模型的 1 小时会话',
  ],
  ['Meet Freebucks', '认识 Freebucks'],
  ['A fresh pool every day', '每天刷新额度'],
  ['Agent mode', '智能体模式'],
  ['Build', '构建'],
  ['Plan', '计划'],
  ['Plan approval', '计划审批'],
  ['The plan is ready for your review', '计划已准备好，等待你审阅'],
  ['Freebuff has 3 questions', 'Freebuff 有 3 个问题'],
  ['Connectors', '连接器'],
  ['No servers configured yet. Add one to ', '尚未配置服务器。请添加到 '],
  [', then reload.', '，然后重新加载。'],
  ['Open without saved tabs', '打开工作区但不恢复已保存的标签页'],
  ['Start your streak', '开始连续使用'],
  ['Open project…', '打开项目…'],
  ['Threads you close land here.', '你关闭的任务会显示在这里。'],
  ['Your account', '你的账户'],
  ['100 / 100 daily · resets in 4h 7m', '每日额度 100/100 · 将在 4h 7m 后重置'],
  ['0 Freebucks · Labor Day weekend (through Sep 7 PT)', '0 Freebucks · 劳动节周末（太平洋时间 Sep 7 结束）'],
  [
    'Queues, then falls back · May use data for AI training',
    '先排队，随后切换到备用模型 · 可能将数据用于 AI 训练',
  ],
  ['Strong all-around', '综合能力强'],
  [
    'Peak pricing · +10 Freebucks until 3 AM PT · May use data for AI training',
    '高峰价格 · 太平洋时间 3 AM 前额外需要 10 Freebucks · 可能将数据用于 AI 训练',
  ],
  [
    'Step 1 of 2 · Download Claude Code 2.1.257 for Freebuff (74 MB; 208 MB installed).',
    '第 1/2 步 · 下载供 Freebuff 使用的 Claude Code 2.1.257（下载 74 MB；安装后 208 MB）。',
  ],
  ['Step 1 of 2 · Install the Codex CLI', '第 1/2 步 · 安装 Codex CLI'],
  ['Download for Freebuff', '下载供 Freebuff 使用'],
  ['Mobile', '移动端'],
  [
    "Mirror this computer's open threads to the Freebuff iOS app, and let the phone send messages and approve elevated commands.",
    '将此电脑上打开的任务镜像到 Freebuff iOS 应用，允许你通过手机发送消息并批准需要管理员权限的命令。',
  ],
  ['Mirror to my phone', '镜像到我的手机'],
  ['This computer: ', '此电脑： '],
  ['Off', '关闭'],
  ['Search 12 connectors…', '搜索 12 个连接器…'],
  ['No connector matches “github”.', '没有匹配“github”的连接器。'],
  ['Saved missions', '已保存的目标'],
  ['Sprint — roughly complete beats polished', '冲刺 — 大致完成优先于精雕细琢'],
  ['Opening your saved workspace took too long.', '打开已保存的工作区耗时过长。'],
  ['This file changed on disk. Reload it before you save again.', '此文件已在磁盘上发生变化，请重新加载后再保存。'],
  ['Showing the first 512 KB read-only', '正在以只读方式显示前 512 KB'],
  [
    '3/10 sessions today. Each lasts up to 1 hour. Resets Mon 15:00.',
    '今日会话：3/10。每个会话最长持续 1 小时。重置时间：Mon 15:00。',
  ],
  [
    '2/4 starts today. Each start opens up to 1 hour; ending early still uses one start. Resets Tue 09:00.',
    '今日启动次数：2/4。每次启动可使用最长 1 小时；提前结束仍会消耗一次。重置时间：Tue 09:00。',
  ],
  ['Out of Freebucks · more in 2h', 'Freebucks 已用尽 · 将在 2h 后补充'],
  ['Free sessions are used first · today resets in 3h', '优先使用免费会话 · 今日额度将在 3h 后重置'],
  [
    "Today's Freebucks are spent. This uses 4 from your wallet and ends your current session.",
    '今日 Freebucks 已用尽。将从钱包余额中使用 4，并结束当前会话。',
  ],
  [
    'Ends your session and starts a new one for 15 Freebucks.',
    '结束当前会话，并使用 15 Freebucks 启动新会话。',
  ],
  [
    '6 of 10 premium sessions left today (3 free + 7 from Plus)',
    '今日剩余 6/10 个高级会话（3 个免费 + 7 个来自 Plus）',
  ],
  [
    'The queue is paused. Start running the 2 queued items.',
    '队列已暂停。开始运行 2 个排队中的任务。',
  ],
  [
    'That turn failed, so the rest of the queue is paused. Start running the queued item.',
    '该轮执行失败，因此队列其余任务已暂停。开始运行排队中的任务。',
  ],
  [
    '5 Freebucks buys one hour of unlimited messages and tool calls. Charged once, when the session starts.',
    '5 Freebucks 可换取 1 小时的使用时间，期间消息和工具调用次数不限。会话开始时一次性扣除。',
  ],
  ['Mission stopped: user-authored text', '目标已停止：user-authored text'],
]

for (const [input, expected] of cases) assert.equal(translate(input), expected, input)

for (const untouched of [
  'physics-lab\\src\\engine\\PhysicsEngine.js',
  'DeepSeek V4 Flash',
  'syncMeshes',
  'file',
  'open',
  'session',
  'Please review the Mission implementation and open the file.',
]) {
  assert.equal(translate(untouched), untouched)
}

const bubbleParent = {
  tagName: 'DIV',
  closest(selector) {
    if (selector.includes('.bubble')) return this
    return null
  },
}
const bubbleText = { nodeType: Node.TEXT_NODE, nodeValue: 'Mission', parentElement: bubbleParent }
const fakeRoot = {
  nodeType: Node.ELEMENT_NODE,
  tagName: 'MAIN',
  matches() {
    return false
  },
  closest() {
    return null
  },
  hasAttribute() {
    return false
  },
  querySelectorAll() {
    return []
  },
}
document.documentElement = fakeRoot
document.createTreeWalker = () => {
  let emitted = false
  return {
    nextNode() {
      if (emitted) return null
      emitted = true
      return bubbleText
    },
  }
}
global.__FREEBUFF_ZH_PATCH__.translateAll()
assert.equal(bubbleText.nodeValue, 'Mission', 'chat-body text must remain untouched')

for (const protectedSelector of ['.prose', '.change-diff', '.xterm', '.note-text']) {
  const parent = {
    tagName: 'DIV',
    closest(selector) {
      return selector.includes(protectedSelector) ? this : null
    },
  }
  const text = { nodeType: Node.TEXT_NODE, nodeValue: 'Plan', parentElement: parent }
  document.createTreeWalker = () => {
    let emitted = false
    return {
      nextNode() {
        if (emitted) return null
        emitted = true
        return text
      },
    }
  }
  global.__FREEBUFF_ZH_PATCH__.translateAll()
  assert.equal(text.nodeValue, 'Plan', `${protectedSelector} text must remain untouched`)
}

console.log(`Static translation assertions passed: ${cases.length + 12}`)
