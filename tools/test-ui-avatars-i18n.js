#!/usr/bin/env node
/* 头像统一 + 中英文切换自检
   ------------------------------------------------------------
   这轮修的几件事，都属于「静默失效」：
     ① 好友申请的头像以前渲染成「?」（字段叫 from_username，
        前端却按 username 取值）
     ② 搜索结果只显示首字母，照片 / 表情头像全丢
     ③ 切语言后，已经打开的头像选择器 / 日常引导 / 动态流
        停在旧语言
     ④ 在「日常」浮层里点会话，聊天区会盖在上面，两层叠着

   用法: node tools/test-ui-avatars-i18n.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = 3021;
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

let pass = 0, fail = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}

async function api(p, opts = {}) {
  const r = await fetch(BASE + p, opts);
  let d = null; try { d = await r.json(); } catch (_) {}
  return { status: r.status, data: d };
}
async function waitHealth(ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(BASE + '/api/health'); if (r.ok) return; } catch (_) {}
    await sleep(400);
  }
  throw new Error('服务没起来');
}
async function register(username, patch) {
  const r = await api('/api/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: 'QaPass123' }),
  });
  assert.equal(r.status, 200, '注册失败: ' + JSON.stringify(r.data));
  const tok = r.data.token;
  if (patch) {
    await api('/api/me', {
      method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
      body: JSON.stringify(patch),
    });
  }
  return tok;
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-avatars-'));
  const dbFile = path.join(tmp, 'app.db');
  const srv = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), DB_FILE: dbFile, JWT_SECRET: 'local-test-secret', KEEPALIVE: '0' },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  srv.stderr.on('data', d => { const s = d.toString(); if (/Error/.test(s)) process.stdout.write('    [server!] ' + s.trim() + '\n'); });

  try {
    await waitHealth();

    await step('好友申请带着头像字段（表情 + 颜色 + 照片）', async () => {
      const newbie = await register('newbie', { avatar_emoji: '🐹' });
      const me = await register('me');
      const sent = await api('/api/friend/request', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + newbie },
        body: JSON.stringify({ toUsername: 'me' }),
      });
      assert.equal(sent.status, 200, JSON.stringify(sent.data));
      const list = await api('/api/friend/requests', { headers: { Authorization: 'Bearer ' + me } });
      assert.equal(list.status, 200);
      const row = (list.data.requests || [])[0];
      assert.ok(row, '没有拿到待处理申请');
      assert.equal(row.from_username, 'newbie');
      assert.equal(row.from_avatar_emoji, '🐹', 'from_avatar_emoji 没回来');
      assert.ok(row.from_avatar_color, 'from_avatar_color 没回来');
    });

    await step('前端：切语言会重画头像格子 / 引导 / 动态流', () => {
      const src = fs.readFileSync(path.join(ROOT, 'frontend/app.js'), 'utf8');
      const setLang = src.slice(src.indexOf('function setLang('), src.indexOf('function setLang(') + 2000);
      assert.ok(setLang.includes('renderApGrid();'), 'setLang 没重画头像格子');
      assert.ok(setLang.includes('renderMomentGuide();'), 'setLang 没重画日常引导');
      assert.ok(setLang.includes('renderMoments();'), 'setLang 没重画动态流');
    });

    await step('前端：搜索结果走统一头像 helper', () => {
      const src = fs.readFileSync(path.join(ROOT, 'frontend/app.js'), 'utf8');
      const seg = src.slice(src.indexOf('async function renderPlusResults('), src.indexOf('async function renderPlusResults(') + 1200);
      assert.ok(seg.includes('avatarInner(u)'), '搜索结果还在用首字母');
      assert.ok(!seg.includes('avatarContent('), '搜索结果还在用旧的头像函数');
    });

    await step('前端：开会话会先收起日常浮层', () => {
      const src = fs.readFileSync(path.join(ROOT, 'frontend/app.js'), 'utf8');
      const seg = src.slice(src.indexOf('async function openChat('), src.indexOf('async function openChat(') + 1200);
      assert.ok(seg.includes('closeMoments();'), 'openChat 没关日常浮层');
    });

  } finally {
    srv.kill('SIGTERM');
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  }

  console.log(`\n${pass} 通过 / ${fail} 失败`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });