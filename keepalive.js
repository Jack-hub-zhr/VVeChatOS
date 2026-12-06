/**
 * VVeChat — keep-alive pinger（sidecar 版）
 *
 * Render 的免费层在 15 分钟没有入站流量时会把实例停掉，Socket.io 断线，
 * 下一个人打开页面要先等 30-60 秒冷启动。
 *
 * 这个进程定时打自己的 /api/health，让容器永远不越过空闲阈值。
 * 只用 node:http，没依赖 —— 可以当 sidecar，也可以跟 server.js 同容器跑。
 *
 *   node keepalive.js
 *
 * 可选环境变量：
 *   KEEPALIVE_URL         默认 Render 上的公网地址（打 localhost 重置不了空闲计时器）
 *   KEEPALIVE_INTERVAL_MS 默认 600000（10 分钟）
 *   KEEPALIVE_WINDOW      默认 20-22（北京时间）；本周期内（到 2027-01-01）自动 24/7
 *
 * 提醒：Render 免费层每个 workspace 每月只有 750 个实例小时，24/7 常驻一个月就是
 * 744 小时 —— 别的服务必须保持休眠，否则额度月中烧光，服务会被直接挂起。
 * 账本见 docs/render-quota-ledger.md。
 */
'use strict';

const http = require('http');
const https = require('https');
const { URL } = require('url');
const { keepaliveActive, KEEPALIVE_DEFAULTS } = require('./keepalive-window.js');

const PORT = process.env.PORT || 10000;
// 保活必须打「公网地址」才有用 —— 打 localhost 重置不了 Render 的空闲计时器。
const TARGET = process.env.KEEPALIVE_URL
  || (process.env.RENDER_EXTERNAL_URL
    || (process.env.RENDER_EXTERNAL_HOSTNAME ? ('https://' + process.env.RENDER_EXTERNAL_HOSTNAME) : '')
    || (process.env.RENDER ? 'https://vvechat.onrender.com' : '')
    || ('http://127.0.0.1:' + PORT));
const INTERVAL = Number(process.env.KEEPALIVE_INTERVAL_MS || KEEPALIVE_DEFAULTS.intervalMs);
const WINDOW = process.env.KEEPALIVE_WINDOW || KEEPALIVE_DEFAULTS.window;

function ping() {
  if (!keepaliveActive(WINDOW, new Date())) {
    console.log(`[keepalive] 窗口外(${WINDOW || '无窗口'}),跳过`);
    return;
  }
  let u;
  try { u = new URL(TARGET); } catch (e) {
    console.error('[keepalive] bad KEEPALIVE_URL:', TARGET);
    return;
  }
  const mod = u.protocol === 'https:' ? https : http;
  const req = mod.request(
    u,
    { method: 'GET', timeout: 15000, headers: { 'User-Agent': 'vvechat-keepalive/1.0' } },
    (res) => {
      res.resume(); // drain
      console.log(`[keepalive] ${new Date().toISOString()} -> ${res.statusCode}`);
    }
  );
  req.on('timeout', () => { req.destroy(new Error('timeout')); });
  req.on('error', (e) => console.error('[keepalive] error:', e.message));
  req.end();
}

console.log(`[keepalive] started — every ${INTERVAL / 1000}s -> ${TARGET}` +
  ` | 窗口 ${WINDOW}(北京时间;本周期内 24/7)`);
// Stagger the first ping so we don't collide with server boot.
setTimeout(ping, 15000);
setInterval(ping, INTERVAL);
