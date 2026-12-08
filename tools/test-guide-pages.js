#!/usr/bin/env node
/* 五个页面的说明清单自检
   ------------------------------------------------------------
   聊天 / AI / 日常 / 发现 / 设置：每个页面第一次打开都要弹自己的说明，
   有图标、有标题、有要点清单；没有关闭按钮；ESC 关不掉；看完就记住；
   而且卡片永远比屏幕矮 —— 内容多了在里面滚，不裁字。

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     DB_FILE=/tmp/guide.db PORT=3000 node server.js
     node tools/test-guide-pages.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'guideuser';
const PASS = 'QaPass123';
const SHOTS = '/workspace/shots/guide-pages';
fs.mkdirSync(SHOTS, { recursive: true });

const PAGES = [
  { pane: 'chats', key: 'vve:guide-chats', name: '聊天' },
  { pane: 'ai', key: 'vve:guide-ai', name: 'AI' },
  { pane: 'moment', key: 'vve:moment-guide-done', name: '日常' },
  { pane: 'discover', key: 'vve:guide-discover', name: '发现' },
  { pane: 'more', key: 'vve:guide-more', name: '设置' }
];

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

const PROBE = "(function(){ const m=document.querySelector('#modal-guide'); if(!m||m.classList.contains('hidden')) return {open:false}; const card=m.querySelector('.guide-card'); const body=m.querySelector('.guide-body'); const r=card.getBoundingClientRect(); return { open:true, title:(m.querySelector('.guide-title')||{}).textContent||'', badge:!!m.querySelector('.guide-badge svg'), items:m.querySelectorAll('.guide-list li').length, dots:m.querySelectorAll('.guide-dot').length, step:(m.querySelector('.guide-step')||{}).textContent||'', cardBottom:Math.round(r.bottom), cardTop:Math.round(r.top), vh:innerHeight, bodyScrollH:body.scrollHeight, bodyClientH:body.clientHeight, scrollable:getComputedStyle(body).overflowY==='auto'||getComputedStyle(body).overflowY==='scroll' }; })()";

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：');
    console.error('  DB_FILE=/tmp/guide.db PORT=3000 node server.js');
    process.exit(1);
  }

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
  }

  const { proc, wsUrl } = await launch({ width: 390, height: 844 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };
    const shot = async (n) => { const s = await send('Page.captureScreenshot', {}); fs.writeFileSync(SHOTS + '/' + n + '.png', Buffer.from(s.data, 'base64')); };
    const keys = (fn) => ev("(function(){try{" + PAGES.map(p => "localStorage." + fn + "('" + p.key + "')").join(';') + "}catch(e){} var g=document.querySelector('#modal-guide'); if(g) g.classList.add('hidden'); return 1})()");
    const clearKeys = () => keys('removeItem');
    const setKeys = () => keys('setItem');

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2600);
    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(3500);

    await step('登录后第一次就弹「聊天」这一页的说明', async () => {
      const d = await ev(PROBE);
      assert.ok(d.open, '没有弹说明清单');
      assert.ok(d.badge, '说明里没有图标');
      assert.ok(String(d.title).trim().length > 1, '说明没有标题');
      assert.ok(d.items >= 3, '要点太少：' + d.items);
      assert.ok(d.dots >= 3, '页数太少：' + d.dots);
    });

    await step('清单没有关闭按钮，ESC 也关不掉', async () => {
      const noClose = await ev("!document.querySelector('#modal-guide [data-close]')");
      assert.ok(noClose, '清单里有关闭按钮');
      await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
      await sleep(500);
      const d = await ev(PROBE);
      assert.ok(d.open, 'ESC 把清单关掉了');
    });

    await step('清单不会把字裁掉（卡片不超屏，内容多就滚）', async () => {
      const d = await ev(PROBE);
      assert.ok(d.cardTop >= 0, '卡片顶部跑到屏幕外了：' + d.cardTop);
      assert.ok(d.cardBottom <= d.vh, '卡片底部超出屏幕：' + d.cardBottom + ' > ' + d.vh);
      assert.ok(d.scrollable, '正文区不能滚，字一多就被裁掉');
    });

    await shot('01-chats');

    const d0 = await ev(PROBE);
    for (let i = 0; i < d0.dots; i++) {
      await ev("(function(){const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
      await sleep(260);
    }
    await step('看完之后清单关闭，并记住了', async () => {
      const d = await ev(PROBE);
      assert.ok(!d.open, '清单还开着');
      const seen = await ev("localStorage.getItem('vve:guide-chats')");
      assert.equal(seen, '1', '没有记住「看过」');
    });

    for (const p of PAGES.slice(1)) {
      await clearKeys();
      await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"" + p.pane + "\"]'); if(b) b.click(); return 1})()");
      await sleep(1600);
      await step('「' + p.name + '」第一次打开弹自己的说明', async () => {
        const d = await ev(PROBE);
        assert.ok(d.open, '「' + p.name + '」没有弹说明');
        assert.ok(d.badge && String(d.title).trim().length > 1, '「' + p.name + '」的说明缺图标或标题');
        assert.ok(d.items >= 3, '「' + p.name + '」的要点太少：' + d.items);
        assert.ok(d.dots >= 3, '「' + p.name + '」的页数太少：' + d.dots);
        assert.ok(d.cardTop >= 0 && d.cardBottom <= d.vh, '「' + p.name + '」的卡片超出屏幕');
      });
      await shot(p.pane);
      const dd = await ev(PROBE);
      for (let i = 0; i < dd.dots; i++) {
        await ev("(function(){const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
        await sleep(240);
      }
      const seen = await ev("localStorage.getItem('" + p.key + "')");
      assert.equal(seen, '1', '「' + p.name + '」看完没记住');
      await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"" + p.pane + "\"]'); if(b) b.click(); return 1})()");
      await sleep(1200);
      const again = await ev(PROBE);
      assert.ok(!again.open, '「' + p.name + '」第二次打开又弹了');
    }

    await step('设置页里能重看一遍说明', async () => {
      await setKeys();
      await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"more\"]'); if(b) b.click(); return 1})()");
      await sleep(1200);
      await ev("(function(){const r=document.querySelector('#pref-guide-row'); if(r) r.click(); return 1})()");
      await sleep(900);
      const d = await ev(PROBE);
      assert.ok(d.open, '点了「重看」没反应');
      await ev("(function(){const g=document.querySelector('#modal-guide'); if(g) g.classList.add('hidden'); return 1})()");
    });

    await step('横屏矮屏（844×390）每一屏都不裁字', async () => {
      await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
      await sleep(700);
      for (const p of PAGES) {
        await clearKeys();
        await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"" + p.pane + "\"]'); if(b) b.click(); return 1})()");
        await sleep(1400);
        const first = await ev(PROBE);
        assert.ok(first.open, '「' + p.name + '」在横屏下没弹说明');
        const total = first.dots;
        for (let i = 0; i < total; i++) {
          // 滚到底之后，最后一条要点必须完整可见 —— 这就是「被裁掉」那个毛病。
          const fit = await ev("(function(){const b=document.querySelector('#guide-body'); const m=document.querySelector('#modal-guide'); const card=m.querySelector('.guide-card'); const r=card.getBoundingClientRect(); const last=b.querySelector('li:last-child'); const lr=last?last.getBoundingClientRect():null; const br=b.getBoundingClientRect(); return {over:Math.round(r.bottom)-window.innerHeight, top:Math.round(r.top), needScroll:b.scrollHeight-b.clientHeight, lastVisible: lr? (lr.bottom<=br.bottom+1 && lr.top>=br.top-1):true};})()");
          assert.ok(fit.top >= 0, '「' + p.name + '」第' + (i + 1) + '屏卡片顶部出屏');
          assert.ok(fit.over <= 1, '「' + p.name + '」第' + (i + 1) + '屏卡片超出屏幕 ' + fit.over + 'px');
          // 横屏空间就这么点 —— 内容必须一次全装下，不然默认视图里最后一条就是被切一半的
          assert.ok(fit.needScroll <= 1, '「' + p.name + '」第' + (i + 1) + '屏内容要滚 ' + fit.needScroll + 'px 才看得全（默认视图会被切）');
          assert.ok(fit.lastVisible, '「' + p.name + '」第' + (i + 1) + '屏最后一条被裁掉');
          await ev("(function(){const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
          await sleep(220);
        }
      }
      await shot('99-landscape');
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(500);
    });

    close();
  } finally {
    proc.kill();
  }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });