#!/usr/bin/env node
/* 保活窗口逻辑自检
   ------------------------------------------------------------
   保活是免费层额度被烧光的头号原因,所以窗口判断必须靠谱:
   写错一个边界,可能变成「永远不 ping」(服务意外老睡)或者「永远 ping」(额度照烧)。

   用法: node tools/test-keepalive-window.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const {
  inKeepaliveWindow, keepaliveActive, keepaliveEnabled, FULL_UNTIL_UTC, KEEPALIVE_DEFAULTS,
} = require('../keepalive-window.js');

let pass = 0, fail = 0;
function step(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}

// 北京时间 h 点 = UTC (h-8) 点
function at(h) {
  return new Date(Date.UTC(2026, 0, 15, ((h - 8) % 24 + 24) % 24, 30));
}
// 任意日期的北京时间 h 点
function atOn(y, mo, d, h) {
  return new Date(Date.UTC(y, mo, d, ((h - 8) % 24 + 24) % 24, 30));
}

console.log('\n[1] 不设窗口 = 不限制');
step('任何时刻都在窗口内', () => {
  for (let h = 0; h < 24; h++) {
    assert.ok(inKeepaliveWindow('', at(h)), '小时 ' + h);
    assert.ok(inKeepaliveWindow(undefined, at(h)), '小时 ' + h);
  }
});

console.log('\n[2] 同一天内的区间 9-23');
step('9 点进,8 点不进,23 点不进', () => {
  assert.strictEqual(inKeepaliveWindow('9-23', at(9)), true);
  assert.strictEqual(inKeepaliveWindow('9-23', at(15)), true);
  assert.strictEqual(inKeepaliveWindow('9-23', at(22)), true);
  assert.strictEqual(inKeepaliveWindow('9-23', at(23)), false);
  assert.strictEqual(inKeepaliveWindow('9-23', at(8)), false);
  assert.strictEqual(inKeepaliveWindow('9-23', at(0)), false);
});

console.log('\n[3] 跨零点 22-6');
step('深夜和凌晨都算在窗口内', () => {
  assert.strictEqual(inKeepaliveWindow('22-6', at(23)), true);
  assert.strictEqual(inKeepaliveWindow('22-6', at(2)), true);
  assert.strictEqual(inKeepaliveWindow('22-6', at(5)), true);
  assert.strictEqual(inKeepaliveWindow('22-6', at(6)), false);
  assert.strictEqual(inKeepaliveWindow('22-6', at(12)), false);
  assert.strictEqual(inKeepaliveWindow('22-6', at(21)), false);
});

console.log('\n[4] 边界写法');
step('0-24 = 一整天', () => {
  for (let h = 0; h < 24; h++) assert.ok(inKeepaliveWindow('0-24', at(h)), '小时 ' + h);
});
step('9-9 = 空窗口(永远不 ping)', () => {
  for (let h = 0; h < 24; h++) assert.strictEqual(inKeepaliveWindow('9-9', at(h)), false, '小时 ' + h);
});
step('写坏了就不限制(宁可多 ping,别静默不响)', () => {
  assert.strictEqual(inKeepaliveWindow('abc', at(3)), true);
  assert.strictEqual(inKeepaliveWindow('25-9', at(3)), true);
  assert.strictEqual(inKeepaliveWindow('9', at(3)), true);
});
step('空格认得,负号当写坏了处理', () => {
  assert.strictEqual(inKeepaliveWindow(' 9 - 23 ', at(10)), true);
  assert.strictEqual(inKeepaliveWindow('-3-2', at(1)), true);   // 解析不了 → 不限制
});

console.log('\n[5] 2026-12-04 定的服务端默认值');
step('默认间隔 15 分钟 → 改 10 分钟(15 分钟卡在 Render 空闲阈值上会踩线睡掉)', () => {
  assert.strictEqual(KEEPALIVE_DEFAULTS.intervalMs, 10 * 60 * 1000);
  // 必须严格小于 Render 的 15 分钟空闲阈值,否则容器照样被停。
  assert.ok(KEEPALIVE_DEFAULTS.intervalMs < 15 * 60 * 1000, '间隔必须 < 15 分钟');
});
step('回落窗口仍是 20-22 = 每天 2 小时 ≈ 60 小时/月（周期末之后的省额度模式）', () => {
  assert.strictEqual(KEEPALIVE_DEFAULTS.window, '20-22');
  const hours = [];
  for (let h = 0; h < 24; h++) if (inKeepaliveWindow(KEEPALIVE_DEFAULTS.window, at(h))) hours.push(h);
  assert.deepStrictEqual(hours, [20, 21], '窗口不是 20 点和 21 点：' + JSON.stringify(hours));
  const monthly = hours.length * 30;
  assert.ok(monthly <= 600, '每月 ' + monthly + ' 小时，超过账本里的 600 小时上限');
});
step('server.js 用的是这套默认值（不是又抄了一份字面量）', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.ok(src.includes('KEEPALIVE_DEFAULTS.intervalMs'), 'server.js 没引用默认间隔');
  assert.ok(src.includes('KEEPALIVE_DEFAULTS.window'), 'server.js 没引用默认窗口');
});
step('总闸：默认武装（不设任何环境变量也开着）', () => {
  assert.strictEqual(keepaliveEnabled(undefined), true);
  assert.strictEqual(keepaliveEnabled(''), true);
});

console.log('\n[6] 2026-12-06 定的 24/7 全天候（只留 VVeChat）');
step('本周期末之前：任何时刻都 ping（24/7）', () => {
  for (let h = 0; h < 24; h++) {
    assert.ok(keepaliveActive('20-22', atOn(2026, 11, 15, h)), '小时 ' + h + ' 应该在 24/7 期内');
  }
});
step('本周期末之后：回落到 20-22 窗口（1 月整月 24/7 必定爆额度）', () => {
  assert.strictEqual(keepaliveActive('20-22', atOn(2027, 0, 2, 12)), false);
  assert.strictEqual(keepaliveActive('20-22', atOn(2027, 0, 2, 20)), true);
  assert.strictEqual(keepaliveActive('20-22', atOn(2027, 0, 2, 21)), true);
  assert.strictEqual(keepaliveActive('20-22', atOn(2027, 0, 2, 23)), false);
});
step('截止点 = 2027-01-01 00:00 UTC（北京 08:00 额度重置那一刻）', () => {
  assert.strictEqual(FULL_UNTIL_UTC, Date.UTC(2027, 0, 1, 0, 0));
  // 12-31 24:00 UTC 之前都算 24/7 期
  assert.ok(keepaliveActive('20-22', new Date(Date.UTC(2026, 11, 31, 23, 59))), '12-31 最后一分钟应该还在 24/7 期内');
});
step('keepalive.js（sidecar）跟 server.js 用同一个判断函数', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'keepalive.js'), 'utf8');
  assert.ok(src.includes('keepaliveActive'), 'keepalive.js 还在用旧的 inKeepaliveWindow');
  assert.ok(src.includes('KEEPALIVE_DEFAULTS'), 'keepalive.js 没引用默认值');
});

console.log('\n[7] 2026-12-06 改的总闸语义（Render 上遗留 KEEPALIVE=0 把保活按死）');
step('遗留的 KEEPALIVE=0 现在按「开」处理（不再把保活按死）', () => {
  assert.strictEqual(keepaliveEnabled('0'), true);
  assert.strictEqual(keepaliveEnabled('1'), true);
  assert.strictEqual(keepaliveEnabled('false'), true);
  assert.strictEqual(keepaliveEnabled(''), true);
  assert.strictEqual(keepaliveEnabled(undefined), true);
});
step('只有显式 off/disabled 才关', () => {
  assert.strictEqual(keepaliveEnabled('off'), false);
  assert.strictEqual(keepaliveEnabled('OFF'), false);
  assert.strictEqual(keepaliveEnabled('disabled'), false);
  assert.strictEqual(keepaliveEnabled(' disable '), false);
  assert.strictEqual(keepaliveEnabled('', '1'), false);
  assert.strictEqual(keepaliveEnabled('', 'true'), false);
  assert.strictEqual(keepaliveEnabled('', '0'), true, 'KEEPALIVE_DISABLED=0 不该关');
});
step('server.js 用的是 keepaliveEnabled（不是又抄了一份正则）', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.ok(src.includes('keepaliveEnabled(process.env.KEEPALIVE'), 'server.js 没引用 keepaliveEnabled');
});

console.log(`\n结果: ${pass} 通过, ${fail} 失败\n`);
process.exit(fail ? 1 : 0);
