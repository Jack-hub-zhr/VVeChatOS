#!/usr/bin/env node
/* 全体通报 + 换行 + 欢迎页雾感 自检
   ------------------------------------------------------------
   1. 管理员在控制台发一条通报 -> 正文末尾自动署上「VVeChat官方」和北京时间
   2. 普通用户能在铃铛里看到通报，角标只数没看过的，打开铃铛后变已读
   3. 聊天输入框是真 textarea：Shift+回车能打出换行，气泡按换行分行显示
   4. 欢迎页(多语言「你好」那页)背景带模糊，深色模式下也有

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     DB_FILE=/tmp/bc.db PORT=3000 node server.js
     node tools/test-broadcast.js
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const ADMIN = { username: 'Jack', password: 'Zhr121005' };
const USER = 'bctuser';
const PASS = 'QaPass123';

let pass = 0, fail = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('  \u2713 ' + name); }
  catch (e) { fail++; console.log('  \u2717 ' + name + '\n      ' + (e && e.message)); }
}
async function api(p, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (opts.body) headers['Content-Type'] = 'application/json';
  const r = await fetch(BASE + p, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  let d = null; try { d = await r.json(); } catch (_) {}
  return { status: r.status, data: d };
}
const post = (p, body, tok, extra) => api(p, {
  method: 'POST',
  headers: Object.assign({ Authorization: 'Bearer ' + tok }, extra || {}),
  body,
});

async function main() {
  const h = await api('/api/health');
  if (h.status !== 200) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：DB_FILE=/tmp/bc.db PORT=3000 node server.js');
    process.exit(1);
  }

  let reg = await api('/api/register', { method: 'POST', body: { username: USER, password: PASS } });
  if (reg.status !== 200) {
    const lg = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    assert.equal(lg.status, 200, '注册和登录都失败');
  }
  const admin = await api('/api/login', { method: 'POST', body: ADMIN });
  assert.equal(admin.status, 200, '管理员登录失败');
  const atok = admin.data.token;
  const su = await post('/api/control/step-up', { password: ADMIN.password }, atok);
  assert.ok(su.data && su.data.token, '拿不到二次验证令牌');
  const stepToken = su.data.token;

  await step('管理员发通报 -> 正文自动署上「VVeChat官方」和北京时间', async () => {
    const sent = await post('/api/control/broadcast', { text: '各位 VVeChat 用户：今晚 20:00 全站维护。' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(sent.status, 200, JSON.stringify(sent.data));
    const body = sent.data.announcement.body;
    assert.ok(body.indexOf('各位 VVeChat 用户') === 0, '正文不在开头：' + body);
    assert.ok(body.indexOf('—— VVeChat官方') > 0, '没有署名：' + body);
    assert.ok(/\d{4}年\d{1,2}月\d{1,2}日 \d{2}:\d{2}（北京时间）/.test(body), '没有北京时间：' + body);
    assert.ok(body.indexOf('\n\n—— VVeChat官方') > 0, '正文和署名之间没有空行：' + JSON.stringify(body));
  });

  await step('非管理员发不了通报（被拒绝）', async () => {
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const r = await post('/api/control/broadcast', { text: '我也想发通报' }, u.data.token, { 'X-Step-Up': stepToken });
    assert.ok(r.status === 403 || r.status === 401, '普通用户竟然发了通报：HTTP ' + r.status);
  });

  await step('空内容不能发（被拒绝）', async () => {
    const r = await post('/api/control/broadcast', { text: '   ' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(r.status, 400, 'HTTP ' + r.status);
  });

  await step('普通用户能拉到通报，且初始是未读', async () => {
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const r = await api('/api/announcements', { headers: { Authorization: 'Bearer ' + u.data.token } });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.ok(r.data.announcements.length >= 1, '一条都没拉到');
    const a = r.data.announcements[0];
    assert.equal(a.is_read, 0, '新通报不该是已读');
    assert.ok(a.body.indexOf('VVeChat官方') > 0, '拉到的通报没有署名');
  });

  await step('通报能撤回（撤回后拉不到了）', async () => {
    const sent = await post('/api/control/broadcast', { text: '这是一条待撤回的通报。' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(sent.status, 200, JSON.stringify(sent.data));
    const id = sent.data.announcement.id;
    const del = await api('/api/control/announcement/' + id, {
      method: 'DELETE', headers: { Authorization: 'Bearer ' + atok, 'X-Step-Up': stepToken },
    });
    assert.equal(del.status, 200, JSON.stringify(del.data));
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const after = await api('/api/announcements', { headers: { Authorization: 'Bearer ' + u.data.token } });
    assert.ok(!after.data.announcements.some(a => a.id === id), '撤回后还能拉到这条通报');
  });

  const { proc, wsUrl } = await launch({ width: 1280, height: 900 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2500);
    await step('欢迎页背景带模糊（浅色与深色都要有）', async () => {
      const light = await ev("(function(){const e=document.querySelector('#hello-splash'); if(!e) return null; const s=getComputedStyle(e); return s.backdropFilter||s.webkitBackdropFilter||'';})()");
      assert.ok(light && light.indexOf('blur(') >= 0, '浅色欢迎页没有 blur：' + light);
      await ev("(function(){document.body.classList.add('dark'); return 1})()");
      await sleep(400);
      const dark = await ev("(function(){const e=document.querySelector('#hello-splash'); if(!e) return null; const s=getComputedStyle(e); return s.backdropFilter||s.webkitBackdropFilter||'';})()");
      assert.ok(dark && dark.indexOf('blur(') >= 0, '深色欢迎页没有 blur：' + dark);
      await ev("(function(){document.body.classList.remove('dark'); return 1})()");
    });

    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(4000);
    await ev("(function(){try{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more'].forEach(function(k){localStorage.setItem(k,'1')});}catch(e){} var g=document.querySelector('#modal-guide'); if(g) g.classList.add('hidden'); return 1})()");

    await step('铃铛里有通报，角标数对，打开后变已读', async () => {
      // 角标要在点开之前量 —— 一打开铃铛就算看过了。
      const before = await ev("(function(){const badge=document.querySelector('#bell-badge'); return badge && !badge.classList.contains('hidden') ? badge.textContent : '0';})()");
      assert.ok(Number(before) >= 1, '点开之前角标没有计数：' + before);
      await ev("(function(){const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
      await sleep(1200);
      const d = await ev("(function(){const m=document.querySelector('#modal-bell'); const items=m?m.querySelectorAll('.notice-item'):[]; const body=items.length?items[0].querySelector('.notice-body'):null; return {open: m && !m.classList.contains('hidden'), n: items.length, text: body? body.textContent.slice(0,60):''};})()");
      assert.ok(d.open, '铃铛没打开');
      assert.ok(d.n >= 1, '铃铛里没有通报');
      assert.ok(d.text.indexOf('VVeChat官方') > 0, '铃铛里的通报没有署名：' + d.text);
      await sleep(900);
      const after = await ev("(function(){const badge=document.querySelector('#bell-badge'); return badge && !badge.classList.contains('hidden') ? badge.textContent : '0';})()");
      assert.equal(String(after), '0', '看完之后角标还在：' + after);
    });

    await step('聊天输入框是 textarea：存得住换行，Shift+回车不被拦', async () => {
      const tag = await ev("(function(){const e=document.querySelector('#chat-input'); return e? e.tagName : null;})()");
      assert.equal(tag, 'TEXTAREA', '输入框仍是 ' + tag);
      // 换行必须真的留在框里（input 是单行的，会把换行吃掉）
      const keep = await ev("(function(){const e=document.querySelector('#chat-input'); e.value='第一行'+String.fromCharCode(10)+'第二行'; return e.value;})()");
      assert.ok(keep && keep.indexOf(String.fromCharCode(10)) >= 0, '输入框存不住换行：' + JSON.stringify(keep));
      // Shift+回车不能被 Enter 发送的逻辑拦掉 —— 拦了就不会换行
      const notSwallowed = await ev("(function(){const e=document.querySelector('#chat-input'); e.focus(); const k=new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true,cancelable:true}); const ok=e.dispatchEvent(k); return {ok: ok, prevented: k.defaultPrevented};})()");
      assert.ok(notSwallowed && notSwallowed.ok && !notSwallowed.prevented, 'Shift+回车被拦了，换行出不来：' + JSON.stringify(notSwallowed));
    });

    await step('消息气泡按换行分行显示（Jack 的中英文欢迎信分两行）', async () => {
      // 打开和 Jack 的会话 —— 那里有他那封中英文欢迎信。
      const opened = await ev("(function(){const rows=[...document.querySelectorAll('#chats-list .list-item')]; const row=rows.find(r=>/Jack/.test(r.textContent||'')); if(row){row.click(); return true;} return false;})()");
      assert.ok(opened, '会话列表里找不到 Jack');
      await sleep(2500);
      const d = await ev("(function(){const bs=[...document.querySelectorAll('.msg-bubble')]; const jack=bs.find(b=>/Jack/.test(b.textContent||'')); const b=jack||bs[0]; if(!b) return null; const s=getComputedStyle(b); const r=b.getBoundingClientRect(); const lh=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.5; return {ws:s.whiteSpace, text:(b.textContent||'').slice(0,80), lines: Math.round(r.height/lh)};})()");
      assert.ok(d, '没有消息气泡');
      assert.equal(d.ws, 'pre-wrap', '气泡的 white-space 是 ' + d.ws);
      assert.ok(d.lines >= 2, 'Jack 的欢迎信应该分成两行以上，实际 ' + d.lines + ' 行');
    });

    await step('发一条两行的消息 → 气泡里真的分两行', async () => {
      const NL = String.fromCharCode(10);
      await ev("(function(){const e=document.querySelector('#chat-input'); e.focus(); e.value='第一行'+String.fromCharCode(10)+'第二行'; e.dispatchEvent(new Event('input',{bubbles:true})); return 1})()");
      await sleep(300);
      await ev("(function(){const f=document.querySelector('#chat-composer'); if(f) f.requestSubmit? f.requestSubmit() : f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); return 1})()");
      await sleep(3000);
      const d = await ev("(function(){const bs=[...document.querySelectorAll('.msg-bubble')]; const b=bs[bs.length-1]; if(!b) return null; const s=getComputedStyle(b); const r=b.getBoundingClientRect(); const lh=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.5; return {text:(b.textContent||'').slice(0,40), lines: Math.round(r.height/lh), hasNl: (b.textContent||'').indexOf(String.fromCharCode(10))>=0};})()");
      assert.ok(d, '没看到刚发的消息');
      assert.ok(d.lines >= 2, '两行的消息只显示成 ' + d.lines + ' 行：' + JSON.stringify(d));
    });

    close();
  } finally {
    proc.kill();
  }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });
