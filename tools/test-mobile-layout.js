#!/usr/bin/env node
/* 手机端布局自检
   ------------------------------------------------------------
   三件事在手机上原来是坏的，这里一条条盯住：
     ① 聊天输入框被四个圆按钮挤成一条缝（124px），没法发文案；
     ② 「编写文案」的按钮在左栏里，而手机上左栏整个收着 ——
        手机上根本没法发动态；
     ③ 所有群聊（新建的 + VVeChat 官方群）都得排在「会话」里，
        不再拆到「系统」「用户」两组去。

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     DB_FILE=/tmp/mob.db PORT=3000 node server.js
     node tools/test-mobile-layout.js
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'mobuser';
const PASS = 'QaPass123';
const GROUP = '测试群组';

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
const auth = (tok, body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
  body: JSON.stringify(body || {})
});

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：');
    console.error('  DB_FILE=/tmp/mob.db PORT=3000 node server.js');
    process.exit(1);
  }

  // 账号 + 一个自建群 + 进官方群 —— 侧边栏里才有两类群聊可查。
  let reg = await api('/api/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS })
  });
  if (reg.status !== 200) {
    const lg = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: PASS })
    });
    assert.equal(lg.status, 200, '注册和登录都失败');
    reg = lg;
  }
  const tok = reg.data.token;
  const groups = await api('/api/groups', auth(tok, { name: GROUP, icon_emoji: '🎨' }));
  if (groups.status === 200) {
    const gid = groups.data.group.id;
    await api('/api/groups/' + gid + '/join', auth(tok, {}));
  }
  const list = await api('/api/groups', { headers: { Authorization: 'Bearer ' + tok } });
  const official = (list.data.groups || []).find(g => g.is_official);
  if (official) await api('/api/groups/' + official.id + '/join', auth(tok, {}));

  const launched = await launch({ width: 390, height: 844 });
  const proc = launched.proc;
  try {
    const { send, close } = await connect(launched.wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2600);
    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(3500);
    const st = await ev("(function(){return {cls: document.body.className};})()");
    assert.ok(/app-active/.test(st.cls), '没进主界面：' + JSON.stringify(st));

    // ---- ① 群聊都在「会话」里 ----
    const listInfo = await ev("(function(){const ul=document.querySelector('#chats-list'); if(!ul) return null; const kids=[...ul.children].map(el=>({tag:el.tagName, sec:el.classList.contains('list-section'), cat:!!el.querySelector('.tag-cat'), group:el.classList.contains('list-item') && (el.querySelector('.name')||{}).textContent ? /群/.test((el.querySelector('.name')||{}).textContent||'') : false, text:(el.textContent||'').replace(/\\s+/g,' ').trim().slice(0,24)})); const firstSec=kids.findIndex(k=>k.sec); const groupRows=kids.map((k,i)=>({i, k})).filter(x=>x.k.group && !x.k.sec).map(x=>x.i); return {kids, firstSec, groupRows};})()");

    await step('所有群聊排在「会话」里（前面没有分组标题）', () => {
      assert.ok(listInfo, '量不到会话列表');
      const secs = listInfo.kids.filter(k => k.sec);
      const groups = listInfo.kids.filter(k => k.group);
      assert.ok(groups.length >= 2, '侧边栏里的群聊不足两个：' + JSON.stringify(listInfo.kids));
      if (listInfo.firstSec >= 0) {
        assert.ok(listInfo.groupRows.every(i => i < listInfo.firstSec),
          '有群聊排在分组标题后面了：' + JSON.stringify(listInfo.kids));
      }
      assert.ok(!secs.some(s => s.text === '用户'), '还有「用户」这一组：' + JSON.stringify(secs));
    });

    await step('群聊行上不再挂「系统」「用户」小标签', () => {
      const cats = listInfo.kids.filter(k => k.group);
      assert.ok(cats.length, '侧边栏里没有群聊行');
      for (const c of cats) {
        assert.ok(!c.cat, '群聊行还挂着分类小标签：' + c.text);
      }
    });

    // ---- ② 聊天输入框在手机上够宽 ----
    await ev("(function(){const rows=[...document.querySelectorAll('#chats-list .list-item')]; const r=rows.find(x=>(x.textContent||'').indexOf('群')>=0); if(r) r.click(); return 1})()");
    await sleep(1800);
    const comp = await ev("(function(){const b=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom)};}; return {input:b('#chat-input'), send:b('#send-btn'), row:b('.composer-row'), vh:innerHeight};})()");

    await step('手机上聊天输入框够宽（≥ 240px）', () => {
      assert.ok(comp.input, '量不到输入框');
      assert.ok(comp.input.w >= 240, '输入框只有 ' + comp.input.w + 'px（手机上被按钮挤成一条缝）');
    });

    await step('发送键在屏幕里、没被键盘那截挡住', () => {
      assert.ok(comp.send, '量不到发送键');
      assert.ok(comp.send.bottom <= comp.vh, '发送键跑到屏幕外了：' + comp.send.bottom + ' > ' + comp.vh);
      assert.ok(comp.send.w >= 40 && comp.send.h >= 30, '发送键太小：' + comp.send.w + '×' + comp.send.h);
    });

    // ---- ③ 手机上能「编写文案」 ----
    await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"moment\"]'); if(b) b.click(); return 1})()");
    await sleep(1500);
    for (let i = 0; i < 8; i++) {
      const vis = await ev("(function(){const m=document.querySelector('#modal-moment-guide'); return !!(m && !m.classList.contains('hidden'))})()");
      if (!vis) break;
      await ev("(function(){const b=document.querySelector('#moment-guide-next'); if(b) b.click(); return 1})()");
      await sleep(600);
    }
    const composeBtn = await ev("(function(){const e=document.querySelector('#btn-moment-compose-m'); if(!e) return null; const r=e.getBoundingClientRect(); const s=getComputedStyle(e); return {w:Math.round(r.width),h:Math.round(r.height),display:s.display,vis:s.visibility};})()");

    await step('日常页顶栏有能点的「编写文案」入口', () => {
      assert.ok(composeBtn, '手机上没有 #btn-moment-compose-m');
      assert.ok(composeBtn.display !== 'none' && composeBtn.vis !== 'hidden', '入口是藏着的：' + JSON.stringify(composeBtn));
      assert.ok(composeBtn.w >= 30 && composeBtn.h >= 30, '入口太小，拇指点不着：' + composeBtn.w + '×' + composeBtn.h);
    });

    await ev("(function(){const b=document.querySelector('#btn-moment-compose-m'); if(b) b.click(); return 1})()");
    await sleep(1000);
    const modal = await ev("(function(){const b=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(); return {w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom)};}; const m=document.querySelector('#modal-moment'); return {open: m && !m.classList.contains('hidden'), text:b('#moment-text'), publish:b('#moment-publish'), vh:innerHeight};})()");

    await step('发文案的弹窗在手机上打得开、正文框和发表键都在', () => {
      assert.ok(modal.open, '弹窗没打开');
      assert.ok(modal.text && modal.text.w > 200, '正文框太窄：' + JSON.stringify(modal.text));
      assert.ok(modal.publish, '没有发表按钮');
      assert.ok(modal.publish.bottom <= modal.vh, '发表键在屏幕外：' + modal.publish.bottom + ' > ' + modal.vh);
    });

    close();
  } finally {
    proc.kill();
  }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });
