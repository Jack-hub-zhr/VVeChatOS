#!/usr/bin/env node
/* 第 24 轮自检 —— WebHub 翻面详情 / 移动端折叠菜单 / 新拟态 /
   20 天清理 / 本地缓存 / JackyBot 翻译 / 制作标签 / 说明弹窗
   ------------------------------------------------------------
   跑法：BASE=https://vvechat.onrender.com node tools/test-round24.js
   期望 18 项左右全过。 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const SHOTS = process.env.SHOTS || '/workspace/shots/round24';
fs.mkdirSync(SHOTS, { recursive: true });
const SUF = String(Date.now()).slice(-6);
const A = 'r24a' + SUF;
const PASS = 'R24Pass123';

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
const jb = o => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
const jh = (t) => ({ headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t } });

async function main() {
  console.log('第 24 轮自检 —— ' + BASE);
  const h = await api('/api/health').catch(() => null);
  if (!h || h.status !== 200) { console.error('连不上 ' + BASE); process.exit(1); }

  await api('/api/register', jb({ username: A, password: PASS }));
  const la = await api('/api/login', jb({ username: A, password: PASS }));
  const token = la.data && la.data.token;
  assert.ok(token, '登录拿不到 token');

  console.log('\n[0] 后端契约');
  await step('POST /api/translate：契约正确（翻得出 / 上游额度用完给 503）', async () => {
    const r = await api('/api/translate', { ...jh(token), method: 'POST', body: JSON.stringify({ text: '你好世界' }) });
    if (r.status === 200) {
      assert.ok(r.data && typeof r.data.text === 'string' && r.data.text.length, '200 了但没返回译文');
      assert.ok(/[A-Za-z]/.test(r.data.text), '译文里没有英文：' + r.data.text);
    } else {
      // 公共翻译服务的免费额度是按 IP 计的，用完了就是 503 ——
      // 契约本身要正确：状态码 503 + 那句约定的提示。
      assert.equal(r.status, 503, 'HTTP ' + r.status + ' ' + JSON.stringify(r.data));
      assert.equal(r.data && r.data.error, '翻译服务暂时不可用', '503 的文案不对：' + JSON.stringify(r.data));
      console.log('      （本次上游额度用完，走的是 503 分支 —— 部署到线上再验真实翻译）');
    }
  });
  await step('POST /api/translate 空内容报 400', async () => {
    const r = await api('/api/translate', { ...jh(token), method: 'POST', body: JSON.stringify({ text: '  ' }) });
    assert.equal(r.status, 400, 'HTTP ' + r.status);
  });
  await step('POST /api/translate 未登录被挡', async () => {
    const r = await api('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'x' }) });
    assert.equal(r.status, 401, 'HTTP ' + r.status);
  });
  await step('WebHub 条目带 detail 字段', async () => {
    const r = await api('/api/webhub', jh(token));
    assert.equal(r.status, 200);
    const items = r.data.items || [];
    assert.ok(items.length >= 4, '条目数不对：' + items.length);
    assert.ok('detail' in items[0], '条目里没有 detail 字段');
    assert.ok(items.some(i => String(i.url).indexOf('chronogrid') >= 0), '没有 ChronoGrid 那条');
    assert.ok(items.some(i => (i.detail || '').length > 20), 'detail 是空的');
  });

  console.log('\n[1] 浏览器端');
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
  };
  // WebHub 的卡片是异步加载的 —— 断言前先等它们真的出现。
  // 刚部署完的实例还在冷启动，不等就会误判成「一张卡片都没有」。
  const waitCards = async (min = 1) => {
    for (let i = 0; i < 30; i++) {
      const n = await ev("document.querySelectorAll('.webhub-card').length");
      if (n >= min) return n;
      await sleep(1000);
    }
    return 0;
  };

  await send('Page.navigate', { url: BASE + '/' });
  await sleep(3500);
  await ev("(()=>{const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()"); await sleep(500);
  await ev("(()=>{const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()"); await sleep(600);
  await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + A + "'); s('#auth-password','" + PASS + "'); const b=document.querySelector('#auth-submit'); if(b) b.click(); return 1})()");
  await sleep(4500);
  await ev("(()=>{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more','vve:guide-webhub'].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
  await send('Page.reload'); await sleep(4500);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  await step('进 WebHub，卡片带红色「制作」小字', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(2000);
    await waitCards(4);
    const s = await ev("(()=>{const c=[...document.querySelectorAll('.webhub-card')]; return {n:c.length, made:c.map(x=>{const m=x.querySelector('.webhub-made'); return m?{txt:m.textContent, size:getComputedStyle(m).fontSize, color:getComputedStyle(m).color}:null;})};})()");
    assert.ok(s.n >= 4, '卡片数不对：' + s.n);
    for (const m of s.made) {
      assert.ok(m, '有卡片没有「制作」标签');
      assert.equal(m.txt, '制作', '「制作」文字不对：' + m.txt);
    }
    const base = await ev("getComputedStyle(document.querySelector('.webhub-author, .webhub-official')).fontSize");
    const small = parseFloat(s.made[0].size);
    assert.ok(small < parseFloat(base), '「制作」字号没有比发布者小：' + small + ' vs ' + base);
  });

  await step('点卡片：翻面动画 + 详情层打开', async () => {
    const before = await ev("document.querySelector('#webhub-detail').hidden");
    assert.equal(before, true, '详情层一开始是开着的');
    await ev("(()=>{const c=document.querySelector('.webhub-card'); c.click(); return 1})()");
    await sleep(900);
    const s = await ev("(()=>{const d=document.querySelector('#webhub-detail'); const p=document.querySelector('#webhub-detail-panel'); const img=document.querySelector('#webhub-detail-img'); return {hidden:d.hidden, open:d.classList.contains('open'), title:(document.querySelector('#webhub-detail-title')||{}).textContent||'', more:(document.querySelector('#webhub-detail-more')||{}).textContent||'', fit:img?getComputedStyle(img).objectFit:'', tf:p?getComputedStyle(p).transform:''};})()");
    assert.equal(s.hidden, false, '详情层没打开');
    assert.ok(s.open, '没有 open 状态');
    assert.ok(s.title.length > 0, '详情没有标题');
    assert.ok(s.more.length > 20, '详情里的「更多描述」是空的');
    assert.equal(s.fit, 'contain', '封面不是原图比例：' + s.fit);
    await shot('01-webhub-detail');
  });

  await step('ESC 关掉详情层', async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(700);
    const s = await ev("document.querySelector('#webhub-detail').hidden");
    assert.equal(s, true, 'ESC 没关上');
  });

  console.log('\n[2] 移动端');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.reload'); await sleep(4500);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  await step('底栏只剩四个（聊天/AI/发现/日常）', async () => {
    const s = await ev("(()=>{const items=[...document.querySelectorAll('.rail-nav .side-nav-item')]; return items.map(b=>({pane:b.dataset.pane, shown:getComputedStyle(b).display!=='none'}));})()");
    const shown = s.filter(x => x.shown).map(x => x.pane).sort();
    assert.equal(shown.length, 4, '底栏不是四个：' + JSON.stringify(shown));
    assert.deepEqual(shown, ['ai', 'chats', 'discover', 'moment'], '留错了：' + JSON.stringify(shown));
  });

  await step('左上角折叠菜单里有 WebHub 和设置', async () => {
    const s = await ev("(()=>{const w=document.querySelector('#mm-webhub'); const m=document.querySelector('#mm-settings'); return {w:!!w, m:!!m, wl:(w&&w.querySelector('.mm-label')||{}).textContent||'', ml:(m&&m.querySelector('.mm-label')||{}).textContent||''};})()");
    assert.ok(s.w, '折叠菜单里没有 WebHub');
    assert.ok(s.m, '折叠菜单里没有设置');
    assert.ok(s.wl.length > 0, 'WebHub 那项没有文字标签');
  });

  await step('折叠菜单里没有「我的资料」（列表顶部那行头像才是入口）', async () => {
    const s = await ev("(()=>{const sheet=document.querySelector('#mobile-menu-sheet'); const rows=[...sheet.children].map(c=>(c.textContent||'').trim()).filter(Boolean); return {rows:rows, hasProfile: rows.some(t=>/我的资料|My profile/.test(t))};})()");
    assert.equal(s.hasProfile, false, '折叠菜单里还有「我的资料」：' + JSON.stringify(s.rows));
  });

  await step('折叠菜单点 WebHub 能切过去', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-mobile-menu'); if(b) b.click(); return 1})()");
    await sleep(700);
    await ev("(()=>{const b=document.querySelector('#mm-webhub'); if(b) b.click(); return 1})()");
    await sleep(1500);
    const s = await ev("!document.querySelector('#webhub-view').classList.contains('hidden')");
    assert.ok(s, '没切到 WebHub');
  });

  await step('WebHub 一排一个', async () => {
    const cnt = await waitCards(4);
    assert.ok(cnt >= 4, '卡片没加载出来：' + cnt);
    const s = await ev("(()=>{const g=document.querySelector('#webhub-grid'); const cs=getComputedStyle(g); const tops=[...document.querySelectorAll('.webhub-card')].map(x=>Math.round(x.getBoundingClientRect().top)); const first=tops.filter(t=>t===tops[0]); return {cols:cs.gridTemplateColumns, firstRow:first.length, n:tops.length};})()");
    assert.equal(String(s.cols).split(' ').length, 1, '不是一列：' + s.cols);
    assert.equal(s.firstRow, 1, '第一行不止一个：' + s.firstRow);
  });

  await step('点卡片占满全屏 + 翻面动画', async () => {
    await waitCards(1);
    await ev("(()=>{const c=document.querySelector('.webhub-card'); if(c) c.click(); return 1})()");
    await sleep(900);
    const s = await ev("(()=>{const d=document.querySelector('#webhub-detail'); const p=document.querySelector('#webhub-detail-panel'); const r=p.getBoundingClientRect(); return {hidden:d.hidden, w:Math.round(r.width), vw:window.innerWidth, rad:getComputedStyle(p).borderRadius};})()");
    assert.equal(s.hidden, false, '详情没打开');
    assert.ok(s.w >= s.vw - 2, '详情没有占满全屏：' + s.w + ' / ' + s.vw);
    assert.equal(s.rad, '0px', '全屏了还有圆角：' + s.rad);
    await shot('02-mobile-webhub-detail');
    await ev("(()=>{document.querySelector('#webhub-detail-close').click(); return 1})()");
    await sleep(600);
  });

  await step('英文界面：公开内容下有 JackyBot 翻译条，点一下能翻成英文', async () => {
    await ev("(()=>{const b=document.querySelector('#btn-lang'); if(b) b.click(); return 1})()");
    await sleep(1600);
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(2500);
    const bar = await ev("(()=>{const b=document.querySelector('.jb-translate'); return b?{txt:(b.textContent||'').trim(), hasAvatar:!!b.querySelector('.avatar')}:null})()");
    assert.ok(bar, '英文界面下没有翻译条');
    assert.ok(bar.hasAvatar, '翻译条上没有 JackyBot 头像');
    assert.ok(/Translate by JackyBot/.test(bar.txt), '翻译条文字不对：' + bar.txt);
    // 点一下，等它翻（模型可能要走十几秒）
    await ev("(()=>{const b=document.querySelector('.jb-translate'); if(b) b.click(); return 1})()");
    let after = null;
    for (let i = 0; i < 45; i++) {
      await sleep(1000);
      after = await ev("(()=>{const b=document.querySelector('.jb-translate'); const body=document.querySelector('.webhub-card-body'); return {label:b?(b.textContent||'').trim():'', text:(body&&body.textContent)||''};})()");
      if (/Show the original|显示原文/.test(after.label)) break;
    }
    assert.ok(/Show the original|显示原文/.test(after.label), '翻译没完成：' + after.label + ' / ' + after.text.slice(0, 60));
    assert.ok(/[A-Za-z]/.test(after.text), '没翻成英文：' + after.text.slice(0, 80));
    // 点翻译条不能连带把卡片点开 —— 详情层不该被弹出来。
    const opened = await ev("!document.querySelector('#webhub-detail').hidden");
    assert.equal(opened, false, '点翻译条把详情层也顶出来了');
    await shot('03-en-translate');
  });

  console.log('\n[3] 设计语言 / 设置 / 说明');
  await step('面板是毛玻璃：半透明 + 有模糊', async () => {
    const s = await ev("(()=>{const e=document.querySelector('.list-pane'); const c=getComputedStyle(e); const bf=c.backdropFilter||c.webkitBackdropFilter||'none'; const m=/rgba?\\(([^)]+)\\)/.exec(c.backgroundColor); const p=m?m[1].split(',').map(x=>parseFloat(x)):[]; return {bf, alpha:p.length>3?p[3]:1};})()");
    const bm=/blur\(([0-9.]+)px\)/.exec(s.bf);
    assert.ok(bm && Number(bm[1]) > 0, '面板没有模糊：' + s.bf);
    assert.ok(s.alpha < 1, '面板不是半透明：' + s.alpha);
  });

  await step('新拟态：按钮有双向软阴影', async () => {
    const s = await ev("getComputedStyle(document.querySelector('.icon-btn')).boxShadow");
    assert.ok(s && s !== 'none', '按钮没有阴影');
    assert.ok(s.split('),').length >= 2 || (s.match(/px/g) || []).length >= 4, '不是双向阴影：' + s);
  });

  await step('设置里有内存管理，占用能显示', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=more]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    const s = await ev("(()=>{const u=document.querySelector('#pref-memory-usage'); const c=document.querySelector('#pref-memory-clear'); const t=document.querySelector('#toggle-cache-chat'); return {usage:u?(u.textContent||''):'', clear:!!c, toggle:!!t};})()");
    assert.ok(s.clear, '没有清理按钮');
    assert.ok(s.toggle, '没有本地缓存开关');
    assert.ok(/KB|MB|B/.test(s.usage), '占用没显示：' + s.usage);
  });

  await step('说明弹窗：WebHub 讲到了翻面和制作', async () => {
    // 回到 WebHub，点它自己的「说明」按钮 —— 别用顶栏那个（那讲的是当前页）。
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    await ev("(()=>{const b=document.querySelector('#webhub-info'); if(b) b.click(); return 1})()");
    await sleep(900);
    const body = await ev("(()=>{const b=document.querySelector('#guide-body'); return {open:!document.querySelector('#modal-guide').classList.contains('hidden'), txt:(b&&b.textContent)||''};})()");
    assert.ok(body.open, '说明弹窗没打开');
    // 说明会用当前界面的语言 —— 中英文都认
    assert.ok(/翻|flip/i.test(body.txt), '说明里没讲翻面：' + body.txt.slice(0, 140));
    assert.ok(/制作|Made/.test(body.txt), '说明里没讲「制作」：' + body.txt.slice(0, 140));
  });

  await step('说明弹窗：设置页讲了内存管理', async () => {
    await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); const b=document.querySelector('.side-nav-item[data-pane=more]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    await ev("(()=>{const b=document.querySelector('#btn-guide'); if(b) b.click(); return 1})()");
    await sleep(900);
    // 说明是一页一页翻的 —— 翻到底，把每页的字都攒起来。
    let all = '';
    for (let i = 0; i < 12; i++) {
      const txt = await ev("(()=>{const b=document.querySelector('#guide-body'); return (b&&b.textContent)||''})()");
      all += txt;
      const done = await ev("(()=>{const b=document.querySelector('#guide-next'); return b?(b.textContent||''):''})()");
      if (/开始使用|Start using/.test(done)) break;
      await ev("(()=>{const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
      await sleep(350);
    }
    assert.ok(/内存|缓存|Memory|cache/i.test(all), '说明里没讲内存管理：' + all.slice(0, 200));
  });

  close();
  try { proc.kill(); } catch (_) {}
  console.log('\n结果：' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('CRASH', e && e.stack); process.exit(1); });
