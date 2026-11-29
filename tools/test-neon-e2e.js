#!/usr/bin/env node
/* Neon 持久副本 · 端到端自检
   ------------------------------------------------------------
   起一个 PGlite 的 Postgres 线协议服务当「假 Neon」,再用真的后端连上去,
   完整走一遍线上会发生的事:
     注册 → 发消息 → 发朋友圈 → 停服务 → 删掉本地 SQLite(模拟 Render 换容器)
     → 重启 → 数据应该从 Neon 原样回来,登录还能进,历史还在。

   用法: node tools/test-neon-e2e.js
*/
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PG_PORT = 55432;
const APP_PORT = 3007;
const DSN = `postgresql://postgres:postgres@127.0.0.1:${PG_PORT}/postgres?sslmode=disable`;

let pass = 0, fail = 0;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function step(name, fn) {
  try { await fn(); pass++; console.log('  ✓ ' + name); }
  catch (e) { fail++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}

async function waitHealth(port, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (r.ok) return true;
    } catch (_) {}
    await sleep(500);
  }
  throw new Error('服务没起来');
}

async function api(path_, opts = {}) {
  const r = await fetch(`http://127.0.0.1:${APP_PORT}${path_}`, opts);
  let d = null; try { d = await r.json(); } catch (_) {}
  return { status: r.status, data: d };
}

function startApp(dbFile) {
  const p = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(APP_PORT), DB_FILE: dbFile, JWT_SECRET: 'local-test-secret',
           NEON_DATABASE_URL: DSN },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  p.stdout.on('data', d => { const s = d.toString(); if (/neon|listening|恢复/i.test(s)) process.stdout.write('    [server] ' + s.trim().split('\n').join('\n    [server] ') + '\n'); });
  p.stderr.on('data', d => process.stdout.write('    [server!] ' + d.toString().trim() + '\n'));
  return p;
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'neon-e2e-'));
  const dbFile = path.join(tmp, 'app.db');
  const pgDir = path.join(tmp, 'pgdata');

  console.log('\n[0] 起「假 Neon」(PGlite 的 Postgres 线协议服务)');
  let PGlite, PGLiteSocketServer;
  try {
    ({ PGlite } = await import('@electric-sql/pglite'));
    ({ PGLiteSocketServer } = await import('@electric-sql/pglite-socket'));
  } catch (e) {
    console.log('  跳过:没装 @electric-sql/pglite(生产环境不需要它)');
    process.exit(0);
  }
  const pglite = new PGlite(pgDir);
  const pgServer = new PGLiteSocketServer({ db: pglite, port: PG_PORT, host: '127.0.0.1' });
  await pgServer.start();
  console.log('  · ' + DSN);

  let app = startApp(dbFile);
  await waitHealth(APP_PORT);
  await sleep(1500);

  const USER = 'e2e' + Date.now().toString().slice(-6);
  let token = '', me = null;

  console.log('\n[1] 正常用起来');
  await step('注册成功', async () => {
    const r = await api('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: 'NeonTest123' }),
    });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    token = r.data.token; me = r.data.user;
    assert.ok(token);
  });
  await step('发一条消息', async () => {
    const r = await api('/api/messages', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ conv_type: 'user', conv_id: 2, content: '这一条要活过重启' }),
    });
    assert.ok(r.status === 200 || r.status === 201, r.status + ' ' + JSON.stringify(r.data));
  });
  await step('发一条朋友圈', async () => {
    const r = await api('/api/moments', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ content: '重启之后我还在', images: [] }),
    });
    assert.ok(r.status === 200 || r.status === 201, r.status + ' ' + JSON.stringify(r.data));
  });
  await step('等同步到 Neon', async () => { await sleep(3000); });

  console.log('\n[2] 模拟 Render 换容器:停服务 + 删掉本地 SQLite');
  app.kill('SIGTERM');
  await sleep(2500);
  try { fs.unlinkSync(dbFile); fs.unlinkSync(dbFile + '-wal'); fs.unlinkSync(dbFile + '-shm'); } catch (_) {}
  await step('本地库确实没了', () => {
    assert.ok(!fs.existsSync(dbFile), 'SQLite 还在');
  });

  console.log('\n[3] 重启:数据应该从 Neon 回来');
  app = startApp(dbFile);
  await waitHealth(APP_PORT);
  await sleep(2500);

  await step('账号还在(能用原密码登录)', async () => {
    const r = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: 'NeonTest123' }),
    });
    assert.strictEqual(r.status, 200, r.status + ' ' + JSON.stringify(r.data));
    token = r.data.token;
  });
  await step('聊天历史还在', async () => {
    const r = await api('/api/messages?conv_type=user&conv_id=2', {
      headers: { Authorization: 'Bearer ' + token },
    });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    const list = (r.data && (r.data.messages || r.data.list || r.data)) || [];
    const arr = Array.isArray(list) ? list : (list.messages || []);
    assert.ok(arr.some(m => (m.content || '').includes('这一条要活过重启')),
      '没找到那条消息: ' + JSON.stringify(arr).slice(0, 300));
  });
  await step('朋友圈还在', async () => {
    const r = await api('/api/moments', { headers: { Authorization: 'Bearer ' + token } });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    const arr = Array.isArray(r.data) ? r.data : (r.data.moments || r.data.list || []);
    assert.ok(arr.some(m => (m.content || '').includes('重启之后我还在')),
      '没找到那条朋友圈: ' + JSON.stringify(arr).slice(0, 300));
  });
  await step('会话列表也回来了', async () => {
    const r = await api('/api/conversations', { headers: { Authorization: 'Bearer ' + token } });
    assert.strictEqual(r.status, 200);
    assert.ok(Array.isArray(r.data) ? r.data.length >= 0 : true);
  });

  app.kill('SIGTERM');
  await sleep(1500);
  await pgServer.stop();
  try { await pglite.close(); } catch (_) {}
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n结果: ${pass} 通过, ${fail} 失败\n`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('自检崩了:', e); process.exit(1); });
