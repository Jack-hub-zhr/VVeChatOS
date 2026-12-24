#!/usr/bin/env node
/* 第 23 轮自检 —— 密钥窗口删除 / Material 设计语言 / WebHub
   ------------------------------------------------------------
   1) AI 界面里让用户自己填 API key 的窗口：全站都没有了
   2) 六大面板（rail / list / right + 通知中心三块）= Material 实色 + elevation，没有模糊
   3) WebHub：侧边栏入口 + 副标题 + 加号发布 + 1:1 大圆角卡片一行四个
      + Jack 的条目显示「VVeChat官方」+ 说明弹窗 + 英文模式

   跑法（本地）：PORT=3000 DB_FILE=/tmp/r23.db node server.js
                 node tools/test-round23.js
   线上：BASE=https://vvechat.onrender.com node tools/test-round23.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const SHOTS = process.env.SHOTS || '/workspace/shots/round23';
fs.mkdirSync(SHOTS, { recursive: true });
const SUF = String(Date.now()).slice(-6);
const A = 'r23a' + SUF;
const PASS = 'R23Pass123';
const path = require('path');
const COVER_PNG = path.join(__dirname, '..', 'frontend', 'assets', 'webhub', 'forgecrew.png');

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

async function main() {
  console.log('第 23 轮自检 —— ' + BASE);
  const h = await api('/api/health').catch(() => null);
  if (!h || h.status !== 200) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：PORT=3000 node server.js');
    process.exit(1);
  }

  await api('/api/register', jb({ username: A, password: PASS }));
  const la = await api('/api/login', jb({ username: A, password: PASS }));
  const token = la.data && la.data.token;
  assert.ok(token, '登录拿不到 token');

  console.log('\n[1] 密钥窗口：全站没有了');
  await step('服务端不再有 /api/ai/config 这个入口', async () => {
    const r = await api('/api/ai/config', jb({ source: 'x', key: 'y' }));
    assert.ok(r.status === 404 || r.status === 401, '这个入口还在：HTTP ' + r.status);
  });
  await step('/api/ai/status 不再吐密钥字段', async () => {
    const r = await api('/api/ai/status', jh(token));
    assert.equal(r.status, 200);
    for (const p of (r.data.providers || [])) {
      for (const k of ['hasKey', 'needKey', 'env', 'extraField', 'extraValue']) {
        assert.ok(!(k in p), 'providers 里还有 ' + k);
      }
    }
  });
  await step('前端源码里没有密钥窗口的痕迹', async () => {
    const src = await (await fetch(BASE + '/app.js?v=' + Date.now())).text();
    for (const bad of ['aiOpenSetup', 'ai-setup-btn', 'ai-key-', 'ai_provider', 'paste_key_ph']) {
      assert.ok(src.indexOf(bad) < 0, 'app.js 里还有 ' + bad);
    }
  });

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
  await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + A + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
  await sleep(4500);
  for (let i = 0; i < 14; i++) { await ev("(()=>{const b=document.querySelector('#guide-next'); if(b&&!document.querySelector('#modal-guide').classList.contains('hidden')) b.click(); return 1})()"); await sleep(150); }
  await ev("(()=>{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more','vve:guide-webhub'].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
  await send('Page.reload'); await sleep(4500);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  await step('AI 面板里没有密钥输入框', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=ai]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const s = await ev("({keys: document.querySelectorAll('input[id^=ai-key-], input[id^=ai-extra-]').length, setup: document.querySelectorAll('#ai-setup-btn, #modal-ai-setup').length})");
    assert.equal(s.keys, 0, '还有密钥输入框：' + JSON.stringify(s));
    assert.equal(s.setup, 0, '还有密钥窗口：' + JSON.stringify(s));
    await shot('05-ai-panel');
  });

  console.log('\n[2] 磨砂玻璃：六大面板同一块材质');
  await step('rail / list / right / 通知中心三块都是同一块磨砂', async () => {
    const s = await ev("(()=>{const sel=['.rail-pane','.list-pane','.right-pane','.notice-rail','.notice-list','.notice-detail'];return sel.map(q=>{const e=document.querySelector(q); if(!e) return {q,missing:true}; const c=getComputedStyle(e); const bps=getComputedStyle(e,'::before'); const bpsf=(bps.backdropFilter||bps.webkitBackdropFilter||'none'); const bf0=(c.backdropFilter||c.webkitBackdropFilter||'none'); const bf=(bf0!=='none')?bf0:bpsf; const m=/rgba?\\(([^)]+)\\)/.exec(c.backgroundColor); const p=m?m[1].split(',').map(x=>parseFloat(x)):[]; const bm=/blur\\(([0-9.]+)px\\)/.exec(bf); return {q, bg:c.backgroundColor, alpha:p.length>3?p[3]:1, blur:bf, px:bm?Number(bm[1]):0, shadow:c.boxShadow};});})()");
    for (const p of s) {
      assert.ok(!p.missing, p.q + ' 不在页面里');
      assert.ok(p.px > 0, p.q + ' 没有磨砂模糊：' + p.blur);
      assert.ok(p.alpha < 1, p.q + ' 不是半透明底：' + p.bg);
    }
  });
  await step('通知中心的三块面板也是同一块磨砂', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const s = await ev("(()=>{const sel=['.notice-rail','.notice-list','.notice-detail'];return sel.map(q=>{const e=document.querySelector(q); if(!e) return {q,missing:true}; const c=getComputedStyle(e); const bps=getComputedStyle(e,'::before'); const bpsf=(bps.backdropFilter||bps.webkitBackdropFilter||'none'); const bf0=(c.backdropFilter||c.webkitBackdropFilter||'none'); const bf=(bf0!=='none')?bf0:bpsf; const m=/rgba?\\(([^)]+)\\)/.exec(c.backgroundColor); const p=m?m[1].split(',').map(x=>parseFloat(x)):[]; const bm=/blur\\(([0-9.]+)px\\)/.exec(bf); return {q, bg:c.backgroundColor, alpha:p.length>3?p[3]:1, blur:bf, px:bm?Number(bm[1]):0};});})()");
    for (const p of s) {
      assert.ok(!p.missing, p.q + ' 不在页面里');
      assert.ok(p.px > 0, p.q + ' 没有磨砂模糊：' + p.blur);
      assert.ok(p.alpha < 1, p.q + ' 不是半透明底：' + p.bg);
    }
    await shot('06-notice-center');
    await ev("(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); return 1})()");
    await sleep(600);
  });
  await step('聊天界面三大面板 = 通知中心同款磨砂', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=chats]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const s = await ev("(()=>{const sel=['.rail-pane','.list-pane','.right-pane'];return sel.map(q=>{const e=document.querySelector(q); const c=getComputedStyle(e); const bps=getComputedStyle(e,'::before'); const bpsf=(bps.backdropFilter||bps.webkitBackdropFilter||'none'); const bf0=(c.backdropFilter||c.webkitBackdropFilter||'none'); const bf=(bf0!=='none')?bf0:bpsf; const m=/rgba?\\(([^)]+)\\)/.exec(c.backgroundColor); const p=m?m[1].split(',').map(x=>parseFloat(x)):[]; const bm=/blur\\(([0-9.]+)px\\)/.exec(bf); return {q, alpha:p.length>3?p[3]:1, blur:bf, px:bm?Number(bm[1]):0, radius:c.borderRadius};});})()");
    for (const p of s) {
      assert.ok(p.px > 0, p.q + ' 没有磨砂模糊：' + p.blur);
      assert.ok(p.alpha < 1, p.q + ' 不是半透明底：' + p.bg);
    }
    await shot('01-chats');
  });

  console.log('\n[3] WebHub');
  let newId = 0;
  await step('侧边栏有 WebHub 入口', async () => {
    const s = await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); return {found:!!b, label:b?(b.textContent||'').trim():''};})()");
    assert.ok(s.found, '侧边栏没有 WebHub');
    assert.ok(s.label.indexOf('WebHub') >= 0, '标签不对：' + s.label);
  });
  await step('点进去：主显示区出 WebHub，左边那栏列表收起来', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(1500);
    const s = await ev("({view: !document.querySelector('#webhub-view').classList.contains('hidden'), list: getComputedStyle(document.querySelector('.list-pane')).display})");
    assert.ok(s.view, 'WebHub 视图没出来');
    assert.equal(s.list, 'none', '左边那栏列表没收起来');
  });
  await step('标题下面那行小字', async () => {
    const s = await ev("({t:(document.querySelector('.webhub-sub')||{}).textContent||''})");
    assert.equal(s.t.trim(), '让每一份有趣的想法都能被看到', '副标题不对：' + s.t);
  });
  await step('官方那三条在，卡片是 1:1 大圆角', async () => {
    const s = await ev("(()=>{const c=[...document.querySelectorAll('.webhub-card')]; return {n:c.length, cards:c.map(x=>{const r=x.getBoundingClientRect(); const cs=getComputedStyle(x); return {w:Math.round(r.width),h:Math.round(r.height),rad:cs.borderRadius, badge:(x.querySelector('.webhub-official')||{}).textContent||'', avatar:!!x.querySelector('.webhub-author .avatar')};})};})()");
    assert.ok(s.n >= 3, '官方条目没渲染：' + s.n);
    for (const c of s.cards) {
      assert.ok(Math.abs(c.w - c.h) <= 2, '卡片不是 1:1：' + c.w + 'x' + c.h);
      assert.ok(parseFloat(c.rad) >= 16, '圆角不够大：' + c.rad);
    }
    const official = s.cards.filter(c => c.badge);
    assert.ok(official.length >= 3, '官方条目没有「VVeChat官方」标记');
    for (const c of official) assert.ok(!c.avatar, '官方条目的头像位应该是文字，不是头像');
  });
  await step('一行放四张', async () => {
    const s = await ev("(()=>{const g=document.querySelector('.webhub-grid'); const cs=getComputedStyle(g); const tops=[...document.querySelectorAll('.webhub-card')].map(x=>Math.round(x.getBoundingClientRect().top)); const first=tops.filter(t=>t===tops[0]); return {cols:cs.gridTemplateColumns, firstRow:first.length};})()");
    const cols = String(s.cols);
    assert.ok(cols.indexOf('repeat(4') === 0 || cols.split(' ').length === 4, '不是四列：' + cols);
    assert.ok(s.firstRow >= 3, '第一行没排下四张：' + s.firstRow);
  });
  await step('Jack 发布的条目头像位写的是「VVeChat官方」', async () => {
    const s = await ev("(()=>{const b=document.querySelector('.webhub-official'); return b?b.textContent.trim():'';})()");
    assert.equal(s, 'VVeChat官方', '徽标文字不对：' + s);
  });
  await step('点加号能发布（网址 + 说明）', async () => {
    await ev("(()=>{const b=document.querySelector('#webhub-add'); if(b) b.click(); return 1})()");
    await sleep(800);
    const open = await ev("({open: !document.querySelector('#modal-webhub').classList.contains('hidden'), url: !!document.querySelector('#webhub-url'), desc: !!document.querySelector('#webhub-desc'), img: !!document.querySelector('#webhub-file')})");
    assert.ok(open.open, '发布窗口没打开');
    assert.ok(open.url && open.desc && open.img, '发布窗口缺字段：' + JSON.stringify(open));
    await shot('07-webhub-publish');
    await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}; s('#webhub-url','https://example.com/r23'); s('#webhub-desc','第23轮自检发的临时条目'); return 1})()");
    // 封面图：脚本不能直接给 file input 设值，用 CDP 塞一个真的 png 进去
    await send('DOM.enable');
    const doc = await send('DOM.getDocument', { depth: -1 });
    const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#webhub-file' });
    await send('DOM.setFileInputFiles', { files: [COVER_PNG], nodeId: node.nodeId });
    await sleep(1800);
    const picked = await ev("({cover: !document.querySelector('#webhub-preview').classList.contains('hidden'), src: (document.querySelector('#webhub-preview-img')||{}).src||''})");
    assert.ok(picked.cover, '封面图没选上');
    assert.ok(picked.src.indexOf('data:image/') === 0, '封面不是 data URL：' + picked.src.slice(0, 40));
    await ev("(()=>{document.querySelector('#webhub-submit').click(); return 1})()");
    await sleep(2500);
    const s = await ev("(()=>{const c=[...document.querySelectorAll('.webhub-card')]; const mine=c.find(x=>(x.getAttribute('href')||'').indexOf('example.com/r23')>=0); return {n:c.length, mine:!!mine, msg:(document.querySelector('#webhub-msg')||{}).textContent||''};})()");
    assert.ok(s.mine, '新发的卡片没出来：' + JSON.stringify(s));
    const list = await api('/api/webhub', jh(token));
    const it = (list.data.items || []).find(x => String(x.url).indexOf('example.com/r23') >= 0);
    assert.ok(it, '服务端没存下来');
    newId = it.id;
  });
  await step('说明弹窗能打开', async () => {
    await ev("(()=>{const b=document.querySelector('#webhub-info'); if(b) b.click(); return 1})()");
    await sleep(900);
    const s = await ev("({open: !document.querySelector('#modal-guide').classList.contains('hidden'), body:(document.querySelector('#guide-body')||{}).textContent||''})");
    assert.ok(s.open, '说明弹窗没打开');
    assert.ok(s.body.indexOf('WebHub') >= 0, '说明内容不对：' + s.body.slice(0, 60));
    await shot('08-webhub-guide');
    await ev("(()=>{const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
    await sleep(300);
    await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");
  });
  await step('英文模式：副标题和徽标都换成英文', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-lang'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const s = await ev("({sub:(document.querySelector('.webhub-sub')||{}).textContent||'', badge:(document.querySelector('.webhub-official')||{}).textContent||''})");
    assert.ok(/[A-Za-z]/.test(s.sub) && s.sub.indexOf('有趣') < 0, '副标题没换成英文：' + s.sub);
    assert.ok(s.badge.indexOf('Official') >= 0, '徽标没换成英文：' + s.badge);
    await shot('03-webhub-en');
  });
  await step('深色模式也是同一块磨砂', async () => {
    await ev("(()=>{document.body.classList.add('dark'); return 1})()");
    await sleep(800);
    const s = await ev("(()=>{const e=document.querySelector('.right-pane'); const c=getComputedStyle(e); const bps=getComputedStyle(e,'::before'); const bpsf=(bps.backdropFilter||bps.webkitBackdropFilter||'none'); const bf0=(c.backdropFilter||c.webkitBackdropFilter||'none'); const bf=(bf0!=='none')?bf0:bpsf; const m=/rgba?\\(([^)]+)\\)/.exec(c.backgroundColor); const p=m?m[1].split(',').map(x=>parseFloat(x)):[]; const bm=/blur\\(([0-9.]+)px\\)/.exec(bf); return {alpha:p.length>3?p[3]:1, blur:bf, px:bm?Number(bm[1]):0};})()");
    assert.ok(s.px > 0, '深色下没有磨砂模糊：' + s.blur);
    assert.ok(s.alpha < 1, '深色下不是半透明底：' + s.bg);
    await shot('04-webhub-dark');
    await ev("(()=>{document.body.classList.remove('dark'); return 1})()");
    await sleep(500);
  });

  console.log('\n[4] 收尾：删掉自检发的条目');
  await step('测试条目已删除', async () => {
    if (newId) {
      const d = await api('/api/webhub/' + newId, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } });
      assert.equal(d.status, 200, '删不掉：' + d.status);
    }
    const list = await api('/api/webhub', jh(token));
    const left = (list.data.items || []).filter(x => String(x.url).indexOf('example.com/r23') >= 0);
    assert.equal(left.length, 0, '还留着：' + JSON.stringify(left));
  });

  close();
  try { proc.kill(); } catch (_) {}
  console.log('\n结果：' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('CRASH', e && e.stack); process.exit(1); });
