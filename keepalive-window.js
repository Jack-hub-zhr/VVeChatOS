/* 保活时段判断（纯函数，方便写自检）
   ------------------------------------------------------------
   Render 免费层每个 workspace 每月只有 750 个实例小时，单个服务 24/7 常驻
   就要 730 小时（97%）。所以保活必须能限制在真正需要的时段里跑，
   否则额度月中就烧光，服务被挂起（503 x-render-routing: suspend）而且不会自愈。

   用法：KEEPALIVE_WINDOW=9-23 表示「北京时间 9 点到 23 点之间才 ping」。
   跨零点写 22-6。留空 = 不限制（但那样就要按 24/7 常驻算账）。
*/
'use strict';

const BEIJING_OFFSET_HOURS = 8;   // Render 容器是 UTC，账和人都按北京时间算

// 当前时刻是否落在保活窗口内。
// 窗口写坏了（比如 "abc"、"25-9"）就当作不限制 —— 总比静默不 ping 强。
// "0-24" 表示一整天；"9-9" 是空窗口（永远不 ping）；"22-6" 是跨零点。
function inKeepaliveWindow(window, date) {
  if (!window) return true;
  const m = /^\s*(\d{1,2})\s*-\s*(\d{1,2})\s*$/.exec(String(window));
  if (!m) return true;
  const from = Number(m[1]);
  const to = Number(m[2]);
  if (!(from >= 0 && from <= 24 && to >= 0 && to <= 24)) return true;
  const hour = (date.getUTCHours() + BEIJING_OFFSET_HOURS) % 24;
  // from <= to 是同一天内的区间；from > to 是跨零点的（比如 22-6）。
  return from <= to ? (hour >= from && hour < to) : (hour >= from || hour < to);
}

// 默认值放这儿(而不是散在 server.js 里),好让自检能直接断言真实取值。
//   intervalMs 15 分钟 —— Render 免费层 15 分钟没人访问就停容器,再密也只是多烧请求
//   window     北京时间 20:00-22:00 —— 每天 2 小时 ≈ 60 小时/月,占 750 小时额度的 8%
module.exports = {
  inKeepaliveWindow,
  BEIJING_OFFSET_HOURS,
  KEEPALIVE_DEFAULTS: {
    intervalMs: 15 * 60 * 1000,
    window: '20-22',
  },
};
