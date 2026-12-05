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

## 二、当前账目

| 服务 | 类型 | 是否常驻 | 预计月耗 | 保活方式 | 备注 |
|---|---|---|---|---|---|
| vvechat | Web Service | 每日 20:00–22:00 窗口内常驻 | ≈ 60 小时 | **服务端内置保活（默认武装，每 15 分钟一次，北京时间 20:00–22:00）** | 唯一服务，也是唯一可能常驻的服务 |

**常驻预算 = 1 个服务。** workspace 内不允许出现第二个 24/7 常驻的免费 Web Service。

保活一共有两处，都归到上面这一行：

| 载体 | 状态 | 说明 |
|---|---|---|
| `server.js` 内置保活 | **已恢复：默认武装** | 2026-12-04 改：默认开、间隔 15 分钟、窗口默认北京时间 20:00–22:00（≈60 小时/月）。要关得显式 `KEEPALIVE=0`。日志会打 `[keepalive] armed every 900s ... 窗口 20-22` 和额度预算行 |
| `.github/workflows/vvechat-window-keepalive.yml` | **2026-12-05 已由用户在网页改好并重新启用（active）** | cron 已是 `*/15 12-13`（UTC 12:00–13:59 = 北京 20:00–21:59，每 15 分钟），与服务端窗口 20-22 对齐。**Agent 改不了这个文件**（PAT 没有 `workflow` scope，Contents API 也 404），只能由用户在网页上改 —— 2026-12-05 已完成 |
| **Agent 定时任务（自检）** | **每 15 分钟一次** | Agent 侧的探活 + 自检任务。窗口外不探（探一次就把睡着的容器叫醒，等于绕过窗口）；窗口内探活并报告 |
| **cron-job.org（站外）** | **实测未在 ping（仍需本人确认）** | 用户在 cron-job.org 上建的外部保活任务。Agent 没有它的账号/接入，只能由本人暂停（登录 → 我的定时任务 → 暂停）。2026-12-01 23:41 实测：23:11–23:31 这 20 分钟窗口内没有任何 ping 把容器叫醒，说明它当时**不在跑**（或没打到这个服务）。**在它停之前，它 ping 一次就等于把服务叫醒一次。** |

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

所以现在（2026-12-04 起）：**保活默认武装，但锁在窗口里** —— 每天北京时间
20:00–22:00 每 15 分钟 ping 一次，≈60 小时/月（占 750 的 8%）；其余时间容器照睡，
第一个访问者等 30–60 秒冷启动。**要彻底关掉得显式 `KEEPALIVE=0`**（日志会打
`[keepalive] 已按 KEEPALIVE=0 关闭`）。

| 环境变量 | 作用 | 默认 |
|---|---|---|
| `KEEPALIVE` | 总闸。默认**开**；`0`/`false`/`off`/`no` 才关 | **开** |
| `KEEPALIVE_WINDOW` | 时段，如 `9-23`（北京时间）；跨零点写 `22-6`；`0-24`=一整天 | `20-22`（2 小时 ≈ 60 小时/月） |
| `KEEPALIVE_INTERVAL_MS` | ping 间隔，代码里**下限 10 分钟**（5 分钟只是多烧请求，不省额度） | 900000（15 分钟） |

默认值写在 `keepalive-window.js` 的 `KEEPALIVE_DEFAULTS` 里（server.js 直接引用它，
不抄第二份字面量），自检 `tools/test-keepalive-window.js` 会断言「间隔 15 分钟、
窗口确实是 20/21 两小时、每月 ≤ 600 小时」。

窗口判断是纯函数 `keepalive-window.js`，自检：`node tools/test-keepalive-window.js`。

> 额度值要看 Dashboard → `Jack's Workspace` → Workspace Settings → **Billing** 的
> `Free instance hours`。这一项需要用户本人登录查看，Agent 不碰凭据。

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
| 2026-12-05 17:39（北京） | 未读（用户未提供） | **用户已在网页把 workflow 改好并重新启用**：cron = `*/15 12-13`（北京 20:00–21:59），状态 `active`（API 核对过）。控制台后台的安全 agent 自检也已是 15 分钟（线上 `intervalMs`=900000）。Minimax 侧的定时任务已按用户要求删除 | 三条载体现在同一节奏：服务端保活 15 分钟 / 控制台安全 agent 15 分钟 / GitHub workflow 15 分钟，窗口统一在北京 20:00–22:00（≈60 小时/月）。下一个窗口 2026-12-05 20:00 开始，**窗口内是否真不睡仍需实测** |

巡检要点：
1. Billing 里 `Free instance hours` 超过 **60%** 就该削减保活（没有预警机制）。
2. `curl -sI https://vvechat.onrender.com/ | grep x-render-routing` 出现 `suspend` 就是被挂起了。
3. 服务挂起期间**不要 Delete**（不可逆，会丢环境变量/域名/Rewrite 配置），只 Suspend / Resume。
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
