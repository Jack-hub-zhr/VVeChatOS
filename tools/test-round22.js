#!/usr/bin/env node
/* 第 22 轮自检 —— 新消息弹窗的两段状态
   ------------------------------------------------------------
   1) 未展开（顶上滑下来的横幅、还有自动弹的小窗）：5 秒后自己收回去
   2) 展开（用户点了横幅打开的聊天小窗）：不再自动收起，一直显示到用户关掉它

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     PORT=3000 DB_FILE=/tmp/r22.db node server.js
     node tools/test-round22.js
   线上：BASE=https://vvechat.onrender.com node tools/test-round22.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const SHOTS = '/workspace/shots/round22';
fs.mkdirSync(SHOTS, { recursive: true });
const SUF = String(Date.now()).slice(-6);
const A = 'r22a' + SUF;
const B = 'r22b' + SUF;
const PASS = 'R22Pass123';

let pass = 0, fail = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('  \u2713 ' + name); }
  catch (e) { fail++; console.log('  \u2717 ' + name + '\n      ' + (e && e.message)); }
}
async function api(p, opts = {}) {
  const r = await fetch(BASE + p, opts);
  let d = null; try { d = await r.json(); } catch (_) {}
  return { status: r.status, data: d };
}
function jb(o) { return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }; }
function jh(token) { return { headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token } }; }

const POPUP_STATE = "(function(){var b=document.querySelector('#msg-popup'); var c=document.querySelector('#msg-popup-count'); var pr=document.querySelector('#msg-popup-progress'); var h=document.querySelector('#msg-popup-hint'); return {open: !!(b&&!b.classList.contains('hidden')), sticky: !!(b&&b.classList.contains('sticky')), count: c?getComputedStyle(c).display:'none', progress: pr?getComputedStyle(pr).display:'none', hint: (h||{}).textContent||''};})()";
const BANNER_STATE = "(function(){var b=document.querySelector('#msg-banner'); return {open: !!(b&&!b.classList.contains('hidden')), body: (document.querySelector('#msg-banner-body')||{}).textContent||''};})()";

async function main() {
  console.log('第 22 轮自检 —— ' + BASE);
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：PORT=3000 node server.js');
    process.exit(1);
  }

  await api('/api/register', jb({ username: A, password: PASS }));
  await api('/api/register', jb({ username: B, password: PASS }));
  const la = await api('/api/login', jb({ username: A, password: PASS }));
  const lb = await api('/api/login', jb({ username: B, password: PASS }));
  const ta = la.data.token, tb = lb.data.token;
  assert.ok(ta && tb, '登录拿不到 token');

  const { proc, wsUrl } = await launch({ width: 1440, height: 900 });
  const { send, close } = await connect(wsUrl);
  await send('Runtime.enable'); await send('Page.enable');
  const ev = async (e) => {
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
    const v = JSON.parse(r.result.value); if (v && v.__err) throw new Error(v.__err); return v;
  };
  const shot = async (n) => {
    const s = await send('Page.captureScreenshot', {});
    fs.writeFileSync(SHOTS + '/' + n + '.png', Buffer.from(s.data, 'base64'));
    console.log('    shot ' + n);
  };

  await send('Page.navigate', { url: BASE + '/' });
  await sleep(3500);
  await ev("(()=>{const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()"); await sleep(500);
  await ev("(()=>{const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()"); await sleep(600);
  await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + B + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
  await sleep(4500);
  for (let i = 0; i < 12; i++) { await ev("(()=>{const b=document.querySelector('#guide-next'); if(b&&!document.querySelector('#modal-guide').classList.contains('hidden')) b.click(); return 1})()"); await sleep(150); }
  await ev("(()=>{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more'].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
  await send('Page.reload'); await sleep(4500);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  console.log('\n[1] 未展开：自动弹的小窗 5 秒后自己收回去');
  await step('好友通过的小窗会自己收回去', async () => {
    // B 申请 A，A 同意 —— 提醒弹在申请人（浏览器这头）身上
    await api('/api/friend/request', Object.assign(jb({ toUsername: A }), jh(tb)));
    const reqs = await api('/api/friend/requests', jh(ta));
    const rid = reqs.data.requests && reqs.data.requests[0] && reqs.data.requests[0].id;
    assert.ok(rid, '好友申请没进去');
    await api('/api/friend/respond', Object.assign(jb({ requestId: rid, accept: true }), jh(ta)));
    await sleep(1500);
    const p = await ev(POPUP_STATE);
    assert.ok(p.open, '小窗没弹出来：' + JSON.stringify(p));
    assert.ok(!p.sticky, '没点开的窗口不该是常驻的');
    assert.equal(p.count, 'block', '没点开的时候应该有倒计时数字');
    await sleep(6000);
    const p2 = await ev(POPUP_STATE);
    assert.ok(!p2.open, '6 秒后还开着 —— 没展开的窗口该自己收回去');
  });

  console.log('\n[2] 展开：点开后一直显示');
  await step('别人发消息 → 顶上滑下横幅', async () => {
    await api('/api/messages', Object.assign(
      jb({ conv_type: 'user', conv_id: lb.data.user.id, content: '在吗？弹窗别自己跑掉', type: 'text' }),
      jh(ta)
    ));
    await sleep(2500);
    const b = await ev(BANNER_STATE);
    assert.ok(b.open, '横幅没出来：' + JSON.stringify(b));
    assert.ok(b.body.indexOf('弹窗别自己跑掉') >= 0, '横幅内容不对：' + b.body);
    await shot('01-banner');
  });

  await step('点横幅 = 展开 = 常驻（倒计时收起来）', async () => {
    await ev("(()=>{const b=document.querySelector('#msg-banner'); if(b) b.click(); return 1})()");
    await sleep(1500);
    const p = await ev(POPUP_STATE);
    assert.ok(p.open, '小窗没打开');
    assert.ok(p.sticky, '展开后不该再自动收起');
    assert.equal(p.count, 'none', '展开后不该还显示倒计时数字');
    assert.equal(p.progress, 'none', '展开后不该还显示倒计时进度条');
    assert.ok(p.hint.indexOf('关闭') >= 0, '提示语没改：' + p.hint);
    await shot('02-popup-expanded');
  });

  await step('等 9 秒还在，点空白才关', async () => {
    await sleep(9000);
    const p = await ev(POPUP_STATE);
    assert.ok(p.open, '展开的小窗自己跑掉了');
    assert.ok(p.sticky, '展开状态丢了');
    await shot('03-popup-still-there');
    await ev("(()=>{const s=document.querySelector('#msg-popup-scrim'); if(s) s.click(); return 1})()");
    await sleep(800);
    const p2 = await ev(POPUP_STATE);
    assert.ok(!p2.open, '点空白没关掉');
  });

  console.log('\n[3] 代码上确实分了两段');
  await step('横幅点击传的是「展开」', async () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'frontend', 'app.js'), 'utf8');
    assert.ok(src.indexOf('showMessagePopup(d.msg, d.peerId, true)') >= 0, '点横幅没有传展开标记');
    assert.ok(src.indexOf('popup_hint_open') >= 0, '没有展开后的提示语');
  });

  close();
  proc.kill();
  console.log('\n通过 ' + pass + ' / 失败 ' + fail);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
