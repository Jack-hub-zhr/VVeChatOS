#!/usr/bin/env node
/* 保活窗口逻辑自检
   ------------------------------------------------------------
   保活是免费层额度被烧光的头号原因,所以窗口判断必须靠谱:
   写错一个边界,可能变成「永远不 ping」(服务意外老睡)或者「永远 ping」(额度照烧)。

   用法: node tools/test-keepalive-window.js
*/
'use strict';

const assert = require('assert');
const { inKeepaliveWindow } = require('../keepalive-window.js');

let pass = 0, fail = 0;
function step(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}

// 北京时间 h 点 = UTC (h-8) 点
function at(h) {
  return new Date(Date.UTC(2026, 0, 15, ((h - 8) % 24 + 24) % 24, 30));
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

console.log(`\n结果: ${pass} 通过, ${fail} 失败\n`);
process.exit(fail ? 1 : 0);
