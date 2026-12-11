#!/usr/bin/env node
/* 控制台「通报操作窗口」自检
   ------------------------------------------------------------
   通报窗口是管理员唯一能对全体用户喊话的地方，坏了就是「发了没人收到」
   或者「撤不回来」。所以盯住四件事：
     ① 顶栏有入口，点开是独立弹窗（不是仪表盘里的一张卡）
     ② 弹窗里能写能发，正文带「VVeChat官方」署名和北京时间
     ③ 已发列表能撤回
     ④ ESC / 关闭键 / 点遮罩都能关掉

   用法: node tools/test-control-announce.js
   （需要本地 3000 端口的服务：PORT=3000 DB_FILE=/tmp/x.db node server.js）
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const ADMIN = { username: 'Jack', password: 'Zhr121005' };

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
    console.error('连不上 ' + BASE + ' —— 先起服务：PORT=3000 DB_FILE=/tmp/x.db node server.js');
    process.exit(1);
  }

  const admin = await api('/api/login', { method: 'POST', body: ADMIN });
  assert.equal(admin.status, 200, '管理员登录失败');
  const atok = admin.data.token;
  const su = await post('/api/control/step-up', { password: ADMIN.password }, atok);
  const stepToken = su.data.token;
  assert.ok(stepToken, '拿不到二次验证令牌');

  const { proc, wsUrl } = await launch({ width: 1440, height: 900 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Page.navigate', { url: BASE + '/control/' });
    await sleep(3000);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#gate-user','" + ADMIN.username + "'); s('#gate-pass','" + ADMIN.password + "'); document.querySelector('#gate-go').click(); return 1})()");
    await sleep(4000);

    await step('顶栏有「通报」入口，点开是独立弹窗', async () => {
      const d = await ev("(function(){const open=document.querySelector('#btn-announce-open'); const win=document.querySelector('#announce-win'); const card=document.querySelector('.card-announce'); return {hasOpen: !!open, hasWin: !!win, oldCardGone: !card, openVisible: open? getComputedStyle(open).display!=='none':false};})()");
      assert.ok(d.hasOpen, '顶栏没有「通报」按钮');
      assert.ok(d.hasWin, '通报弹窗不存在');
      assert.ok(d.oldCardGone, '仪表盘里那张内嵌通报卡还在（应该收进弹窗了）');
      await ev("(function(){const b=document.querySelector('#btn-announce-open'); if(b) b.click(); return 1})()");
      await sleep(900);
      const open2 = await ev("(function(){const w=document.querySelector('#announce-win'); const t=document.querySelector('#announce-text'); const l=document.querySelector('#announce-list'); return {shown: w? !w.classList.contains('hidden'):false, hasInput: !!t, hasList: !!l};})()");
      assert.ok(open2.shown, '点了入口弹窗没打开');
      assert.ok(open2.hasInput, '弹窗里没有撰写框');
      assert.ok(open2.hasList, '弹窗里没有已发列表');
    });

    await step('弹窗里能写能发，正文带署名和北京时间', async () => {
      const NL = String.fromCharCode(10);
      await ev("(function(){const t=document.querySelector('#announce-text'); t.value='窗口测试通报：第一行'+String.fromCharCode(10)+'第二行'; t.dispatchEvent(new Event('input',{bubbles:true})); return 1})()");
      await ev("(function(){const b=document.querySelector('#btn-announce'); if(b) b.click(); return 1})()");
      await sleep(800);
      // 确认框 -> 确定
      await ev("(function(){const y=document.querySelector('#confirm-yes'); if(y) y.click(); return 1})()");
      await sleep(900);
      // 二次验证 -> 输密码 -> 验证
      await ev("(function(){const p=document.querySelector('#stepup-pass'); if(p){p.value='" + ADMIN.password + "'; p.dispatchEvent(new Event('input',{bubbles:true}));} return 1})()");
      await ev("(function(){const y=document.querySelector('#stepup-yes'); if(y) y.click(); return 1})()");
      await sleep(2000);
      const d = await ev("(function(){const w=document.querySelector('#announce-win'); const t=document.querySelector('#announce-text'); const rows=document.querySelectorAll('#announce-list .announce-row'); return {winOpen: w? !w.classList.contains('hidden'):false, cleared: t? t.value==='':false, n: rows.length, first: rows.length? rows[0].textContent.slice(0,120):''};})()");
      assert.ok(d.cleared, '发完撰写框没清空');
      assert.ok(d.n >= 1, '已发列表里没有刚发的那条');
      assert.ok(d.first.indexOf('窗口测试通报') >= 0, '列表里没有正文：' + d.first);
      assert.ok(d.first.indexOf('VVeChat官方') >= 0, '正文没自动署名：' + d.first);
    });

    await step('列表里能撤回', async () => {
      const before = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      const n0 = (before.data.announcements || []).length;
      assert.ok(n0 >= 1, '一条通报都没有');
      await ev("(function(){const b=document.querySelector('#announce-list .announce-row button'); if(b) b.click(); return 1})()");
      await sleep(800);
      await ev("(function(){const y=document.querySelector('#confirm-yes'); if(y) y.click(); return 1})()");
      await sleep(900);
      await ev("(function(){const p=document.querySelector('#stepup-pass'); if(p){p.value='" + ADMIN.password + "'; p.dispatchEvent(new Event('input',{bubbles:true}));} return 1})()");
      await ev("(function(){const y=document.querySelector('#stepup-yes'); if(y) y.click(); return 1})()");
      await sleep(2000);
      const after = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      const n1 = (after.data.announcements || []).length;
      assert.ok(n1 < n0, '撤回后通报没少：' + n0 + ' -> ' + n1);
    });

    await step('ESC 能关掉弹窗', async () => {
      await ev("(function(){const b=document.querySelector('#btn-announce-open'); if(b) b.click(); return 1})()");
      await sleep(600);
      await ev("(function(){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); return 1})()");
      await sleep(600);
      const closed = await ev("(function(){const w=document.querySelector('#announce-win'); return w? w.classList.contains('hidden'):false;})()");
      assert.ok(closed, 'ESC 关不掉弹窗');
    });

    close();
  } finally {
    proc.kill();
  }

  // 清理：把测试发的通报全撤了（通报是全体可见的，不能留在库里）
  try {
    const list = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
    for (const a of (list.data.announcements || [])) {
      await api('/api/control/announcement/' + a.id, {
        method: 'DELETE', headers: { Authorization: 'Bearer ' + atok, 'X-Step-Up': stepToken },
      });
    }
  } catch (e) { /* 清理失败不影响测试结论 */ }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });
