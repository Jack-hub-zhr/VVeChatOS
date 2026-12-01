#!/usr/bin/env node
/* 控制台「Jacky Bot 对话记录」正文接口自检
   ------------------------------------------------------------
   这个接口会把聊天正文发给管理员 —— 权限漏了就是隐私事故，
   所以要盯住三件事：
     ① 只有管理员能拿到正文
     ② 正文里「谁说的」标得对（用户 / Jacky Bot 不串）
     ③ 图片、文件不把 base64 带出来

   用法: node tools/test-control-jacky-messages.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const Database = require('better-sqlite3');

const ROOT = path.join(__dirname, '..');
const PORT = 3019;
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

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ctl-jacky-'));
  const dbFile = path.join(tmp, 'app.db');
  const srv = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), DB_FILE: dbFile, JWT_SECRET: 'local-test-secret', KEEPALIVE: '0' },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  srv.stderr.on('data', d => { const s = d.toString(); if (/Error|error/.test(s)) process.stdout.write('    [server!] ' + s.trim() + '\n'); });

  try {
    await waitHealth();

    // 一个普通用户,跟 Jacky Bot 聊两句
    const reg = await api('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'jackyprobe', password: 'Probe12345' }),
    });
    assert.strictEqual(reg.status, 200, JSON.stringify(reg.data));
    const userToken = reg.data.token;
    const userId = reg.data.user.id;

    const db = new Database(dbFile);
    const botId = db.prepare("SELECT id FROM users WHERE username = 'Jacky Bot'").get().id;
    const convId = `u_${Math.min(botId, userId)}_${Math.max(botId, userId)}`;
    const ins = db.prepare(
      'INSERT INTO messages (conv_type, conv_id, sender_id, content, type, meta, reply_to, is_deleted, created_at) VALUES (?,?,?,?,?,?,?,0,?)'
    );
    const t = Date.now();
    ins.run('user', convId, userId, '在吗', 'text', null, null, t);
    ins.run('user', convId, botId, '在的，你说。', 'text', null, null, t + 10);
    ins.run('user', convId, botId, 'DATA:image/png;base64,AAAA', 'image', null, null, t + 20);
    db.close();

    console.log('\n[1] 权限');
    await step('没登录拿不到正文', async () => {
      const r = await api(`/api/control/jacky-messages?peer=${userId}`);
      assert.strictEqual(r.status, 401, r.status + ' ' + JSON.stringify(r.data));
    });
    await step('普通用户拿不到正文', async () => {
      const r = await api(`/api/control/jacky-messages?peer=${botId}`, {
        headers: { Authorization: 'Bearer ' + userToken },
      });
      assert.strictEqual(r.status, 403, r.status + ' ' + JSON.stringify(r.data));
    });

    console.log('\n[2] 管理员能拿到正文');
    let adminToken = '';
    await step('管理员登录', async () => {
      const r = await api('/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Jack', password: 'Zhr121005' }),
      });
      assert.strictEqual(r.status, 200, JSON.stringify(r.data));
      adminToken = r.data.token;
    });
    await step('正文齐全、说话的人标对了', async () => {
      const r = await api(`/api/control/jacky-messages?peer=${userId}`, {
        headers: { Authorization: 'Bearer ' + adminToken },
      });
      assert.strictEqual(r.status, 200, r.status + ' ' + JSON.stringify(r.data));
      const list = r.data.messages || [];
      assert.strictEqual(list.length, 3, '条数不对: ' + JSON.stringify(list));
      assert.strictEqual(list[0].content, '在吗');
      assert.strictEqual(list[0].from_bot, false, '用户那条不该标成 bot');
      assert.strictEqual(list[1].from_bot, true, 'bot 那条没标出来');
      assert.strictEqual(list[1].content, '在的，你说。');
    });
    await step('图片不把 base64 带出来', async () => {
      const r = await api(`/api/control/jacky-messages?peer=${userId}`, {
        headers: { Authorization: 'Bearer ' + adminToken },
      });
      const img = (r.data.messages || []).find(m => m.type === 'image');
      assert.ok(img, '没拿到图片那条');
      assert.ok(!/base64|DATA:/.test(img.content), 'base64 漏出去了: ' + img.content);
      assert.strictEqual(img.content, '[图片]');
    });
    await step('不存在的用户 404', async () => {
      const r = await api('/api/control/jacky-messages?peer=999999', {
        headers: { Authorization: 'Bearer ' + adminToken },
      });
      assert.strictEqual(r.status, 404, r.status + ' ' + JSON.stringify(r.data));
    });
  } finally {
    srv.kill('SIGTERM');
    await sleep(800);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`\n结果: ${pass} 通过, ${fail} 失败\n`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('自检崩了:', e); process.exit(1); });
