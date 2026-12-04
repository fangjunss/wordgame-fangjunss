# Crosscurrent 本地验收与投稿状态

核查日期：2026-12-04。

## 游戏验证

- Node 24.16.0 下 `npm test` 通过 11/11 项规则测试；先前 Node 22.18.0 运行也通过。
- 桌面 Chrome / Playwright 通过 11 组流程检查：真实字母交互、无效词反馈、计分与换岸、键盘撤销、暂停和教程、提示、计时结束、同种子重开、800px 与 390px 无横向溢出。页面错误和外部运行请求均为 0。
- 截图为真实浏览器页面，开始、游玩与结算各一张，均为 1280×800 且小于 256 KiB。

## Kit 103 官方 check

- 使用当前 Kit 103、公开仓库和 commit 9b0225b847286343209345ff4135fa1516a90693，命令含 `--transcripts`；本地结果 `ok: true`、`failed: []`。
- Transcript 检查：1 个 Superbot 会话、431 条消息、211 个工具结果；13 个含正文的 assistant turns；494/565 行可复现（87.4%）；run record 匹配。system-prompt 原生缺项有声明。
- Kit 提醒本机未安装 gitleaks，服务器仍运行自己的扫描。服务器安全审计后来通过。

## 正式提交与服务器状态

- 账户：make.fun `handle: fangjunss`。签名与 payout 钱包是 Codex MakeFun 代理钱包 2FRoqTTk9K3SXPXxnX3YPSqKQU9GcvP4xBBcD1NDMMju。
- 仓库 https://github.com/fangjunss/wordgame-fangjunss 为公开仓库，所有者为 fangjunss；创建时间 2026-12-04T07:02:16.000Z。提交 commit 9b0225b847286343209345ff4135fa1516a90693。
- 正式 submission ID：01a24074-267c-725b-8116-978bf1a01928；服务器接收时间 2026-12-04T09:48:03.573Z；标题 Crosscurrent。
- 上传 transcript bundle SHA-256：ffa9aa57524389c559a5c2efab487812275e3471d4f6f797dc3ac1de9c9b40f0。签名消息承诺了同一 bundle hash。
- 服务器所有资格与有效性检查均通过，包括账户钱包、签名、配额、仓库归属/公开性/创建时间、commit、去重、许可证、敏感信息扫描、安全审计、README 和 transcript 检查。system-prompt gap 是被接受的 note，entry 保持奖励资格。
- 当前 `stage: scored`、`round: 1`、`outcome: null`。该状态不含可见分数或最终排名。该条目从盲评 Round 2 计入，cutoff 为 2026-12-05T11:53:24.000Z；最终截止为 2026-12-06T20:00:00.000Z，结果尚未公布。
- 前一次使用主绑定钱包 E4mN 的签名尝试返回 HTTP 422 `Entry signature does not verify`，`submission_id: null`，未受理也未计入额度；随后依用户选择使用 2FR 钱包成功提交。
