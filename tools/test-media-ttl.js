#!/usr/bin/env node
/* 20 天媒体清理自检
   ------------------------------------------------------------
   起一个临时实例 → 塞进「30 天前」和「昨天」两批数据 →
   重启（清理在启动时跑一次）→ 复查。

   期望：
     · 30 天前的 image / file 消息没了
     · 30 天前的 files 行没了、磁盘文件也没了
     · 30 天前的 moment：配图清空，正文/评论/点赞还在
     · 昨天的东西全在

   用法：node tools/test-media-ttl.js
*/
'use strict';

const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const DB = '/tmp/ttl-test.db';
const UPLOADS = '/tmp/ttl-uploads';
const PORT = 3300 + Math.floor(Math.random() * 400);
const PY_SEED = path.join(__dirname, 'ttl-seed.py');
const PY_CHECK = path.join(__dirname, 'ttl-check.py');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function startServer() {
  const p = spawn('node', ['server.js'], {
    cwd: ROOT,
    env: Object.assign({}, process.env, {
      PORT: String(PORT), DB_FILE: DB, UPLOAD_DIR: UPLOADS, KEEPALIVE: 'off',
    }),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  p.stdout.on('data', d => { if (process.env.VERBOSE) process.stdout.write(d); });
  p.stderr.on('data', d => { if (process.env.VERBOSE) process.stderr.write(d); });
  return p;
}

// 等服务器起来 —— 同时盯着进程：它要是自己退了（端口被占、崩了），
// 就直接报错，别拿别的进程的健康检查当自己的。
async function waitUp(srv) {
  for (let i = 0; i < 80; i++) {
    if (srv && srv.exitCode !== null) {
      throw new Error('服务器进程退了（exit ' + srv.exitCode + '）—— 端口 ' + PORT + ' 可能被别人占着');
    }
    try {
      const r = await fetch('http://127.0.0.1:' + PORT + '/api/health');
      if (r.ok) return true;
    } catch (_) {}
    await sleep(300);
  }
  return false;
}

const py = (script, ...args) =>
  execFileSync('python3', [script, ...args], { encoding: 'utf8' }).trim();

async function main() {
  let pass = 0, fail = 0;
  async function step(name, fn) {
    try { await fn(); pass++; console.log('  \u2713 ' + name); }
    catch (e) { fail++; console.log('  \u2717 ' + name + '\n      ' + (e && e.message)); }
  }

  for (const f of [DB, DB + '-wal', DB + '-shm']) { try { fs.unlinkSync(f); } catch (_) {} }
  try { fs.rmSync(UPLOADS, { recursive: true, force: true }); } catch (_) {}
  fs.mkdirSync(UPLOADS, { recursive: true });

  console.log('20 天媒体清理自检');
  let srv = startServer();
  if (!await waitUp(srv)) { console.error('服务没起来'); process.exit(1); }

  const old = Date.now() - 30 * 24 * 3600 * 1000;
  const fresh = Date.now() - 24 * 3600 * 1000;
  py(PY_SEED, DB, String(old), String(fresh));
  fs.writeFileSync(path.join(UPLOADS, 'oldfile.bin'), 'old');

  // 重启 —— 清理在启动时跑一次
  srv.kill('SIGKILL');
  await sleep(1500);
  srv = startServer();
  if (!await waitUp(srv)) { console.error('重启后服务没起来'); process.exit(1); }

  const st = JSON.parse(py(PY_CHECK, DB));
  console.log('\n[清理结果]');
  await step('30 天前的 image / file 消息被删了', async () => {
    assert.equal(st.old_media_msgs, 0, '还剩 ' + st.old_media_msgs + ' 条');
  });
  await step('昨天的图片消息还在', async () => {
    assert.equal(st.fresh_img_msgs, 1, '不见了');
  });
  await step('30 天前的 files 行被删了', async () => {
    assert.equal(st.old_files, 0, '还剩 ' + st.old_files);
  });
  await step('磁盘上的文件本体也删了', async () => {
    assert.ok(!fs.existsSync(path.join(UPLOADS, 'oldfile.bin')), '文件还在磁盘上');
  });
  await step('昨天的 files 行还在', async () => {
    assert.equal(st.new_files, 1, '不见了');
  });
  await step('30 天前的 moment：配图清空，正文/评论/点赞还在', async () => {
    assert.ok(st.old_moment, '老动态整条没了');
    const [content, images, likes, comments] = st.old_moment;
    assert.equal(images, '[]', '配图没清空：' + images);
    assert.equal(content, '老动态', '正文被动过');
    assert.ok(likes && likes !== '[]', '点赞被动过：' + likes);
    assert.ok(comments && comments !== '[]', '评论被动过：' + comments);
  });
  await step('昨天的 moment 原样保留', async () => {
    assert.ok(st.fresh_moment_images && st.fresh_moment_images !== '[]', '昨天的配图被清了');
  });
  await step('30 天前的朋友圈封面被清空', async () => {
    assert.equal(st.cover, '', '封面没清空');
  });

  srv.kill('SIGKILL');
  await sleep(500);
  for (const f of [DB, DB + '-wal', DB + '-shm']) { try { fs.unlinkSync(f); } catch (_) {} }
  try { fs.rmSync(UPLOADS, { recursive: true, force: true }); } catch (_) {}

  console.log('\n结果：' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('CRASH', e && e.stack); process.exit(1); });
