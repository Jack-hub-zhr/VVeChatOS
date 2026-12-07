#!/usr/bin/env node
/* 思考过程分段自检
   ------------------------------------------------------------
   有些免费源没有独立的 reasoning 通道，只能让模型自己把推理写在
   正文前面（### THINKING / ### ANSWER），服务端再把两段拆开。
   拆错了就会出两种事故：思考混进正文，或者正文被吞掉。
   所以这里把各种流法都过一遍。

   跑法：node tools/test-reasoning-split.js
*/
'use strict';

const assert = require('assert');
const { makeSectionSplitter } = require('../reasoning-split.js');

let pass = 0, fail = 0;
function step(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}

// 把一串分片喂进去，收集思考段和正文段。
function run(chunks) {
  const think = [], answer = [];
  const s = makeSectionSplitter((t) => think.push(t), (t) => answer.push(t));
  for (const c of chunks) s.push(c);
  s.flush();
  return { think: think.join(''), answer: answer.join('') };
}

step('正常两段：思考进思考通道，正文进正文通道', () => {
  const r = run(['### THINKING\n先算 17×23。\n### ANSWER\n等于 391。']);
  assert.equal(r.think, '先算 17×23。');
  assert.equal(r.answer, '\n等于 391。');
});

step('标记被切在两半也能拼回来', () => {
  const r = run(['### THIN', 'KING\n想法。\n### ANS', 'WER\n答案。']);
  assert.equal(r.think, '想法。');
  assert.equal(r.answer, '\n答案。');
});

step('模型不写标记 —— 整段当正文，思考通道是空的', () => {
  const r = run(['就是 391。']);
  assert.equal(r.think, '');
  assert.equal(r.answer, '就是 391。');
});

step('只写了 THINKING 没写 ANSWER —— 残句不能被吞掉', () => {
  const r = run(['### THINKING\n想到一半']);
  assert.ok(r.answer.length > 0, '正文被吞了');
  assert.ok(!r.answer.includes('### THINKING'), '标记没去掉：' + r.answer);
});

step('标记前的前缀（空行等）不算思考', () => {
  const r = run(['\n\n### THINKING\n想法。\n### ANSWER\n答案。']);
  assert.equal(r.think, '想法。');
  assert.ok(!r.answer.includes('THINKING'), '正文里混进了标记');
});

step('标记前面有正文 —— 不硬拆，整段当正文（一个字都不丢）', () => {
  const pre = 'x'.repeat(400);
  const r = run([pre + '### THINKING\n想法。\n### ANSWER\n答案。']);
  assert.ok(r.answer.includes(pre), '正文丢了开头那段');
  assert.ok(r.answer.includes('想法。'), '思考那段也没了');
  assert.equal(r.think, '', '不该硬拆出思考段');
});

step('正文里出现 THINKING 字样但不是标记 —— 不拆', () => {
  const r = run(['我们讨论一下 ### THINKING 这个词的意思。']);
  assert.equal(r.think, '');
  assert.ok(r.answer.includes('### THINKING'));
});

console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
