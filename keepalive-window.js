/* 保活时段判断（纯函数，方便写自检）
   ------------------------------------------------------------
   Render 免费层每个 workspace 每月只有 750 个实例小时，单个服务 24/7 常驻
   就要 744 小时（99%）。所以保活必须能限制在真正需要的时段里跑，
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

// 本周期（2026-12）的临时措施：额度还够，就让保活全程开着。
//   本周期 = 12-01 00:00 UTC ~ 12-31 24:00 UTC（北京 12-31 08:00 额度重置）。
//   12-06 停掉另外两个服务（hbd-intelligent-lstm / forgecrew-studio）的保活之后，
//   本 workspace 只剩 VVeChat 常驻：12 月单服务 24/7 ≈ 744h < 750h ——
//   前提是别的服务保持休眠，一个都不能醒着。
//   过了重置自动回到窗口 20-22 —— 否则每个月整月 24/7 都贴着 750 的顶。
// shortcut: 截止日写死在这儿；想再长时间保活就把 FULL_UNTIL_UTC 往后挪，并重算那笔账。
const FULL_UNTIL_UTC = Date.UTC(2027, 0, 1, 0, 0);   // = 2027-01-01 00:00 UTC = 北京 2027-01-01 08:00（额度重置那一刻）

// 保活总闸：只有显式写 off / disabled 才关。
//   2026-12-06 改：旧版把 KEEPALIVE=0 当成「关」,而 Render 环境里那个 0 是
//   12-01 为了省额度手动设的,后来默认值改成「默认武装」时忘了删 ——
//   它把保活一直按死,这就是「保活程序启动失败」的真凶。
//   现在 0 / 1 / false 这类值一律按「开」处理,免得一个遗留值永远压着保活。
//   想彻底关:Render 环境变量设 KEEPALIVE=off(或 KEEPALIVE_DISABLED=1)。
function keepaliveEnabled(envValue, disabledValue) {
  if (/^(off|disabled|disable)$/i.test(String(envValue || '').trim())) return false;
  if (/^(1|true|yes|on)$/i.test(String(disabledValue || '').trim())) return false;
  return true;
}

// 实际要不要 ping：本周期末之前全程开，之后回到配置的窗口。
function keepaliveActive(window, date) {
  if (!date) return true;
  if (date.getTime() < FULL_UNTIL_UTC) return true;
  return inKeepaliveWindow(window, date);
}

// 默认值放这儿(而不是散在 server.js 里),好让自检能直接断言真实取值。
//   intervalMs 10 分钟 —— Render 空闲 15 分钟就停容器,ping 正好 15 分钟是踩着阈值
//     赛跑(容器照样睡)。10 分钟留 5 分钟余量,多几次 ping 不多烧实例小时。
//   window     北京时间 20:00-22:00 —— 每天 2 小时 ≈ 60 小时/月(本周期末之后回落到它)
module.exports = {
  inKeepaliveWindow,
  keepaliveActive,
  keepaliveEnabled,
  FULL_UNTIL_UTC,
  BEIJING_OFFSET_HOURS,
  KEEPALIVE_DEFAULTS: {
    intervalMs: 10 * 60 * 1000,
    window: '20-22',
  },
};
