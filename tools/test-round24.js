#!/usr/bin/env node
/* 第 24 轮自检 —— WebHub 列表行 / 图集 / 封面自选 / 移动端折叠菜单 /
   新拟态 / 20 天清理 / 本地缓存 / JackyBot 翻译 / 制作标签 / 说明弹窗
   ------------------------------------------------------------
   跑法：BASE=https://vvechat.onrender.com node tools/test-round24.js
   期望 26 项左右全过。 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { launch, connect, sleep } = require('./cdp.js');

// 发布弹窗要用的截图（CDP 没法直接给 file input 赋值，只能塞真的文件进去）
const SHOT_PNG = path.join(__dirname, '..', 'frontend', 'assets', 'webhub', 'forgecrew-1.jpg');
const SHOT_PNG2 = path.join(__dirname, '..', 'frontend', 'assets', 'webhub', 'forgecrew-2.jpg');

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
// 1×1 的 png —— 发布图集时拿来当截图
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
let myItemId = 0;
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

  await step('官方条目带图集：shots 第一张就是封面', async () => {
    const r = await api('/api/webhub', jh(token));
    const off = (r.data.items || []).find(i => i.official);
    assert.ok(off, '没有官方条目');
    assert.ok(Array.isArray(off.shots), '条目里没有 shots 字段');
    assert.ok(off.shots.length >= 2, '官方条目图集太少了：' + off.shots.length);
    assert.equal(off.shots[0], off.cover, '第一张不是封面');
    assert.ok(String(off.shots[0]).indexOf('/assets/webhub/') === 0, '官方图不是仓库里的静态文件：' + off.shots[0]);
  });

  await step('发一条带图集的：图进 uploads 目录，第一张是封面', async () => {
    const r = await api('/api/webhub', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ url: 'https://example.com/r24-shots', desc: '第24轮自检的图集条目', shots: [PNG1, PNG1] }) });
    assert.equal(r.status, 200, '发布失败：' + JSON.stringify(r.data));
    const it = r.data.item;
    assert.equal(it.shots.length, 2, '图集张数不对：' + it.shots.length);
    assert.equal(it.cover, it.shots[0], '第一张不是封面');
    assert.ok(String(it.cover).indexOf('/api/files/') === 0, '图没进 uploads 目录：' + it.cover);
    myItemId = it.id;
  });

  await step('图集最多 9 张：多传的挡下来', async () => {
    const r = await api('/api/webhub', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ url: 'https://example.com/r24-many', desc: '太多了', shots: new Array(10).fill(PNG1) }) });
    assert.equal(r.status, 400, 'HTTP ' + r.status);
    assert.equal(r.data && r.data.error, '截图最多 9 张', '提示不对：' + JSON.stringify(r.data));
  });

  await step('图集只有作者（管理员）能改：别人补图/删图都是 403', async () => {
    const B = 'r24b' + SUF;
    await api('/api/register', jb({ username: B, password: PASS }));
    const lb = await api('/api/login', jb({ username: B, password: PASS }));
    const tb = lb.data && lb.data.token;
    assert.ok(tb, '第二个账号登录不了');
    const add = await api('/api/webhub/' + myItemId + '/shots', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tb }, body: JSON.stringify({ image: PNG1 }) });
    assert.equal(add.status, 403, '别人补图居然过了：' + add.status);
    const del = await api('/api/webhub/' + myItemId + '/shots/0', { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + tb } });
    assert.equal(del.status, 403, '别人删图居然过了：' + del.status);
    // 作者自己可以
    const mine = await api('/api/webhub/' + myItemId + '/shots', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ image: PNG1 }) });
    assert.equal(mine.status, 200, '作者补图被挡了：' + JSON.stringify(mine.data));
    assert.equal(mine.data.shots.length, 3, '补完还是 3 张：' + mine.data.shots.length);
    const gone = await api('/api/webhub/' + myItemId + '/shots/0', { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
    assert.equal(gone.status, 200, '作者删图被挡了：' + JSON.stringify(gone.data));
    assert.equal(gone.data.shots.length, 2, '删完不是 2 张：' + gone.data.shots.length);
    assert.equal(gone.data.shots[0], mine.data.shots[1], '删掉封面以后下一张没顶上来');
  });

  await step('评论：能发、能读、只有本人能删（别人 403）', async () => {
    const r = await api('/api/webhub/' + myItemId + '/comments', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ body: '第27轮自检的评论' }) });
    assert.equal(r.status, 200, '发评论失败：' + JSON.stringify(r.data));
    const cid = r.data.comment && r.data.comment.id;
    assert.ok(cid, '没返回评论 id');
    const list = await api('/api/webhub/' + myItemId + '/comments', jh(token));
    assert.equal(list.status, 200, '读评论失败');
    assert.ok((list.data.comments || []).some(c => c.id === cid), '读不到刚发的评论');
    const empty = await api('/api/webhub/' + myItemId + '/comments', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ body: '  ' }) });
    assert.equal(empty.status, 400, '空评论没挡：' + empty.status);
    const long = await api('/api/webhub/' + myItemId + '/comments', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ body: 'x'.repeat(501) }) });
    assert.equal(long.status, 400, '超长评论没挡：' + long.status);
    const noAuth = await api('/api/webhub/' + myItemId + '/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: '没登录' }) });
    assert.equal(noAuth.status, 401, '没登录也能发评论：' + noAuth.status);
    // 别人删 → 403
    const B = 'r27b' + SUF;
    await api('/api/register', jb({ username: B, password: PASS }));
    const lb = await api('/api/login', jb({ username: B, password: PASS }));
    const tb = lb.data && lb.data.token;
    const other = await api('/api/webhub/' + myItemId + '/comments/' + cid, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + tb } });
    assert.equal(other.status, 403, '别人删评论居然过了：' + other.status);
    // 本人删 → 200
    const mine = await api('/api/webhub/' + myItemId + '/comments/' + cid, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
    assert.equal(mine.status, 200, '本人删评论被挡了：' + JSON.stringify(mine.data));
    const gone = await api('/api/webhub/' + myItemId + '/comments', jh(token));
    assert.ok(!(gone.data.comments || []).some(c => c.id === cid), '评论没删掉');
  });

  console.log('\n[1] 浏览器端');
  const { proc, wsUrl } = await launch({ width: 1440, height: 900 });
  const { send, close } = await connect(wsUrl);
  await send('Runtime.enable'); await send('Page.enable');
  const ev = async (e) => {
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
    const v = JSON.parse(r.result.value); if (v && v.__err) throw new Error(v.__err); return v;
  };
  // 异步表达式（IndexedDB / fetch）要用这个 —— ev() 那个包的是同步函数。
  const evAsync = async (e) => {
    const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true });
    return r.result && r.result.value;
  };
  const shot = async (n) => {
    const s = await send('Page.captureScreenshot', {});
    fs.writeFileSync(SHOTS + '/' + n + '.png', Buffer.from(s.data, 'base64'));
  };
  // WebHub 的卡片是异步加载的 —— 断言前先等它们真的出现。
  // 刚部署完的实例还在冷启动，不等就会误判成「一张卡片都没有」。
  const waitCards = async (min = 1) => {
    for (let i = 0; i < 30; i++) {
      const n = await ev("document.querySelectorAll('.webhub-tile').length");
      if (n >= min) return n;
      await sleep(1000);
    }
    return 0;
  };

  await send('Page.navigate', { url: BASE + '/' });
  await sleep(3500);

  // 首屏那扇「你好」的门 —— 必须用真实鼠标事件点。
  //   老脚本用 element.click()：那是直接往元素上派发，绕开了命中测试，
  //   所以它「点得动」，真人却点不动（点击先被压在门上的盖板接走）。
  await step('首屏的门：真实鼠标点一下就过（不是 element.click()）', async () => {
    const before = await ev("(()=>{const s=document.querySelector('#hello-splash'); if(!s) return null; const c=getComputedStyle(s); const r=s.getBoundingClientRect(); return {vis:c.display!=='none'&&c.opacity!=='0', w:Math.round(r.width), h:Math.round(r.height)};})()");
    assert.ok(before && before.vis, '首屏的门没出现');
    const vp = await ev("({w:innerWidth,h:innerHeight})");
    const x = Math.round(vp.w / 2), y = Math.round(vp.h / 2);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0, clickCount: 0 });
    await sleep(80);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await sleep(60);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
    await sleep(1000);
    const after = await ev("(()=>{const s=document.querySelector('#hello-splash'); const a=document.querySelector('#auth-view'); return {splash:s?getComputedStyle(s).display:'removed', auth:a?!a.classList.contains('hidden'):false};})()");
    assert.ok(after.splash === 'removed' || after.splash === 'none', '门还在：' + after.splash);
    assert.ok(after.auth, '门过了但登录页没出来');
    // 门口正中间可能正好压在语言按钮上（English）—— 后面断言用的是中文，翻回来。
    const l = await ev("document.documentElement.lang");
    if (l === 'en') await ev("(()=>{const b=document.querySelector('.lang-toggle, .lang-btn'); if(b) b.click(); return 1})()");
  });

  await ev("(()=>{const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()"); await sleep(500);
  await ev("(()=>{const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()"); await sleep(600);
  await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + A + "'); s('#auth-password','" + PASS + "'); const b=document.querySelector('#auth-submit'); if(b) b.click(); return 1})()");
  await sleep(4500);
  await ev("(()=>{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more','vve:guide-webhub'].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
  await send('Page.reload'); await sleep(4500);
  await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");

  await step('进 WebHub，每条带红色「制作」小字', async () => {
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(2000);
    await waitCards(4);
    const s = await ev("(()=>{const c=[...document.querySelectorAll('.webhub-tile')]; return {n:c.length, made:c.map(x=>{const m=x.querySelector('.webhub-made'); return m?{txt:m.textContent, size:getComputedStyle(m).fontSize, color:getComputedStyle(m).color}:null;})};})()");
    assert.ok(s.n >= 4, '条目数不对：' + s.n);
    for (const m of s.made) {
      assert.ok(m, '有条目没有「制作」标签');
      assert.equal(m.txt, '制作', '「制作」文字不对：' + m.txt);
    }
    const base = await ev("getComputedStyle(document.querySelector('.webhub-author, .webhub-official')).fontSize");
    const small = parseFloat(s.made[0].size);
    assert.ok(small < parseFloat(base), '「制作」字号没有比发布者小：' + small + ' vs ' + base);
  });

  await step('点条目：详情层打开（封面按原图比例）', async () => {
    const before = await ev("document.querySelector('#webhub-detail').hidden");
    assert.equal(before, true, '详情层一开始是开着的');
    await ev("(()=>{const c=document.querySelector('.webhub-tile'); c.click(); return 1})()");
    await sleep(900);
    const s = await ev("(()=>{const d=document.querySelector('#webhub-detail'); const p=document.querySelector('#webhub-detail-panel'); const img=document.querySelector('#webhub-detail-img'); return {hidden:d.hidden, open:d.classList.contains('open'), title:(document.querySelector('#webhub-detail-title')||{}).textContent||'', more:(document.querySelector('#webhub-detail-more')||{}).textContent||'', fit:img?getComputedStyle(img).objectFit:'', tf:p?getComputedStyle(p).transform:''};})()");
    assert.equal(s.hidden, false, '详情层没打开');
    assert.ok(s.open, '没有 open 状态');
    assert.ok(s.title.length > 0, '详情没有标题');
    assert.ok(s.more.length > 20, '详情里的「更多描述」是空的');
    assert.equal(s.fit, 'contain', '封面不是原图比例：' + s.fit);
    await shot('01-webhub-detail');
  });

  await step('列表是方块网格：桌面一行四个，封面 1:1、圆角 20px', async () => {
    const s = await ev("(()=>{const tiles=[...document.querySelectorAll('.webhub-tile')]; const tops=tiles.map(x=>Math.round(x.getBoundingClientRect().top)); const first=tops.filter(t=>t===tops[0]).length; const c=tiles[0].querySelector('.webhub-tile-cover'); const r=c.getBoundingClientRect(); const cs=getComputedStyle(c); const img=c.querySelector('img'); return {firstRow:first, n:tiles.length, w:Math.round(r.width), h:Math.round(r.height), rad:cs.borderRadius, fit:img?getComputedStyle(img).objectFit:''};})()");
    assert.ok(s.n >= 4, '条目太少：' + s.n);
    assert.equal(s.firstRow, 4, '第一行不是四个方块：' + s.firstRow);
    assert.ok(Math.abs(s.w - s.h) <= 2, '封面不是 1:1：' + s.w + 'x' + s.h);
    assert.equal(s.rad, '20px', '圆角不对：' + s.rad);
    assert.equal(s.fit, 'cover', '封面不是自动裁：' + s.fit);
    await shot('01e-webhub-grid');
  });

  await step('标题在封面下面（不压图），官方徽标压在封面上', async () => {
    const s = await ev("(()=>{const tile=document.querySelector('.webhub-tile'); const cover=tile.querySelector('.webhub-tile-cover').getBoundingClientRect(); const title=tile.querySelector('.webhub-tile-title'); const tr=title.getBoundingClientRect(); const badge=tile.querySelector('.webhub-official'); const br=badge?badge.getBoundingClientRect():null; const cs=getComputedStyle(title); return {below:tr.top >= cover.bottom - 1, weight:cs.fontWeight, badge:!!badge, badgeOnCover: br ? (br.top >= cover.top - 1 && br.left >= cover.left - 1 && br.bottom <= cover.bottom + 1) : false};})()");
    assert.ok(s.below, '标题压在封面上了');
    assert.ok(Number(s.weight) >= 600, '标题不粗：' + s.weight);
    assert.ok(s.badge, '没有官方徽标');
    assert.ok(s.badgeOnCover, '官方徽标没压在封面左上角');
  });

  await step('详情层整屏铺满：桌面左图右字两栏', async () => {
    const s = await ev("(()=>{const d=document.querySelector('#webhub-detail'); const p=document.querySelector('#webhub-detail-panel'); const lay=document.querySelector('.webhub-detail-layout'); const r=p.getBoundingClientRect(); const cs=getComputedStyle(lay); return {hidden:d.hidden, w:Math.round(r.width), vw:innerWidth, cols:cs.gridTemplateColumns.split(' ').length, left:!!document.querySelector('.webhub-detail-left'), right:!!document.querySelector('.webhub-detail-right')};})()");
    assert.equal(s.hidden, false, '详情层没打开');
    assert.ok(s.w >= s.vw - 2, '详情没有铺满全屏：' + s.w + ' / ' + s.vw);
    assert.equal(s.cols, 2, '桌面不是左图右字两栏：' + s.cols);
    assert.ok(s.left && s.right, '左右两栏少了一栏');
  });



  await step('官方徽标是低调的小标签（描边，不是实心药丸）', async () => {
    const s = await ev("(()=>{const b=document.querySelector('.webhub-official'); if(!b) return null; const c=getComputedStyle(b); return {txt:b.textContent.trim(), border:c.borderTopWidth, bg:c.backgroundColor, radius:c.borderRadius};})()");
    assert.ok(s, '没有官方徽标');
    assert.equal(s.txt, 'VVeChat官方', '徽标文字不对：' + s.txt);
    assert.ok(parseFloat(s.border) >= 1, '徽标没有描边：' + JSON.stringify(s));
    // 低调 = 半透明底或中性色，不是实心彩色药丸
    const m = /rgba?\(([^)]+)\)/.exec(s.bg);
    const p = m ? m[1].split(',').map(x => parseFloat(x)) : [];
    const solid = p.length === 3 || (p.length === 4 && p[3] >= 0.9);
    const neutral = p.length >= 3 && p[0] === p[1] && p[1] === p[2];
    assert.ok(neutral || !solid, '徽标是实心药丸：' + s.bg);
  });

  await step('详情里能翻看图集（左右箭头 + 缩略图条）', async () => {
    const s = await ev("(()=>{const strip=document.querySelector('#webhub-gallery-strip'); const shots=strip?[...strip.querySelectorAll('.webhub-shot')]:[]; return {n:shots.length, prev:!!document.querySelector('#webhub-gallery-prev'), next:!!document.querySelector('#webhub-gallery-next'), on:shots.filter(x=>x.classList.contains('is-on')).length, src:(document.querySelector('#webhub-detail-img')||{}).src||''};})()");
    assert.ok(s.n >= 2, '官方条目应该有两张以上图：' + s.n);
    assert.ok(s.prev && s.next, '没有左右箭头');
    assert.equal(s.on, 1, '选中的缩略图不只一个');
    // 点下一张 → 主图要换
    const first = s.src;
    await ev("(()=>{const b=document.querySelector('#webhub-gallery-next'); b.click(); return 1})()");
    await sleep(500);
    const after = await ev("(document.querySelector('#webhub-detail-img')||{}).src||''");
    assert.notEqual(after, first, '点了下一张，主图没换');
    await shot('01b-webhub-gallery');
    await ev("(()=>{const b=document.querySelector('#webhub-gallery-prev'); b.click(); return 1})()");
    await sleep(400);
  });

  await step('评论：发一条 → 显示出来 → 删掉', async () => {
    const before = await ev("document.querySelectorAll('#webhub-comments-list .webhub-comment').length");
    await ev("(()=>{const i=document.querySelector('#webhub-comment-input'); if(i) i.value='第27轮自检的评论'; const f=document.querySelector('#webhub-comment-form'); if(f) f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); return 1})()");
    await sleep(1800);
    const s = await ev("(()=>{const cs=[...document.querySelectorAll('#webhub-comments-list .webhub-comment')]; return {n:cs.length, txt:cs.map(x=>x.textContent).join('|')};})()");
    assert.equal(s.n, before + 1, '评论没显示出来：' + s.n + ' / ' + before);
    assert.ok(/第27轮自检的评论/.test(s.txt), '评论内容不对：' + s.txt);
    await ev("(()=>{const cs=[...document.querySelectorAll('#webhub-comments-list .webhub-comment')]; const mine=cs.find(x=>/第27轮自检的评论/.test(x.textContent)); const b=mine&&mine.querySelector('.webhub-comment-del'); if(b) b.click(); return !!b})()");
    await sleep(1500);
    const after = await ev("document.querySelectorAll('#webhub-comments-list .webhub-comment').length");
    assert.equal(after, before, '评论没删掉：' + after + ' / ' + before);
  });

  await step('ESC 关掉详情层', async () => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(700);
    const s = await ev("document.querySelector('#webhub-detail').hidden");
    assert.equal(s, true, 'ESC 没关上');
  });

  let whBackup = '';
  await step('本地备份：条目进 IndexedDB，导出的 JSON 带条目和封面', async () => {
    const cached = await evAsync("(async()=>{const db=await new Promise((res,rej)=>{const rq=indexedDB.open('vve-webhub',1); rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error);}); return await new Promise((res)=>{const tx=db.transaction('items','readonly'); const rq=tx.objectStore('items').getAll(); rq.onsuccess=()=>res((rq.result||[]).length); rq.onerror=()=>res(-1);});})()");
    assert.ok(cached >= 4, '本地缓存里没有条目：' + cached);
    // 把 anchor.click 拦下来 —— 导出是个下载，测试里拿不到文件，就把 blob 本身取回来。
    await ev("(()=>{window.__dl=null; if(!window.__dlPatched){window.__dlPatched=1; window.__oc=HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click=function(){ window.__dl={href:this.href,name:this.download}; }; const ocu=URL.createObjectURL; URL.createObjectURL=function(b){ window.__blob=b; return ocu.call(URL,b); };} return 1})()");
    await ev("(()=>{const b=document.querySelector('#webhub-backup-dl'); if(b) b.click(); return 1})()");
    await sleep(3000);
    const dl = await ev("window.__dl");
    assert.ok(dl && dl.href, '点「下载本地备份」没导出');
    assert.ok(/json$/.test(dl.name || ''), '导出的文件名不对：' + dl.name);
    const txt = await evAsync("new Promise(r=>{const fr=new FileReader(); fr.onload=()=>r(String(fr.result||'')); fr.onerror=()=>r(''); fr.readAsText(window.__blob);})");
    let data = null;
    try { data = JSON.parse(txt); } catch (e) {}
    assert.ok(data && Array.isArray(data.items) && data.items.length >= 4, '导出的 JSON 里没有条目：' + String(txt).slice(0, 120));
    assert.ok(data.covers && Object.keys(data.covers).length >= 1, '导出的 JSON 里没有封面图');
    whBackup = txt;
  });

  await step('从备份文件恢复：清空缓存再喂回去，条目回来了', async () => {
    const TMP = process.env.WH_TMP || '/workspace/tmp';
    fs.mkdirSync(TMP, { recursive: true });
    const f = path.join(TMP, 'vve-webhub-backup.json');
    fs.writeFileSync(f, whBackup || '{}');
    const cleared = await evAsync("(async()=>{const db=await new Promise((res,rej)=>{const rq=indexedDB.open('vve-webhub',1); rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error);}); await new Promise((res)=>{const tx=db.transaction('items','readwrite'); tx.objectStore('items').clear(); tx.oncomplete=()=>res(); tx.onerror=()=>res();}); return await new Promise((res)=>{const tx=db.transaction('items','readonly'); const rq=tx.objectStore('items').getAll(); rq.onsuccess=()=>res((rq.result||[]).length); rq.onerror=()=>res(-1);});})()");
    assert.equal(cleared, 0, '本地缓存没清空：' + cleared);
    await send('DOM.enable');
    const doc = await send('DOM.getDocument', { depth: -1 });
    const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#webhub-backup-file' });
    await send('DOM.setFileInputFiles', { files: [f], nodeId: node.nodeId });
    await sleep(3000);
    const n = await evAsync("(async()=>{const db=await new Promise((res,rej)=>{const rq=indexedDB.open('vve-webhub',1); rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error);}); return await new Promise((res)=>{const tx=db.transaction('items','readonly'); const rq=tx.objectStore('items').getAll(); rq.onsuccess=()=>res((rq.result||[]).length); rq.onerror=()=>res(-1);});})()");
    assert.ok(n >= 4, '恢复后本地缓存里没有条目：' + n);
    await ev("(()=>{if(window.__oc) HTMLAnchorElement.prototype.click=window.__oc; return 1})()");
  });

  await step('发布弹窗只有网址、说明、截图三样（没有源码字段）', async () => {
    await ev("(()=>{const b=document.querySelector('#webhub-add'); if(b) b.click(); return 1})()");
    await sleep(900);
    const s = await ev("(()=>{const f=document.querySelector('#webhub-file'); return {open:!document.querySelector('#modal-webhub').classList.contains('hidden'), url:!!document.querySelector('#webhub-url'), desc:!!document.querySelector('#webhub-desc'), file:!!f, multi:f?f.multiple:false, detail:!!document.querySelector('#webhub-detail-input'), setcover:!!document.querySelector('#webhub-set-cover')};})()");
    assert.ok(s.open, '发布窗口没打开');
    assert.ok(s.url && s.desc && s.file, '发布窗口缺字段：' + JSON.stringify(s));
    assert.ok(s.multi, '截图不能一次多选');
    assert.equal(s.detail, false, '发布窗口里还有「更多描述」字段');
    assert.ok(s.setcover, '没有「设为封面」');
    await shot('01c-webhub-publish');
  });

  await step('一次选多张截图，自己挑一张当封面', async () => {
    await send('DOM.enable');
    const doc = await send('DOM.getDocument', { depth: -1 });
    const node = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#webhub-file' });
    await send('DOM.setFileInputFiles', { files: [SHOT_PNG, SHOT_PNG2], nodeId: node.nodeId });
    await sleep(2500);
    let s = await ev("(()=>{const box=document.querySelector('#webhub-preview'); const picks=box?[...box.querySelectorAll('.webhub-pick')]:[]; return {n:picks.length, tag:box?(box.querySelector('.webhub-cover-tag')||{}).textContent||'':'', sel:picks.map(p=>p.classList.contains('is-sel'))};})()");
    assert.equal(s.n, 2, '预览里不是两张：' + s.n);
    assert.equal(s.tag, '封面', '第一张没标成封面：' + s.tag);
    // 选第二张，按「设为封面」
    await ev("(()=>{const p=document.querySelectorAll('#webhub-preview .webhub-pick')[1]; if(p) p.click(); return 1})()");
    await sleep(400);
    await ev("(()=>{const b=document.querySelector('#webhub-set-cover'); if(b) b.click(); return 1})()");
    await sleep(500);
    s = await ev("(()=>{const box=document.querySelector('#webhub-preview'); const picks=box?[...box.querySelectorAll('.webhub-pick')]:[]; return {tag:box?(box.querySelector('.webhub-cover-tag')||{}).textContent||'':'', first:picks[0]?picks[0].querySelector('img').src.slice(0,24):''};})()");
    assert.equal(s.tag, '封面', '换封面后没有封面标记');
    await shot('01d-webhub-pick');
    await ev("(()=>{document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");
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

  await step('WebHub 方块网格（手机上一行三个）', async () => {
    const cnt = await waitCards(4);
    assert.ok(cnt >= 4, '条目没加载出来：' + cnt);
    const s = await ev("(()=>{const tiles=[...document.querySelectorAll('.webhub-tile')]; const tops=tiles.map(x=>Math.round(x.getBoundingClientRect().top)); const first=tops.filter(t=>t===tops[0]).length; const cover=tiles[0]&&tiles[0].querySelector('.webhub-tile-cover'); const r=cover?cover.getBoundingClientRect():{width:0,height:0}; return {firstRow:first, n:tiles.length, w:Math.round(r.width), h:Math.round(r.height)};})()");
    assert.equal(s.firstRow, 3, '手机端第一行不是三个方块：' + s.firstRow);
    assert.ok(Math.abs(s.w - s.h) <= 2, '手机端封面不是 1:1：' + s.w + 'x' + s.h);
  });

  await step('点条目占满全屏 + 翻面动画', async () => {
    await waitCards(1);
    await ev("(()=>{const c=document.querySelector('.webhub-tile'); if(c) c.click(); return 1})()");
    await sleep(900);
    const s = await ev("(()=>{const d=document.querySelector('#webhub-detail'); const p=document.querySelector('#webhub-detail-panel'); const lay=document.querySelector('.webhub-detail-layout'); const r=p.getBoundingClientRect(); return {hidden:d.hidden, w:Math.round(r.width), vw:window.innerWidth, rad:getComputedStyle(p).borderRadius, cols:getComputedStyle(lay).gridTemplateColumns.split(' ').length};})()");
    assert.equal(s.hidden, false, '详情没打开');
    assert.ok(s.w >= s.vw - 2, '详情没有占满全屏：' + s.w + ' / ' + s.vw);
    assert.equal(s.rad, '0px', '全屏了还有圆角：' + s.rad);
    assert.equal(s.cols, 1, '手机上不是上下堆叠的一栏：' + s.cols);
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
      after = await ev("(()=>{const b=document.querySelector('.jb-translate'); const body=document.querySelector('.webhub-tile'); return {label:b?(b.textContent||'').trim():'', text:(body&&body.textContent)||''};})()");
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

  await step('说明弹窗：WebHub 讲到了图集和制作', async () => {
    // 回到 WebHub，点它自己的「说明」按钮 —— 别用顶栏那个（那讲的是当前页）。
    await ev("(()=>{const b=document.querySelector('.side-nav-item[data-pane=webhub]'); if(b) b.click(); return 1})()");
    await sleep(1200);
    await ev("(()=>{const b=document.querySelector('#webhub-info'); if(b) b.click(); return 1})()");
    await sleep(900);
    const open = await ev("!document.querySelector('#modal-guide').classList.contains('hidden')");
    assert.ok(open, '说明弹窗没打开');
    // 说明是一页一页翻的 —— WebHub 那几页的字都攒起来一起看。
    let all = '';
    for (let i = 0; i < 8; i++) {
      const txt = await ev("(()=>{const b=document.querySelector('#guide-body'); return (b&&b.textContent)||''})()");
      all += txt;
      const done = await ev("(()=>{const b=document.querySelector('#guide-next'); return b?(b.textContent||''):''})()");
      if (/开始使用|Start using/.test(done)) break;
      await ev("(()=>{const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()");
      await sleep(350);
    }
    assert.ok(/翻看|图集|截图|screenshot|gallery/i.test(all), '说明里没讲图集：' + all.slice(0, 200));
    assert.ok(/制作|Made/.test(all), '说明里没讲「制作」：' + all.slice(0, 200));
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
