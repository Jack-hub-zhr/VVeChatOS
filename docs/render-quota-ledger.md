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
| vvechat | Web Service | 每日 18:00–23:00 窗口内常驻 | ≈ 152 小时 | GitHub Actions 窗口化 workflow（每 10 分钟一次） | 唯一服务，也是唯一可能常驻的服务 |

**常驻预算 = 1 个服务。** workspace 内不允许出现第二个 24/7 常驻的免费 Web Service。

保活一共有两处，都归到上面这一行：

| 载体 | 状态 | 说明 |
|---|---|---|
| `.github/workflows/vvechat-window-keepalive.yml` | **schedule 没触发过** | 文件在仓库里，但 GitHub 只跑过一次手动触发（2026-12-01 17:58）。GitHub 对 10 分钟级高频调度会延迟甚至丢弃，别指望它准点 |
| `server.js` 内置保活 | **默认关闭** | 要开得显式设 `KEEPALIVE=1`，否则不武装（日志会打「未开启」） |
| **cron-job.org（站外）** | **需本人暂停** | 用户在 cron-job.org 上建的外部保活任务。Agent 没有它的账号/接入，只能由本人暂停（登录 → 我的定时任务 → 暂停）。**在它停之前，它 ping 一次就等于把服务叫醒一次。** |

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

所以现在：**保活默认关闭**（`server.js` 里 `KEEPALIVE` 不为 `1` 就不武装，日志会打
`[keepalive] 未开启`）。要开必须显式打开，并且给出时段：

| 环境变量 | 作用 | 默认 |
|---|---|---|
| `KEEPALIVE` | 总闸。`1` 才开，其余一律关 | **关** |
| `KEEPALIVE_WINDOW` | 时段，如 `9-23`（北京时间）；跨零点写 `22-6`；`0-24`=一整天 | 无限制 |
| `KEEPALIVE_INTERVAL_MS` | ping 间隔，代码里**下限 10 分钟**（5 分钟只是多烧请求，不省额度） | 600000 |

窗口判断是纯函数 `keepalive-window.js`，自检：`node tools/test-keepalive-window.js`。

> 额度值要看 Dashboard → `Jack's Workspace` → Workspace Settings → **Billing** 的
> `Free instance hours`。这一项需要用户本人登录查看，Agent 不碰凭据。

## 四、巡检记录（每周一次）

| 日期 | Free instance hours | 服务状态 | 结论 |
|---|---|---|---|
| 2026-11-29 | 未读（用户未提供） | 503 `x-render-routing: suspend` | 推断为额度耗尽：保活每 5 分钟 ping，24/7 常驻 |
| 2026-12-01 17:56 | 未读（用户未提供） | 恢复 200 | 用户补了窗口化 workflow（18:00–23:00），服务端保活改为默认关闭 |

巡检要点：
1. Billing 里 `Free instance hours` 超过 **60%** 就该削减保活（没有预警机制）。
2. `curl -sI https://vvechat.onrender.com/ | grep x-render-routing` 出现 `suspend` 就是被挂起了。
3. 服务挂起期间**不要 Delete**（不可逆，会丢环境变量/域名/Rewrite 配置），只 Suspend / Resume。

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
