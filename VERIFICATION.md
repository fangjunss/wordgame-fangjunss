# Crosscurrent 本地验收

核查日期：2026-12-04。未正式投稿，无服务器评分，不宣称报名完成。

## 已实际运行

- Node 22.18.0：11 项规则测试通过；main.ts 构建成功。另在系统 Node 24.16.0 同样通过。
- 桌面 Chrome / Playwright：11 组浏览器检查通过；无 pageerror；外部运行请求为零。测试真实点击和键盘操作，不注入游戏状态。
- 完整游戏序列：STREAM、RAIN、TIDE、COAST、SAIL、SHORE，随后购买提示并用 Enter 提交；加速浏览器测试时钟触发正常倒计时结束，校对结算分数及 7 个词的数量。
- 暂停和教程冻结时间；同种子重开清零并恢复 3:00；800px、390px 页面无横向溢出。
- 60 个种子各运行 12 次有效提示链；每次都存在可用跨岸词。
- 三张真实截图：1280×800；01-crossing.jpg 109209 字节、02-start.jpg 93278 字节、03-finish.jpg 73990 字节，均小于 256 KiB。
- 构建输出 out/game、out/screenshots、out/dossier.json。vendor/makefun-game.ts 与官方 starter 原件相同；serve.ts 保持官方原件。

## 官方 check

使用本机完整原生 JSONL 路径，运行官方 CLI check --repo wordgame-fangjunss --worktree --transcripts <原生会话文件> --json。完整报告在本地忽略目录 output/check-final.json，未把原生日志加入 Git。

代码静态检查已通过：env.import、env.local_read、env.subprocess、env.db_path、env.upload、transcripts_present、git_source、source_third_party_ratio、frontend_templated、license_mit、readme_badges、license_contamination 均为 pass。

仅两项仍为 fail：

1. thinking_turns：官方解析到 1 个含文字或思考的 assistant 回合，最低要求 5 个，还缺 4 个。大量真实工具回合不计入。必须通过后续真实说明与验证积累；不能伪造、补写或把代码注释当历史回复。当前游戏完成不等于记录资格通过。
2. transcripts_run_record：直接检查原生 JSONL 时，没有旁置 makefun-run.json 或正式 bundle 的 manifest.run。现阶段没有为越过门槛猜写模型、用量或系统提示，也没有打包或上传会话。正式投稿前须基于完整实际开发会话及真实元数据生成官方运行记录，再重新 check。

不把这两个记录问题描述为游戏 bug，也不把它们忽略为已通过。用户仍保留最终投稿及重新投稿的批准权。

## 限制

词表是原创精选，不是完整英文词典。3–8 字母与现有 24 枚字母会限制可用单词。隐藏标签页或浏览器窗口失焦时自动暂停。截图展示的是实际游玩状态，计时测试通过浏览器时钟加速，未声称人工等待了完整三分钟。没有联网积分榜和账号功能。
