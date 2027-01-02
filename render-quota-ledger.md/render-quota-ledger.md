# Render 免费额度账本

> 目的：随时知道「还剩多少小时」「谁在烧」。
> 背景见《VVeChat 服务暂停复盘与防复发方案》（2026-11-28）。

## 一、额度规则

| 项目 | 数值 |
|---|---|
| 免费实例时长（Free instance hours） | **750 小时/月** |
| 计费口径 | **按 workspace 共享**，不是每个服务各 750 |
| 单个 Web Service 24/7 常驻一个月 | 约 730 小时（97%） |
| 额度重置 | 每月 1 日 UTC 00:00（北京时间 08:00） |
| 触顶后果 | 免费服务被**挂起**（503 + `x-render-routing: suspend`），**不会自己醒**，只能等重置或升级付费 |
| 预警 | **没有**。750 触顶是直接挂起，没有任何缓冲 |

规则：workspace 内所有免费常驻服务的月耗合计 **≤ 750 小时，并保留至少 20% 缓冲（≤ 600 小时）**。
**2027-01-02 起有个例外**：VVeChat 一个服务全天保活就要 744 小时（99.2%），缓冲被吃光 ——
所以 workspace 里**别的服务必须一个都不许醒着**，一醒就提前烧穿。

## 二、当前账目

| 服务 | 类型 | 是否常驻 | 预计月耗 | 保活方式 | 备注 |
|---|---|---|---|---|---|
| vvechat | Web Service | **24/7 常驻**（窗口 `0-24`，无截止日） | ≈ 744 小时/月（额度 750，99.2%） | **服务端内置保活（默认武装，每 10 分钟一次，打公网地址）** | 唯一常驻的服务 |

**常驻预算 = 1 个服务。** workspace 内不允许出现第二个 24/7 常驻的免费 Web Service。

> ⚠️ **2026-12-06 起 VVeChat 独占 24/7。** 另两个服务的保活已全部停掉（见下表），
> 750 小时的共享池现在只被 VVeChat 一个服务消耗 —— 744 < 750，**前提是那两个服务
> 保持休眠**。任何一个被叫醒，这个月就会提前烧穿。

保活的载体分工：

| 载体 | 状态 | 说明 |
|---|---|---|
| `server.js` 内置保活 | **24/7 全天候（默认武装，每 10 分钟一次）** | 主力。间隔从 15 分钟改成 10 分钟：Render 空闲阈值就是 15 分钟，ping 正好卡在 15 分钟是**踩线赛跑**，容器照样睡；10 分钟留 5 分钟余量。日志会打 `[keepalive] 生效: 24/7 全天候,还剩 N 天` 和额度预算行 |
| `.github/workflows/vvechat-window-keepalive.yml` | **2027-01-02 重新启用（active）** | cron 改成 `*/15 * * * *`（全天每 15 分钟一次），与服务端窗口 `0-24` 一致。PAT 没有 `workflow` scope —— 启停走 Actions API 就行，改 cron 直接在本仓库改文件 push（Contents API 会 404） |
| **另两个服务的保活（已停）** | **2026-12-06 全部 disabled_manually** | `Jack-hub-zhr/intelligent-lstm` 的 `keepalive.yml`（打 hbd-intelligent-lstm.onrender.com）和 `Jack-hub-zhr/naodong-shigongdui` 的 `forgecrew-judging-keepalive.yml`（打 forgecrew-studio.onrender.com）—— 都已停。**这才是 12-06 额度吃紧的真正原因**：两个外部保活一直在把别的服务叫醒，750 小时的池子是 workspace 共享的 |
| **Agent 定时任务** | **无（用户要求不再建）** | 2026-12-05 已删除最后一个 Minimax 定时任务。用户明确要求：以后不要再建任何 Agent 侧定时任务 |
| **cron-job.org（站外）** | **需本人确认** | 用户在 cron-job.org 上建的外部保活任务（打 vvechat.onrender.com）。Agent 没有它的账号/接入，只能由本人查。**如果它是每 5 分钟一次，那 VVeChat 就是被站外流量叫醒的** —— 与 24/7 的目标一致，不必停；但若指向别的服务就要停 |

**2026-12-01 20:56 实测**：容器在没有保活的情况下自己睡着了（`started_at` 变成 20:56:25，是被一次普通请求叫醒后重启的进程）。
说明当时**没有任何保活在 ping** —— 额度没在被偷跑。

总闸（一键停用保活，二选一）：
- Agent 侧：`PUT /repos/Jack-hub-zhr/VVeChatOS/actions/workflows/vvechat-window-keepalive.yml/disable`
  （已实测：禁用后状态变 `disabled_manually`，再 enable 变回 `active`）
- 用户侧：仓库 Actions 页面 → 该 workflow → Disable workflow

> 补充：仓库 Variables（`KEEPALIVE_ENABLED`）这条路子走不通 —— classic PAT 没有
> Variables 权限，Agent 建不了；而 workflow 文件本身也改不了（PAT 没有 `workflow`
> scope，GitHub 直接拒推）。所以总闸用「禁用 workflow」实现，效果等价且更直接。

## 三、保活是怎么处理的

保活是**烧额度最狠的动作**：免费服务 15 分钟没人访问就休眠（休眠不计费），
保活每 10 分钟 ping 一次就把「按需唤醒」变成「24/7 常驻」，730 小时/月 —— 额度月中就没了。

所以现在（2027-01-02 起）：**保活默认武装，窗口 0-24 = 全天** —— 每 10 分钟 ping 一次，
≈744 小时/月（占 750 的 99.2%）；其余服务必须一直休眠，**额度没有缓冲可留**。
**要彻底关掉得显式 `KEEPALIVE=off`**（日志会打 `[keepalive] 已按 KEEPALIVE=off 关闭`）。

| 环境变量 | 作用 | 默认 |
|---|---|---|
| `KEEPALIVE` | 总闸。默认**开**；只有 `off`/`disabled` 才关（`0`/`1`/`false` 一律按「开」处理） | **开** |
| `KEEPALIVE_WINDOW` | 时段，如 `9-23`（北京时间）；跨零点写 `22-6`；`0-24`=一整天。**本周期内实际不生效**（见 `keepaliveActive`），周期末之后才用它回落 | `20-22`（2 小时 ≈ 60 小时/月） |
| `KEEPALIVE_INTERVAL_MS` | ping 间隔，代码里**下限 10 分钟**（15 分钟会踩在 Render 空闲阈值上，容器照样睡） | 600000（10 分钟） |

默认值写在 `keepalive-window.js` 的 `KEEPALIVE_DEFAULTS` 里（server.js 直接引用它，
不抄第二份字面量），自检 `tools/test-keepalive-window.js` 会断言「间隔 10 分钟、
窗口 0-24 是一整天、`9-9` 是空窗口、跨零点的 `22-6` 边界」。

窗口判断是纯函数 `keepalive-window.js`，自检：`node tools/test-keepalive-window.js`。

> 额度值要看 Dashboard → `Jack's Workspace` → Workspace Settings → **Billing** 的
> `Free instance hours`。这一项需要用户本人登录查看，Agent 不碰凭据。

### 保活的 24/7 期间与回落

**这一节在 2027-01-02 作废了。** 原来 `keepalive-window.js` 里写死了一个
`FULL_UNTIL_UTC = 2027-01-01 00:00 UTC`：在那之前 `keepaliveActive()` 一律返回 true
（24/7 全天候），过了那个日子就自动回落到窗口 `20-22`。可额度是**按自然月重置**的，
写死的日期迟早又过期 —— 2027-01-01 一到，保活就在当天悄悄回落到「每天两小时」，
而一天里大多数时候并不在那两小时里，**等于静默关掉了**（线上 `active=false` 就是这么来的）。

所以现在没有截止日了：要全天开着就写 `KEEPALIVE_WINDOW=0-24`（代码默认值），
要省额度就把它写窄（`8-23` 之类）。额度重置日一变，窗口跟着改就行 —— 不用改代码。

## 三·补、本周期（2026-12）的账

| 项 | 数值 |
|---|---|
| 周期区间 | 2026-12-01 00:00 UTC ~ 2026-12-31 24:00 UTC（北京 12-31 08:00 重置） |
| 全月理论上限 | 744 小时（31 天 × 24） |
| 额度 | 750 小时 / workspace |
| 本周期已用（12-01 ~ 12-06） | 约 110 小时（三个服务被各自保活叫醒，VVeChat 只占其中一部分） |
| 12-06 起 24/7 到周期末 | 约 624 小时（26 天 × 24） |
| **合计** | **约 734 小时 < 750 ✅** —— 只在「另外两个服务保持休眠」的前提下成立 |
| 12-06 的关键动作 | 停掉另外两个服务的保活 workflow（它们一直在偷这个共享池子） |

⚠️ 这笔账**没有缓冲**（734 / 750 = 98%）。任何一个额外服务被叫醒，或者 Render 侧
有别的实例在跑，这个月就会提前挂起。要留缓冲就得缩短 24/7 的截止日（挪
`FULL_UNTIL_UTC`）或降回窗口模式。

## 四、巡检记录（每周一次）

| 日期 | Free instance hours | 服务状态 | 结论 |
|---|---|---|---|
| 2026-11-29 | 未读（用户未提供） | 503 `x-render-routing: suspend` | 推断为额度耗尽：保活每 5 分钟 ping，24/7 常驻 |
| 2026-12-01 17:56 | 未读（用户未提供） | 恢复 200 | 用户补了窗口化 workflow（18:00–23:00），服务端保活改为默认关闭 |
| 2026-12-01 23:41（北京） | 未读（用户未提供） | 200；容器 23:31:57 冷启动（`started_at`） | **没有保活在烧额度**：23:10 登录把容器叫醒（`uptime_s`=22），随后 21 分钟无人访问、容器自己睡着；23:31 的巡检探针才再次把它叫醒。GitHub workflow 的 `schedule` 累计 **0 次**触发（全程只有 1 次 `workflow_dispatch`）。cron-job.org 未直接验证（无账号），但实测 20 分钟窗口内无任何保活 ping |
| 2026-12-03 00:10（北京） | 未读（用户未提供） | 200；容器 00:10:25 冷启动（`uptime_s`=10，请求把它叫醒） | **窗口外没有保活**：跨夜无任何外部访问，容器睡了一整夜，早上这一发请求才把它叫醒（`started_at` 就是这次请求的时间）。用户 12-01 23:43 把窗口化 workflow 改成 **每 5 分钟**（18:00–22:50，北京时间 = UTC 10–14:50） |
| 2026-12-03 19:42–20:01（北京） | 未读（用户未提供） | 200；静置 17 分钟不碰容器，`started_at` **没变**（仍是 19:42:46），`uptime_s` 涨到 1017 | **窗口内确实有保活在 ping**：容器 17 分钟没被判定为空闲。GitHub 上该 workflow 的 runs 显示 **schedule 事件已触发 1 次**（2026-12-02T11:52Z = 北京 19:52），另有 1 次手动 `workflow_dispatch`。结论：窗口保活**已生效**，只是 GitHub 的 `*/5` 并不会真的每 5 分钟跑，触发很稀疏 |
| 2026-12-04 22:15（北京） | 未读（用户未提供） | 本地实测（不是线上）：默认窗口下日志打 `armed every 900s … 窗口 20-22` + `额度预算: 每天 2 小时 ≈ 每月 60 小时`，22 点整**跳过**（窗口外不 ping）；强制 `KEEPALIVE_WINDOW=0-24` 后 45 秒打出 `-> 200 http://127.0.0.1:3101/api/health` | **保活程序恢复**：默认武装 + 15 分钟 + 窗口 20-22（用户拍板：限 2 小时，别把 744 小时/月的额度烧穿）。窗口内真能 ping 通、窗口外真不 ping，机制两侧都验证过 |
| 2026-12-04 22:32（北京） | 未读（用户未提供） | 部署后线上容器 `started_at`=22:32:10、`uptime_s`=30（新实例已跑新代码）；GitHub 那条 workflow 已置为 `disabled_manually`（cron 仍是 5 分钟一次的老窗口） | 线上此刻在窗口外 → 容器该睡就睡，额度不会被偷跑。**窗口内（20:00–22:00）保活确实在 ping 这件事，要等当天窗口内再验一次**（判据：静置 15–20 分钟不碰容器，`started_at` 不变） |
| 2026-12-06 09:02（北京） | 未读（用户未提供） | 本地实测（新代码）：启动日志打 `[keepalive] 生效: 24/7 全天候,还剩 26 天(到 2027-01-01 00:00 UTC / 北京 08:00 额度重置);之后回落到窗口 20-22 = 每天 2 小时` + `额度预算: 本周期剩余 624 小时 ≈ 12 月单服务 24/7 全月 744 小时(额度 750) —— 别的服务必须保持休眠`；自检 15/15 全过 | **停掉另外两个服务的保活，VVeChat 独占 24/7**。查明额度吃紧的真正原因：`intelligent-lstm` 的 `keepalive.yml`（每 5 分钟打 hbd-intelligent-lstm.onrender.com）和 `naodong-shigongdui` 的 `forgecrew-judging-keepalive.yml`（每 5 分钟打 forgecrew-studio.onrender.com）一直在叫醒**别的服务**，而 750 小时是 **workspace 共享**的。两个 workflow 都已 `disabled_manually`。VVeChat 侧：服务端保活改 24/7（本周期内）+ 间隔 15→10 分钟（15 分钟卡在 Render 空闲阈值上会踩线睡掉），控制台「部署与数据」新增保活状态行。GitHub 上 VVeChat 那条 workflow 同步停用（GitHub 高频 schedule 不可靠，24/7 靠服务端内置保活即可；Agent 也改不了它的 cron —— PAT 无 workflow scope，Contents API 与 git tree API 双双被拒） |
| 2026-12-07 20:15（北京） | 未读（用户未提供） | 用户反馈：浏览器标签页仍显示旧的紫色 V。排查：线上 `<head>` 已是新图标（4 个资源全 200），旧的内联 SVG data-uri 已从前后台清除干净，代码里无 service worker、无 manifest、无其它 icon 定义 —— **服务器端是对的，问题在两处**：① 根路径 `/favicon.ico` 返回 404（文件只在 `frontend/assets/` 下），Safari / 微信 / App WebView 只认这个路径，拿不到就沿用缓存旧图标；② Chrome 的 favicon 缓存按 URL 记账，`/assets/favicon.ico` 这个 URL 已经被缓存过 | 已修：favicon 复制一份到 `frontend/` 根目录，`<link>` 全部改指根路径（`/favicon.ico?v=...`），URL 全新 → 同时绕开旧缓存。线上验证：根路径 4 个图标全 200，浏览器取回后解码渲染确认是 M 气泡标识。**仍可能需要在浏览器侧清一次 favicon 缓存（Chrome 会把 favicon 记进 profile，即使 URL 变了也可能保留旧图，直到关掉标签页重开）** |
| 2026-12-06 17:50（北京） | 未读（用户未提供） | 保活：部署后 `started_at` 跨 19.7 小时未变、`pings` 累计 119 次全部 HTTP 200 —— 容器整段时间**一次没睡**。favicon：线上 4 个图标资源全部 200，Chrome 首选 `favicon-32x32.png` | 24/7 保活经长时静置验证成立（此前只验证过单次 ping）。同轮换了标签页图标：M 气泡标识，16/32/48 png + 16/32/48 三合一 ico + 180 apple-touch，前后两页 `<head>` 同款声明，引用带 `?v=` 版本号（静态资源 immutable 长缓存，不 bump 浏览器拿不到新图标）。生成脚本固化在 `tools/make-favicons.py` |
| 2026-12-06 09:40（北京） | 未读（用户未提供） | 部署后线上 `/api/control/deploy` 返回 `keepalive.armed=false`、`env="0"` —— **保活被 Render 上的遗留环境变量 `KEEPALIVE=0` 按死了**（12-01 为省额度手动设的，改默认值时忘了删）。这才是「保活程序启动失败、每次进网页都要等启动」的真凶，不是代码崩了。已把总闸语义改成「只有显式 `off`/`disabled` 才关」，18 项自检全过；重新部署后线上 `armed=true`、`target=https://vvechat.onrender.com/api/health`、第一次 ping `HTTP 200` | **遗留 `KEEPALIVE=0` 不再压死保活**。若以后要彻底关保活：在 Render 里设 `KEEPALIVE=off`（或 `KEEPALIVE_DISABLED=1`）。另两个服务停用后最后一批 schedule run 停在 12-05，确认不再被叫醒 |
| 2027-01-02 09:2x（北京） | 未读（用户未提供） | 本地实测（新代码）：启动日志打 `[keepalive] 生效窗口: 0-24 = 每天 24 小时(北京时间)` + `额度预算: 每天 24 小时 ≈ 每月 744 小时(额度 750)`；自检 20/20 全过；线上 `/api/control/deploy` 的 `keepalive` 显示 `window=20-22, active=false`（截止日刚过就静默关停了） | **保活按用户要求恢复成每 15 分钟全天**：① 砍掉写死的 `FULL_UNTIL_UTC`（2027-01-01 一过就静默回落成两小时窗口 = 等于关着），默认窗口改成 `0-24`；② GitHub workflow 从 `disabled_manually` 重新启用（active），cron 由 `*/15 12-13` 改成 `*/15 * * * *`（PAT 无 workflow scope，改文件走 git push）；③ 服务端 ping 间隔 10 分钟、目标仍是公网地址。**账**：24/7 ≈ 744 小时/月 vs 额度 750（99.2%，且 750 是整个 workspace 共享，别的服务必须一直休眠） |
| 2026-12-05 17:39（北京） | 未读（用户未提供） | **用户已在网页把 workflow 改好并重新启用**：cron = `*/15 12-13`（北京 20:00–21:59），状态 `active`（API 核对过）。控制台后台的安全 agent 自检也已是 15 分钟（线上 `intervalMs`=900000）。Minimax 侧的定时任务已按用户要求删除 | 三条载体现在同一节奏：服务端保活 15 分钟 / 控制台安全 agent 15 分钟 / GitHub workflow 15 分钟，窗口统一在北京 20:00–22:00（≈60 小时/月）。下一个窗口 2026-12-05 20:00 开始，**窗口内是否真不睡仍需实测** |

巡检要点：
1. Billing 里 `Free instance hours` 超过 **60%** 就该削减保活（没有预警机制）。
2. `curl -sI https://vvechat.onrender.com/ | grep x-render-routing` 出现 `suspend` 就是被挂起了。
3. 服务挂起期间**不要 Delete**（不可逆，会丢环境变量/域名/Rewrite 配置），只 Suspend / Resume。
3.1 **保活不生效时先查 `/api/control/deploy` 的 `keepalive.armed` 和 `keepalive.env`** ——
   `env` 是 Render 环境变量原值。2026-12-06 就是被一个遗留的 `KEEPALIVE=0` 按死的，
   代码日志当时也打着「已按 KEEPALIVE=0 关闭」，但没人看到。
4. 判定「有没有保活在烧额度」不能只看 `uptime_s`：**先静置 15–20 分钟不碰容器**，
   再打一次 `/api/control/deploy` 看 `started_at`。
   - `started_at` 变了 → 期间容器睡过 → 按需唤醒在工作，额度安全；
   - `started_at` 没变 → 期间有外部流量把它顶住 → 疑似保活，去查 cron-job.org。
5. 容器冷启动后旧 token 全作废（`DB_EPOCH` 变了，接口回 `401 SESSION_EXPIRED`）——
   这是「没挂持久盘」的正常表现，但用户会觉得「莫名其妙掉登录」，属预期内。
6. **判断保活要分窗口内外**：窗口（18:00–22:50）内实测「容器不睡」是正常的，
   窗口外才是异常。窗口内/外要分别测，别拿窗口内的结果说「有人在烧额度」。
7. 2026-12-03 决定把窗口从 4h50m 收窄到 **2 小时**，额度从 ≈145 小时/月降到 ≈60 小时/月。
   2026-12-04 落地：服务端内置保活**默认武装**、间隔 15 分钟、窗口 `20-22`（北京 20:00–22:00，
   2 小时）。GitHub workflow 那条也已在 2026-12-05 由用户改好（cron `*/15 12-13 * * *`
   = 北京 20:00–21:59，与服务端窗口一致）并重新启用。
   ⚠️ 这个改动**卡在 GitHub 权限上**：本仓库的 PAT 只有 `repo` scope，
   改 `.github/workflows/` 下的文件会被 GitHub 直接拒推
   （`refusing to allow a Personal Access Token to create or update workflow ... without 'workflow' scope`），
   Contents API 的 PUT 同样被拒（返回 404）。改好的 YAML 在
   `/workspace/tmp/vvechat-window-keepalive.2h.yml`，由用户在网页上改一行即可。
   改完之前**不要**在本地提交该文件 —— 否则 push 的 delta 里带着它，
   后面连账本这种纯文档提交都推不上去（本地要 `git reset --hard HEAD~1` 还原）。

## 五、复核命令

```bash
# 挂起状态（出现 x-render-routing: suspend 即被挂起）
curl -s -o /dev/null -D - -m 30 https://vvechat.onrender.com/ | grep -iE "HTTP/2|x-render-routing"
curl -s -o /dev/null -w "healthz=%{http_code}\n" -m 30 https://vvechat.onrender.com/healthz
curl -s -o /dev/null -w "api/health=%{http_code}\n" -m 30 https://vvechat.onrender.com/api/health
```

## 六、长期结论

- 免费层的 750 小时不是「每月赠送的运行时间」，而是「只够让**一个**服务整月不睡」的预算。
- VVeChat 走**按需唤醒**：第一个访问多等 30–60 秒冷启动（前端已有「服务正在唤醒」提示），
  换来的额度永远用不完、不会被挂起。
- 真要 24/7 在线，$7/月 的 Starter 比每月救火便宜。

<!-- 对照实验 -->
