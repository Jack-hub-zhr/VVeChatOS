#!/usr/bin/env node
/* AI 页面的玻璃一致性自检
   ------------------------------------------------------------
   这一页上有三层玻璃：用户输入框(.ai-composer)、Jacky Bot 的回答气泡
   (.ai-bubble.bot)、思考过程卡片(.ai-row.think)。
   以前回答气泡只有 saturate、没有 blur，思考卡片连 backdrop-filter 都没有，
   跟输入框完全不像一套东西。现在三层的模糊程度必须一样。

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     DB_FILE=/tmp/aiglass.db PORT=3000 node server.js
     node tools/test-ai-glass.js
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'glassuser';
const PASS = 'QaPass123';
const ADMIN = { username: 'Jack', password: 'Zhr121005' };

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

// 取计算后的 backdrop-filter 里的 blur 像素数
const BLUR = `(function(sel){const e=document.querySelector(sel); if(!e) return null; const s=getComputedStyle(e); const v=(s.backdropFilter||s.webkitBackdropFilter||'none'); const i=v.indexOf('blur('); if(i<0) return {raw:v,px:0}; const rest=v.slice(i+5); const j=rest.indexOf('px)'); return {raw:v, px: j>0?parseFloat(rest.slice(0,j)):0};})`;

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('\u62ff\u4e0d\u5230 /api/health');
  } catch (e) {
    console.error('\u8fde\u4e0d\u4e0a ' + BASE + ' —— \u5148\u8d77\u5f00\u53d1\u670d\u52a1\u5668\uff1a');
    console.error('  DB_FILE=/tmp/aiglass.db PORT=3000 node server.js');
    process.exit(1);
  }

  const reg = await api('/api/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS })
  });
  if (reg.status !== 200) {
    const lg = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: PASS })
    });
    assert.equal(lg.status, 200, '\u6ce8\u518c\u548c\u767b\u5f55\u90fd\u5931\u8d25');
  }

  const { proc, wsUrl } = await launch({ width: 1280, height: 900 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('\u9875\u9762\u6c42\u503c\u5931\u8d25: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2600);
    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(3500);

    // 打开 AI 面板，塞一条假的回答气泡和思考卡片进去（不用真调模型）
    await ev("(function(){const b=document.querySelector('.side-nav-item[data-pane=\"ai\"]'); if(b) b.click(); return 1})()");
    await sleep(2000);
    const injected = await ev("(function(){const log=document.querySelector('#ai-log'); if(!log) return false; const w=document.querySelector('.ai-welcome'); if(w) w.remove(); const row=document.createElement('div'); row.className='ai-row'; const b=document.createElement('div'); b.className='ai-bubble bot'; b.textContent='\u8fd9\u662f\u4e00\u53e5\u56de\u7b54'; row.appendChild(b); log.appendChild(row); const t=document.createElement('div'); t.className='ai-row think'; t.innerHTML='<div class=\"ai-think-head\"><span class=\"ai-think-title\">\u601d\u8003</span></div><div class=\"ai-think-body\">\u601d\u8003\u8fc7\u7a0b</div>'; log.appendChild(t); return true})()");
    assert.ok(injected, 'AI 面板没打开，量不到气泡');
    await sleep(400);

    const composer = await ev(BLUR + "('.ai-composer')");
    const bot = await ev(BLUR + "('.ai-bubble.bot')");
    const think = await ev(BLUR + "('.ai-row.think')");

    await step('\u8f93\u5165\u6846\u6ca1\u6709\u6a21\u7cca\uff08\u73bb\u7483\u9000\u573a\uff09', async () => {
      assert.ok(composer, '\u91cf\u4e0d\u5230\u8f93\u5165\u6846');
      assert.equal(composer.px, 0, '\u8f93\u5165\u6846\u8fd8\u5728\u6a21\u7cca\uff1a' + JSON.stringify(composer));
    });

    await step('Jacky Bot \u7684\u56de\u7b54\u6c14\u6ce1\u548c\u8f93\u5165\u6846\u6a21\u7cca\u4e00\u6837', async () => {
      assert.ok(bot, '\u91cf\u4e0d\u5230\u56de\u7b54\u6c14\u6ce1');
      assert.equal(bot.px, composer.px, '\u56de\u7b54\u6c14\u6ce1 ' + bot.raw + ' \u2192 \u5e94\u8be5 ' + composer.raw);
    });

    await step('\u601d\u8003\u8fc7\u7a0b\u5361\u7247\u4e5f\u548c\u8f93\u5165\u6846\u6a21\u7cca\u4e00\u6837', async () => {
      assert.ok(think, '\u91cf\u4e0d\u5230\u601d\u8003\u5361\u7247');
      assert.equal(think.px, composer.px, '\u601d\u8003\u5361\u7247 ' + think.raw + ' \u2192 \u5e94\u8be5 ' + composer.raw);
    });

    const INK2 = "(function(){const d=document.createElement('div'); d.style.color='var(--ink-2)'; document.body.appendChild(d); const c=getComputedStyle(d).color; d.remove(); return c;})()";
    const ink2 = await ev(INK2);
    const titleColor = await ev("(function(){const e=document.querySelector('.ai-think-title'); return e? getComputedStyle(e).color : null;})()");
    const bodyColor = await ev("(function(){const e=document.querySelector('.ai-think-body'); return e? getComputedStyle(e).color : null;})()");

    await step('\u601d\u8003\u8fc7\u7a0b\u7684\u5b57\u6df1\u4e00\u70b9\uff08\u4e0d\u662f\u6d45\u7070\u7684 --muted\uff09', async () => {
      assert.ok(ink2, '\u91cf\u4e0d\u5230 --ink-2');
      assert.equal(titleColor, ink2, '\u601d\u8003\u6807\u9898\u989c\u8272 ' + titleColor + ' \u2192 \u5e94\u8be5 ' + ink2);
      assert.equal(bodyColor, ink2, '\u601d\u8003\u6b63\u6587\u989c\u8272 ' + bodyColor + ' \u2192 \u5e94\u8be5 ' + ink2);
    });

    close();
  } finally {
    proc.kill();
  }

  // 自检账号用完就删 —— 别在真机上留垃圾。
  try {
    const admin = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ADMIN)
    });
    if (admin.status === 200) {
      const at = admin.data.token;
      const su = await api('/api/control/step-up', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at },
        body: JSON.stringify({ password: ADMIN.password })
      });
      const snap = await api('/api/control/snapshot', { headers: { Authorization: 'Bearer ' + at } });
      const u = ((snap.data && snap.data.users) || []).find((x) => x.username === USER);
      if (u && su.data && su.data.token) {
        const del = await api('/api/control/purge-user/' + u.id, {
          method: 'POST', headers: { Authorization: 'Bearer ' + at, 'X-Step-Up': su.data.token }
        });
        console.log('  \u00b7 \u6e05\u7406\u6d4b\u8bd5\u8d26\u53f7 ' + USER + ' \u2192 ' + del.status);
      }
    }
  } catch (e) {
    console.log('  \u00b7 \u6e05\u7406\u6d4b\u8bd5\u8d26\u53f7\u5931\u8d25\uff08\u4e0d\u5f71\u54cd\u672c\u8f6e\u7ed3\u8bba\uff09\uff1a' + (e && e.message));
  }

  console.log('\n' + pass + ' \u901a\u8fc7 / ' + fail + ' \u5931\u8d25');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('\u5d29\u4e86:', e && e.stack); process.exit(1); });
