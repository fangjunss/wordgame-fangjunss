# Crosscurrent
英文离线静态单词游戏，原生 HTML/CSS/JS；Node 22.18+ 标准库生成 make.fun 评审输出。

## Status
Updated 2026-12-04。已实现用户选择的双岸词流：3 分钟、键鼠、换岸、计分、暂停、提示、重排、结算与种子复现。Node 22.18 的 11 项逻辑测试、真实 Chrome 的 11 组流程验收通过。三张真实截图已生成。官方 check 的代码检查通过，记录仍缺足够文字回合与运行记录；详见 VERIFICATION.md。未投稿，最终及重新投稿需要用户批准。

## Run
node serve.ts --port 4173；打开 http://127.0.0.1:4173/ 。node --test test/rules.test.mjs。设置 MAKEFUN_OUTPUT_DIR=out 后 node main.ts。浏览器测试见 README。

## Map
game/ 是运行文件；test/ 是回归验证；screenshots/ 是真实截图；vendor/ 是原样官方库；out/ 和 output/ 不入 Git。官方 Kit 路径见 ../wordgame-preflight-20261204/PREFLIGHT.md。

## Decisions
game/words.js 为原创精选常用词表，MIT，非完整词典。不得把工具调用回合伪装成文字回复；记录门槛与游戏 QA 分开核对。
