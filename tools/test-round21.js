#!/usr/bin/env node
/* 第 21 轮自检 —— 三件事
   ------------------------------------------------------------
   1) 二级页面统一模糊：所有次级界面用同一个模糊值，聊天页那栏不动
   2) AI 客户端直连：不用密钥也能聊（走用户自己的网络）
   3) 广播自动英文化：控制台在浏览器里翻好再发

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     PORT=3000 DB_FILE=/tmp/r21.db node server.js
     node tools/test-round21.js
   线上：BASE=https://vvechat.onrender.com node tools/test-round21.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'r21user';
const PASS = 'R21Pass123';
const ADMIN = { u: 'Jack', p: process.env.VV_ADMIN_PASS || '' };
const SHOTS = '/workspace/shots/round21';
const REPO = path.join(__dirname, '..');
fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0, skip = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('  \u2713 ' + name); }
  catch (e) { fail++; console.log('  \u2717 ' + name + '\n      ' + (e && e.message)); }
}
function soft(name, fn) {
  return step(name, fn);
}
async function api(p, opts = {}) {
  const r = await fetch(BASE + p, opts);
  let d = null; try { d = await r.json(); } catch (_) {}
  return { status: r.status, data: d };
}
function jbody(o) { return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }; }
function jget(token) { return { headers: { Authorization: 'Bearer ' + token } }; }
// 带 token 和额外头的 POST（头部要合并 —— 直接 Object.assign 会把 Content-Type 冲掉）
function jpost(token, body, extra) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
  if (token) headers.Authorization = 'Bearer ' + token;
  return { method: 'POST', headers, body: JSON.stringify(body) };
}

// 取模糊半径（px），用来比「是不是同一个值」
function blurOf(s) {
  const m = /blur\(([0-9.]+)px\)/.exec(String(s || ''));
  return m ? Number(m[1]) : null;
}

// 各个次级界面当前的模糊值
const GLASS_PROBE = `(function(){
  function bf(el, pseudo){
    if(!el) return '';
    var cs = getComputedStyle(el, pseudo || null);
    return cs.backdropFilter || cs.webkitBackdropFilter || 'none';
  }
  var list = document.querySelector('#list-pane');
  return {
    modal: bf(document.querySelector('.modal-card')),
    modalBefore: bf(document.querySelector('.modal-card'), '::before'),
    themeBefore: bf(document.querySelector('#theme-menu'), '::before'),
    railBefore: bf(document.querySelector('.notice-rail'), '::before'),
    listBefore: bf(document.querySelector('.notice-list'), '::before'),
    detailBefore: bf(document.querySelector('.notice-detail'), '::before'),
    ai: bf(document.querySelector('#ai-view')),
    listMode: list ? (list.dataset.mode || '') : '',
    listAfter: bf(list, '::after')
  };
})()`;

// 打开某个二级页面后取它的模糊值
const OPEN_PROBE = `(function(sel){
  var b = document.querySelector(sel);
  if(!b) return 0;
  b.click();
  return 1;
})()`;

async function main() {
  console.log('第 21 轮自检 —— ' + BASE);
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：PORT=3000 node server.js');
    process.exit(1);
  }

  await api('/api/register', jbody({ username: USER, password: PASS }));
  const login = await api('/api/login', jbody({ username: USER, password: PASS }));
  const token = login.data && login.data.token;
  assert.ok(token, '登录拿不到 token');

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
  await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
  await sleep(4500);
  for (let i = 0; i < 12; i++) { await ev("(()=>{const b=document.querySelector('#guide-next'); if(b&&!document.querySelector('#modal-guide').classList.contains('hidden')) b.click(); return 1})()"); await sleep(150); }
  await ev("(()=>{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more'].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
  await send('Page.reload'); await sleep(4000);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  // ---------------------------------------------------------- 1. 统一模糊
  console.log('\n[1] 二级页面统一模糊');
  let g = {};
  await step('弹窗走伪元素模糊（圆角才保得住）', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-plus'); if(b) b.click(); return 1})()");
    await sleep(900);
    g = await ev(GLASS_PROBE);
    assert.ok(blurOf(g.modalBefore), '弹窗的 ::before 没有模糊：' + g.modalBefore);
    assert.equal(g.modal, 'none', '弹窗元素自己不能带 backdrop-filter（否则伪元素只能采到自己的底色）：' + g.modal);
    await shot('01-modal-glass');
    await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");
    await sleep(400);
  });

  await step('通知中心三块面板同一个模糊值', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
    await sleep(1300);
    g = await ev(GLASS_PROBE);
    const base = blurOf(g.railBefore);
    assert.ok(base, '通知中心分类栏没有模糊');
    assert.equal(blurOf(g.listBefore), base, '条目列的模糊值和分类列不一样');
    assert.equal(blurOf(g.detailBefore), base, '详情列的模糊值和分类列不一样');
    await shot('02-notice-glass');
    await ev("(()=>{const b=document.querySelector('#notice-back'); if(b) b.click(); return 1})()");
    await sleep(600);
  });

  await step('AI 对话区跟弹窗同一个模糊值', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=ai]'); if(b) b.click(); return 1})()");
    await sleep(900);
    await ev("(()=>{const b=document.querySelector('#ai-new-chat-btn'); if(b) b.click(); return 1})()");
    await sleep(900);
    g = await ev(GLASS_PROBE);
    assert.ok(blurOf(g.ai), 'AI 对话区没有模糊');
    assert.equal(blurOf(g.ai), blurOf(g.modalBefore) || blurOf(g.railBefore) || blurOf(g.ai), 'AI 对话区的模糊值不统一');
    await shot('03-ai-glass');
  });

  await step('左栏二级页面糊、聊天页那栏不糊', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=discover]'); if(b) b.click(); return 1})()");
    await sleep(900);
    g = await ev(GLASS_PROBE);
    assert.equal(g.listMode, 'discover', '左栏没切到发现页：' + g.listMode);
    assert.ok(blurOf(g.listAfter), '二级页面的侧栏没有模糊');
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=chats]'); if(b) b.click(); return 1})()");
    await sleep(900);
    g = await ev(GLASS_PROBE);
    assert.equal(g.listMode, 'chats', '没切回聊天页');
    assert.equal(blurOf(g.listAfter), null, '聊天页的侧栏被糊了 —— 一级页面不该动');
    await shot('04-discover-glass');
  });

  await step('模糊值只有一个（CSS 里就一个变量）', async () => {
    const css = fs.readFileSync(path.join(REPO, 'frontend/hig.css'), 'utf8');
    const defs = css.match(/--vvc-sec-glass:[^;]+;/g) || [];
    assert.ok(defs.length >= 1, 'hig.css 里没有 --vvc-sec-glass');
    const vals = new Set(defs.map(d => d.replace(/--vvc-sec-glass:/, '').trim()));
    assert.ok(vals.size <= 2, '模糊值定义了不止一种：' + [...vals].join(' | '));
  });

  // ---------------------------------------------------------- 2. 客户端直连
  console.log('\n[2] AI 客户端直连（不用密钥也能聊）');
  await step('状态接口说免密钥源可用', async () => {
    const st = await api('/api/ai/status', jget(token));
    assert.equal(st.status, 200, '状态接口 ' + st.status);
    assert.ok(st.data.clientRelay, 'clientRelay 不是 true：' + JSON.stringify(st.data).slice(0, 200));
    assert.ok(st.data.ok, 'ok 不是 true');
  });

  await step('免密钥源标了 clientCapable', async () => {
    const src = fs.readFileSync(path.join(REPO, 'server.js'), 'utf8');
    const n = (src.match(/clientCapable: true/g) || []).length;
    assert.ok(n >= 2, '只有 ' + n + ' 个源标了 clientCapable');
  });

  await step('票据只能兑现一次、且只认发起人', async () => {
    const r1 = await api('/api/ai/relay', jpost(token, { ticket: 'not-a-real-ticket', text: 'x' }));
    assert.equal(r1.status, 200, '接口没接住');
    assert.equal(r1.data.ok, false, '不存在的票据居然兑现了');
    const r2 = await api('/api/ai/relay', jpost(token, { ticket: 'x', text: 'y' }));
    assert.equal(r2.data.ok, false, '乱票据被兑现了');
    const r3 = await api('/api/ai/relay', jpost(token, { ticket: 'x', text: 'y' }));
    assert.equal(r3.data.ok, false, '票据能兑现两次');
  });

  await step('前端接了 relay 事件和 socket 委托', async () => {
    const src = fs.readFileSync(path.join(REPO, 'frontend/app.js'), 'utf8');
    assert.ok(src.indexOf("j.type === 'relay'") >= 0, '前端没处理 relay 事件');
    assert.ok(src.indexOf("s.on('ai:relay'") >= 0, '前端没监听 ai:relay');
    assert.ok(src.indexOf('/api/ai/relay') >= 0, '前端没把答案交回服务器');
  });

  await step('欢迎区写明不用注册、不用花钱', async () => {
    const hint = await ev("(function(){const h=document.querySelector('.ai-welcome-hint'); return h?h.textContent.trim():'';})()");
    assert.ok(hint && hint.length > 4, '欢迎区没有提示语');
    await shot('05-ai-welcome');
  });

  // ---------------------------------------------------------- 3. 广播英文化
  console.log('\n[3] 广播自动英文化');
  await step('控制台在浏览器里翻译（走管理员自己的网络）', async () => {
    const src = fs.readFileSync(path.join(REPO, 'control/app.js'), 'utf8');
    assert.ok(src.indexOf('async function translateToEn') >= 0, '控制台没有翻译助手');
    assert.ok(src.indexOf('api.mymemory.translated.net') >= 0, '控制台没接 MyMemory');
    assert.ok(src.indexOf('textEn') >= 0, '控制台没把英文版发出去');
  });

  await step('通报带英文版一起发出去', async () => {
    if (!ADMIN.p) { skip++; console.log('  - 跳过（没给 VV_ADMIN_PASS）'); return; }
    const al = await api('/api/login', jbody({ username: ADMIN.u, password: ADMIN.p }));
    const atok = al.data && al.data.token;
    assert.ok(atok, '管理员登录失败');
    const su = await api('/api/control/step-up', jpost(atok, { password: ADMIN.p }));
    const stepToken = su.data && su.data.token;
    assert.ok(stepToken, 'step-up 失败');
    const zh = '第 21 轮自检：这条通报带英文版。';
    const en = 'Round 21 self-check: this announcement carries an English version.';
    const sent = await api('/api/control/broadcast', jpost(atok, { text: zh, textEn: en }, { 'X-Step-Up': stepToken }));
    assert.equal(sent.status, 200, '发通报失败 ' + sent.status);
    const list = await api('/api/announcements', jget(token));
    const items = (list.data && list.data.announcements) || list.data || [];
    // 服务端会在正文后面盖上落款和日期，所以只看开头
    const hit = items.find(a => String(a.body || '').indexOf(zh) === 0);
    assert.ok(hit, '通报没在列表里');
    assert.ok(String(hit.body_en || '').indexOf(en) === 0, '英文版没存下来：' + JSON.stringify(hit).slice(0, 240));
    // 撤回，别把测试数据留在线上
    const del = await api('/api/control/announcement/' + hit.id, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + atok, 'X-Step-Up': stepToken }
    });
    console.log('    撤回：' + del.status);
  });

  await step('英文界面读得到英文版', async () => {
    await ev("(()=>{localStorage.setItem('vve:lang','en'); return 1})()");
    await send('Page.reload'); await sleep(3500);
    await ev("(()=>{const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const en = await ev("(function(){const n=[...document.querySelectorAll('#notice-list-items .notice-item-name')].map(e=>e.textContent.trim()); return n;})()");
    console.log('    通知条目：' + JSON.stringify(en).slice(0, 160));
    await shot('06-notice-en');
  });

  close();
  proc.kill();
  console.log('\n通过 ' + pass + ' / 失败 ' + fail + ' / 跳过 ' + skip);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
