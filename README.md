# VVeChat OS 1.0.0

单服务实时聊天：Express + Socket.io + SQLite，前端与 API 同源。

```
server.js            Express + Socket.io + better-sqlite3 + JWT（API + 静态托管）
keepalive.js         独立保活程序（server.js 内也有一份）
frontend/            主界面
  index.html  style.css  app.js  assets/
control/             管理控制台（/control）
  index.html  style.css  app.js  config.js
```

## 部署（Render）

| 字段 | 值 |
|---|---|
| Root Directory | *(留空)* |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Instance Type | Free |

### 环境变量

| Key | Value | 说明 |
|---|---|---|
| `NODE_VERSION` | `18` | better-sqlite3 11.x 只有 Node 18 有预编译包 |
| `JWT_SECRET` | *随机长字符串* | **必填**：令牌签名 + 密码 pepper 的密钥。生产环境不设的话控制台会红字提示 |

> ⚠️ **不挂持久磁盘 = 数据每次部署清零。** Render Free 的容器目录是临时的，
> 每次重新部署都会重建，`vvechat.db` 和 `uploads/` 会一起没。
> 挂盘步骤见下面「持久磁盘（重要）」；挂好后把 `DB_FILE` 和 `UPLOAD_DIR`
> 都指到 `/var/data` 下面。控制台的「部署与数据」板块会显示当前实际路径 ——
> 如果那里写的还是 `/opt/render/project/src/...`，就说明盘还没挂上。
| `DB_FILE` | `/var/data/vvechat.db` | **挂持久磁盘后填**，否则每次部署数据清空（容器目录会被重建）|
| `UPLOAD_DIR` | `/var/data/uploads` | 聊天里传的文件放在哪。跟 DB_FILE 一样，**不指到盘上就会随部署丢失** |
| `KEEPALIVE_INTERVAL_MS` | `600000` | 保活间隔，代码里下限 10 分钟（15 分钟会踩在 Render 空闲阈值上，容器照样睡） |
| `KEEPALIVE` | *(留空)* | 保活总闸：**默认武装**，要关得显式设 `off`（`0`/`1`/`false` 都按「开」处理 —— 12-06 改，免得一个遗留的 `KEEPALIVE=0` 一直把保活按死） |
| `KEEPALIVE_WINDOW` | `20-22` | 保活回落时段，如 `9-23`（北京时间）；跨零点写 `22-6`。**本周期（到 2027-01-01）内实际是 24/7 全天候**，过了周期末才回落到这个窗口 |
| `ALLOW_ORIGIN` | *(留空)* | 仅开发时放开跨域 |

### Qwen 中转（免费源）

#### 现在跑的是什么

AI 面板接的**全部是通义千问（Qwen）模型**，走多家免费额度自动回退。
浏览器端永远拿不到 key，所有请求都从服务端转发（`/api/ai/chat`，NDJSON 流式）。

| 模型 | 源 | 需要密钥 | 思考 | 搜索 |
|---|---|---|---|---|
| `Qwen3.6 27B` | OVH 公共端点 | ❌ 匿名 | 自带 | 服务端检索 |
| `Qwen3.5 9B` | OVH 公共端点 | ❌ 匿名 | 自带 | 服务端检索 |
| `Qwen3.5 397B-A17B` | OVH 公共端点 | ❌ 匿名 | 自带 | 服务端检索 |
| `Qwen3 8B` | SiliconFlow | ✅ 免费 key | 可开关 | 服务端检索 |
| `Qwen2.5 72B` | SiliconFlow | ✅ 免费 key | — | 服务端检索 |
| `Qwen3.5 27B` / `35B-A3B` | 魔搭 ModelScope | ✅ 免费 token | — | 服务端检索 |
| `Qwen3 32B` | Groq | ✅ 免费 key | — | 服务端检索 |
| `Qwen3 235B` | Cerebras | ✅ 免费 key | — | 服务端检索 |
| `Qwen3 235B` / `Qwen3-Max` | 阿里百炼 | ✅ 免费 key | **分档** | **官方联网** |
| `Qwen-Plus` / `Qwen-Turbo` / `Qwen-Flash` | 阿里百炼 | ✅ 免费 key | — | **官方联网** |

**所以：装完就能用，一行配置都不需要** —— OVH 的公共端点匿名可答。
面板顶部会**如实显示当前回答问题的模型名**，不会拿别的模型冒充。

#### 面板里有什么

模型下拉只列 **OVH 公共端点**的三个 Qwen 模型（免密钥，开箱即用）：

| 模型 | 说明 |
|---|---|
| `Qwen3.6 27B` | 默认，通用均衡 |
| `Qwen3.5 9B` | 最快的一档 |
| `Qwen3.5 397B-A17B` | MoE 大模型 |

工具栏三个开关：

- **深度思考**：OVH 的模型自带思考、无法关闭，按钮常亮并说明原因
- **思考档位**：低 / 中 / 高 —— 只对接受 `thinking_budget` 的模型（百炼 Qwen3）有效
- **搜索**：先联网查资料再回答。百炼走官方 `enable_search`，其余由服务端检索（DDG / Bing 多引擎回退，可另配 Tavily 提升质量）

#### 想换更快的模型？

**管理员可以在 AI 面板里直接粘密钥**（AI 页 →「接入免费模型密钥」）。
密钥写进数据库，**粘上就生效，不用重新部署**；Cloudflare 还要额外填一个账号 ID。

想换环境变量配置也行（Render → Service → Environment，优先级高于界面配置）：

| Key | 说明 |
|---|---|
| `RELAY_SILICONFLOW_KEY` | SiliconFlow，`Qwen/Qwen3-8B` 永久免费 |
| `RELAY_MODELSCOPE_KEY` | 魔搭 ModelScope 免费推理（额度每天自动刷新） |
| `RELAY_GROQ_KEY` | Groq，`qwen3-32b` 极快，14400 次/天 |
| `RELAY_CEREBRAS_KEY` | Cerebras，约 2600 tok/s，100 万 token/天 |
| `RELAY_ZHIPU_KEY` | 智谱 GLM，GLM-4.7-Flash 等免费模型长期可用 |
| `RELAY_QINIU_KEY` | 七牛云 Conatus，每日 1 亿 Token（北京时间 00:00 重置） |
| `CLOUDFLARE_API_KEY` + `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Workers AI，每天 10000 Neurons |
| `RELAY_NVIDIA_KEY` | NVIDIA NIM，注册送 1000 credits |
| `RELAY_OPENROUTER_KEY` | OpenRouter 免费模型，每天 50 次 |
| `DASHSCOPE_API_KEY` | 阿里百炼官方（联网搜索 + 思考档位） |
| `TAVILY_API_KEY` | 搜索质量增强（可选） |

拿到 key 的地方：<https://cloud.siliconflow.cn>、<https://modelscope.cn>、
<https://console.groq.com/keys>、<https://cloud.cerebras.ai>、<https://open.bigmodel.cn>、
<https://portal.qiniu.com>、<https://dash.cloudflare.com>、<https://build.nvidia.com>、
<https://openrouter.ai>、<https://bailian.console.aliyun.com>

某个源的额度用完了不用管 —— 服务端会把它冷却掉，自动换下一个能用的源。

密钥也可以由管理员直接调 `POST /api/ai/config`（`{"source":"siliconflow","key":"..."}`）写进数据库。
Cloudflare 的账号 ID 用 `{"source":"cloudflare:account_id","key":"..."}` 单独存。

- 前端回答按 **每字符 0.1 秒** 逐字输出
- 上游回传 `reasoning` / `reasoning_content` 时把思考过程单独放进「思考过程」卡片
- 等待首个 token 时显示一行「正在思考…」
- `GET /api/ai/status` 查询模型清单与可用状态（不泄露 key），`POST /api/ai/config` 保存（仅管理员）

环境变量方式也支持（优先级高于界面配置）：见上表的 Key 一列。


### 持久磁盘（重要）

Render → Service → **Disk** → Create Disk
- Name: `vvechat-data`
- Mount Path: `/var/data`
- Size: `1 GB`

不挂磁盘 = 免费实例每次重启都丢数据。

**挂完还得设两个环境变量**（Service → Environment）：

| 变量 | 值 |
|------|-----|
| `DB_FILE` | `/var/data/vvechat.db` |
| `UPLOAD_DIR` | `/var/data/uploads` |

只挂磁盘、不改环境变量没有用 —— 代码默认把库写在仓库目录里
（`/opt/render/project/src/vvechat.db`），那是**容器本地**，每次部署都被
新镜像盖掉，用户、消息、上传文件一起清空。

怎么确认配对了：进控制台「部署与数据」，看「数据库」那一行。
路径在 `/var/data` 开头 = 好了；在 `/opt/render/project/src` = 没配好，
那里会标一条红色「危险」提示。服务启动日志里也会喊一声。

## 控制台

同服务访问：`https://vvechat.onrender.com/control`

独立域名：在 Render 新建 Static Site，Root Directory 填 `control`，
Build Command 留空，Publish Directory 填 `.`，域名设为 `vvechat-control`。

登录 `Jack` / `Zhr121005`（仅管理员）。

- **所有用户** — 每个账号旁有红色「注销」，永久删除该账号及其全部消息
- **好友对话** — 列出每段单聊及其中全部消息内容
- **⚠️ 格式化一切信息** — 恢复到初始状态，除基本功能和管理员 Jack 外全部清空

## 权限模型

| 操作 | 谁可以 |
|---|---|
| 加入官方群 | 所有人（注册时自动加入）|
| 建群 / 解散 / 改名 / 拉人 | **已移除** —— 系统只存在一个官方群 |
| 发起好友申请 | 所有人 |
| 删除好友 | 好友本人 |
| 清空群消息 | 仅 Jack |
| 注销账号 / 格式化 | 仅 Jack + **二次验证**（再输一次密码，5 分钟有效）|

## 功能

- 实时单聊（Socket.io）+ 官方群
- 好友申请 / 接受 / 拒绝
- 点任意头像查看资料并加好友
- 消息撤回（2 分钟内，Jack 不限）
- 图片消息（原比例，无气泡框）
- 「对方正在输入中…」
- 撤回/转发/引用/复制 消息操作栏
- 群内一键清空（Jack）
- 删除好友（连带清除双方私聊记录）
- 保活：默认**武装**（每 10 分钟 ping 一次公网地址，本周期内 24/7 常驻），要关得显式设 `KEEPALIVE=0`；周期末自动回落到 `KEEPALIVE_WINDOW=20-22`
- 防火墙：CSP 安全头 + 跨域收紧 + 按 IP 限流（仅统计失败登录）
- **朋友圈（日常）**：封面 + 动态流，可发文字/图片、点赞、评论
- **头像**：注册时或设置里自选（40 个表情 **或** 上传照片），全站头像统一
- **密码分层保护**：普通用户 3 层（bcrypt → HMAC-SHA256 pepper → scrypt），
  管理员 5 层（再多 HMAC-SHA512 + 关键操作二次验证）；pepper 由
  `JWT_SECRET` ⊕ 库里的随机盐派生 —— **整库被拖走也解不开密码**
- 诱导防线：蜜罐字段、弱口令拦截、后台路径探测告警、账号不存在时也跑满
  同样的 KDF（不泄露账号是否存在）
- 在线状态：心跳 + TTL（70 秒无心跳判离线），不再靠 disconnect 事件

---

## 开发工具：unslop 技能

`.claude/skills/unslop/` 是给 AI 编码助手用的 **unslop 技能**（上游 [heydamir/unslop](https://github.com/heydamir/unslop)，CC BY 4.0），已针对 VVeChat 改编。

它用来收拾「一眼 AI」的界面：间距不齐、图标不统一、文案喊话、字号层级乱、动效无意义。**九层红线批注**：spacing → color → icons → copy → type → layout → details → visuals → motion。

改编要点：**液态玻璃、`--accent-grad` 渐变、550C 终端主题、Qwen 发光环、群 emoji 头像都被明确豁免** —— 它们是 VVeChat 的品牌，不是要改掉的毛病。项目地图和豁免清单见 `.claude/skills/unslop/references/vvechat.md`。

```bash
# 截真实界面（登录 → 切主题 → 切屏幕）
node .claude/skills/unslop/scripts/shot-vvechat.mjs --out shots/x.png --screen ai --theme dark --width 1280
node .claude/skills/unslop/scripts/shot-vvechat.mjs --out shots/x.png --screen more --theme 550c --mobile

# 扫一遍前端里上游点名的几类 slop
node tools/slop-scan.js frontend/style.css frontend/liquid-glass.css frontend/boot550c.css
```

目前实测：**28 种字号、35 处文字小于 11px、9 处负字距、4 处 hover scale、3 处动画 width/height**。间距和颜色已经是设计过的（`:root` 里有文档），字号和动效是收益最大的两块。
