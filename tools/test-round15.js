#!/usr/bin/env node
/* 第 15 轮自检 —— 五件事
   ------------------------------------------------------------
   1) 说明窗口：顶栏「?」随时能调出当前页说明；设置页能挑一页重看
   3) 日常照片：按原图比例，不裁成 1:1
   4) 免费源池：>= 10 个「额度会自己回来」的源，Cloudflare 还要 Account ID
   5) 头像 emoji 面板：iPad / 手机上不拥挤、能滚、弹窗不是正方形
   6) 封面趋同：换封面后整页染上同色（雾化玻璃，背景不抢眼）

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     PORT=3000 DB_FILE=/tmp/r15.db node server.js
     node tools/test-round15.js
*/
'use strict';

const assert = require('assert');
const fs = require('fs');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'r15user';
const PASS = 'R15Pass123';
// 管理员口令不写进仓库 —— 跑之前用 VV_ADMIN_PASS=xxx node tools/test-round15.js 传进来
const ADMIN = { u: 'Jack', p: process.env.VV_ADMIN_PASS || '' };
const SHOTS = '/workspace/shots/round15';
fs.mkdirSync(SHOTS, { recursive: true });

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
function jbody(o) {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) };
}
function jget(token) {
  return { headers: { Authorization: 'Bearer ' + token } };
}

const GUIDE_PROBE = "(function(){const m=document.querySelector('#modal-guide'); if(!m||m.classList.contains('hidden')) return {open:false}; const t=document.querySelector('#guide-tabs'); const vis=t&&!t.classList.contains('hidden')&&t.getBoundingClientRect().height>0; return {open:true, title:((m.querySelector('.guide-title')||{}).textContent||'').trim(), dots:m.querySelectorAll('.guide-dot').length, tabs:t?t.querySelectorAll('.guide-tab').length:0, tabsVisible:!!vis, next:((m.querySelector('#guide-next')||{}).textContent||'').trim()};})()";

const IMG_SETUP = "(function(){var mk=function(w,h,c){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"'+w+'\" height=\"'+h+'\"><rect width=\"'+w+'\" height=\"'+h+'\" fill=\"'+c+'\"/></svg>');};var old=document.getElementById('r15-img-probe'); if(old) old.remove();var host=document.createElement('div'); host.id='r15-img-probe'; host.innerHTML='<div class=\"moment-post\"><div class=\"imgs\"><img id=\"r15-wide\" src=\"'+mk(400,200,'rgb(200,60,60)')+'\"><img id=\"r15-tall\" src=\"'+mk(200,400,'rgb(60,60,200)')+'\"></div></div><div class=\"moment-detail-imgs\"><img id=\"r15-dwide\" src=\"'+mk(400,200,'rgb(200,60,200)')+'\"></div><div class=\"moment-imgs\"><div class=\"moment-img\"><img id=\"r15-p\" src=\"'+mk(200,400,'rgb(60,60,200)')+'\"></div></div>'; (document.querySelector('#moment-view')||document.body).appendChild(host); return 1;})()";
const IMG_MEASURE = "(function(){var g=function(e){var r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),fit:getComputedStyle(e).objectFit,ar:getComputedStyle(e).aspectRatio,loaded:!!(e.complete&&e.naturalWidth>0)};}; var w=document.getElementById('r15-wide'),t=document.getElementById('r15-tall'),d=document.getElementById('r15-dwide'),p=document.getElementById('r15-p'); if(!w||!t||!d||!p) return {none:1}; return {wide:g(w),tall:g(t),dwide:g(d),prev:g(p)};})()";

const EMOJI_PROBE = "(function(){const m=document.querySelector('#modal-avatar-picker'); if(!m||m.classList.contains('hidden')) return {open:false}; const card=m.querySelector('.modal-card-sm'); const gr=m.querySelector('.emoji-picker-grid'); const pk=m.querySelector('.emoji-pick'); const body=m.querySelector('.modal-body'); const picks=Array.from(m.querySelectorAll('.emoji-pick')); const last=picks[picks.length-1]; const r=card.getBoundingClientRect(); const gs=getComputedStyle(gr); const grr=gr.getBoundingClientRect(); const lr=last?last.getBoundingClientRect():null; return {open:true, cardW:Math.round(r.width), cardH:Math.round(r.height), ratio:+(r.height/r.width).toFixed(3), pickW:pk?Math.round(pk.getBoundingClientRect().width):0, pickH:pk?Math.round(pk.getBoundingClientRect().height):0, n:picks.length, gridH:gr?gr.clientHeight:0, scrollH:gr?gr.scrollHeight:0, gridBottom:Math.round(grr.bottom), lastBottom:lr?Math.round(lr.bottom):0, cols:gs.gridTemplateColumns, oflow:gs.overflowY, bodyH:body?body.clientHeight:0, bodyScroll:body?body.scrollHeight:0, cardBottom:Math.round(r.bottom), vh:innerHeight};})()";

const TINT_PROBE = "(function(){const v=document.querySelector('#moment-view'); if(!v) return {none:1}; const cs=getComputedStyle(v); const post=v.querySelector('.moment-post'); return {tinted:v.classList.contains('tinted'), tint:cs.getPropertyValue('--cover-tint').trim(), a:cs.getPropertyValue('--cover-tint-a').trim(), b:cs.getPropertyValue('--cover-tint-b').trim(), bg:cs.backgroundImage.slice(0,60), postBg:post?getComputedStyle(post).backgroundColor:''};})()";

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：PORT=3000 node server.js');
    process.exit(1);
  }

  const reg = await api('/api/register', jbody({ username: USER, password: PASS }));
  if (reg.status !== 200) {
    const lg = await api('/api/login', jbody({ username: USER, password: PASS }));
    if (lg.status !== 200) throw new Error('注册和登录都失败');
  }

  const { proc, wsUrl } = await launch({ width: 390, height: 844 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      const v = JSON.parse(r.result.value);
      if (v && v.__err) throw new Error(v.__err);
      return v;
    };
    const shot = async (n) => { const s = await send('Page.captureScreenshot', {}); fs.writeFileSync(SHOTS + '/' + n + '.png', Buffer.from(s.data, 'base64')); };
    const click = async (sel, wait = 700) => { await ev("(()=>{const e=document.querySelector('" + sel + "'); if(!e) return 'no:'+'" + sel + "'; e.click(); return 1})()"); await sleep(wait); };
    const closeGuide = () => ev("(()=>{const g=document.querySelector('#modal-guide'); if(g) g.classList.add('hidden'); return 1})()");
    // 图片要等解码完才能量尺寸 —— 刚插进 DOM 时 naturalWidth 还是 0。
    const measureImgs = async () => { await ev(IMG_SETUP); await sleep(900); return await ev(IMG_MEASURE); };
    // 头像选择器在「编辑资料」弹窗里面 —— 先确保资料弹窗开着。
    const openAvatar = async () => {
      await click('#btn-edit-avatar', 900);
      const open = await ev("!!document.querySelector('#modal-avatar-picker:not(.hidden)')");
      if (!open) {
        await click('#btn-profile', 900);
        await click('#btn-edit-profile', 900);
        await click('#btn-edit-avatar', 1300);
      }
    };

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2600);
    await ev("(()=>{const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(()=>{const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(3500);

    console.log('\n[1] 说明窗口加回来了');
    await step('登录后第一次仍会弹「聊天」说明（老行为没坏）', async () => {
      const d = await ev(GUIDE_PROBE);
      assert.ok(d.open, '没有自动弹说明');
      assert.ok(d.dots >= 3, '页数太少：' + d.dots);
    });
    await step('顶栏有「?」按钮', async () => {
      const d = await ev("(()=>{const b=document.querySelector('#btn-guide'); return {exists:!!b, w:b?Math.round(b.getBoundingClientRect().width):0};})()");
      assert.ok(d.exists, '没有 #btn-guide');
      assert.ok(d.w > 0, '「?」按钮被隐藏了（宽度 ' + d.w + '）');
    });
    await step('点「?」能调出当前页说明（页签收起，直接讲这一页）', async () => {
      await closeGuide();
      await click('#btn-guide', 800);
      const d = await ev(GUIDE_PROBE);
      assert.ok(d.open, '点了「?」没反应');
      assert.ok(!d.tabsVisible, '讲单页时不该显示页签');
      assert.ok(d.title.length > 1, '没有标题');
      assert.ok(d.dots >= 3, '页数太少：' + d.dots);
    });
    await step('「下一步」能一路翻完并关闭', async () => {
      const d0 = await ev(GUIDE_PROBE);
      for (let i = 0; i < d0.dots; i++) { await ev("(()=>{const b=document.querySelector('#guide-next'); if(b) b.click(); return 1})()"); await sleep(220); }
      const d = await ev(GUIDE_PROBE);
      assert.ok(!d.open, '看完了还开着');
    });
    await step('设置页「重看一遍」能挑页（5 个页签）', async () => {
      await click('.side-nav-item[data-pane="more"]', 1400);
      await click('#pref-guide-row', 900);
      const d = await ev(GUIDE_PROBE);
      assert.ok(d.open, '点了「重看」没反应');
      assert.ok(d.tabsVisible, '没显示页签');
      assert.equal(d.tabs, 5, '页签数不对：' + d.tabs);
    });
    await shot('01-guide-pick');
    await step('点「日常」页签就讲日常', async () => {
      await ev("(()=>{const b=Array.from(document.querySelectorAll('#guide-tabs .guide-tab')).find(x=>x.dataset.guidePage==='moment'); if(!b) return 'no-tab'; b.click(); return 1})()");
      await sleep(600);
      const d = await ev(GUIDE_PROBE);
      assert.ok(d.open, '弹窗关了');
      assert.ok(!d.tabsVisible, '选完页签后该收起');
      assert.ok(d.dots >= 3, '日常的说明页数不对：' + d.dots);
      assert.ok(d.title.length > 1, '日常的说明没标题');
    });
    await shot('02-guide-moment');
    await step('手动看说明不会清掉别的页的「看过」标记', async () => {
      const KEYS = ['vve:guide-chats', 'vve:guide-ai', 'vve:moment-guide-done', 'vve:guide-discover', 'vve:guide-more'];
      await ev("(()=>{[" + KEYS.map(k => "'" + k + "'").join(',') + "].forEach(k=>localStorage.setItem(k,'1')); return 1})()");
      await closeGuide();
      await click('#btn-guide', 700);
      const seen = await ev("[" + KEYS.map(k => "localStorage.getItem('" + k + "')").join(',') + "].join(',')");
      assert.equal(seen, '1,1,1,1,1', '标记被清了：' + seen);
    });
    await closeGuide();

    console.log('\n[1b] 面板圆角 —— Safari 上不能变成方形');
    await step('三个大面板和顶栏按钮的圆角是设计值，没被清零', async () => {
      // 手机上列表栏是通栏抽屉（border-radius:0 是设计），所以切桌面量
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      await sleep(900);
      const d = await ev("(function(){const g=(s)=>{const e=document.querySelector(s); if(!e) return null; const cs=getComputedStyle(e); return {r:cs.borderRadius};}; return {rail:g('.rail-pane'), list:g('.list-pane'), right:g('.right-pane'), btn:g('.icon-btn')};})()");
      assert.ok(d.rail && d.list && d.right, '面板没找到');
      assert.ok(parseFloat(d.rail.r) >= 20, '左侧栏圆角不对：' + d.rail.r);
      assert.ok(parseFloat(d.list.r) >= 20, '列表栏圆角不对：' + d.list.r);
      assert.ok(parseFloat(d.right.r) >= 20, '右侧面板圆角不对：' + d.right.r);
      assert.ok(parseFloat(d.btn.r) >= 40, '顶栏按钮不是胶囊：' + d.btn.r);
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(700);
    });
    await step('圆角是经典圆弧，不是 squircle 方角', async () => {
      // corner-shape 只有 Chrome 139+ 认；Safari/iOS 一直是经典圆弧。
      // 全局写 squircle 会让 Chrome 截图里的正圆变方角 —— 和 iPad 对不上。
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      await sleep(700);
      const d = await ev("(function(){const bad=[]; for(const sh of document.styleSheets){let rs; try{rs=sh.cssRules;}catch(e){continue;} const walk=(list)=>{for(const r of list){ if(r.cssRules){walk(r.cssRules); continue;} if(!r.style) continue; const v=r.style.getPropertyValue('corner-shape'); if(v && (v.toLowerCase().indexOf('squircle')>=0 || v.indexOf('superellipse(2)')>=0)) bad.push((r.selectorText||'?')+' => '+v); }}; walk(rs);} const e=document.querySelector('#btn-bell'); const cs=e?getComputedStyle(e):null; return {bad:bad, computed: cs?cs.cornerShape:null};})()");
      assert.equal(d.bad.length, 0, '还有规则在用 squircle：' + d.bad.join(' | '));
      const c = String(d.computed || '');
      assert.ok(c.toLowerCase().indexOf('squircle') < 0 && c.indexOf('superellipse(2)') < 0, '按钮还是 squircle 方角：' + c);
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(500);
    });
    await step('功能层回到原设计：通透，没有磨砂模糊', async () => {
      // 手机上顶栏本来就有不透明底（!important 0.72），底色得在桌面下量
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
      await sleep(900);
      const d = await ev("(function(){const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const cs=getComputedStyle(e); return {bg:cs.backgroundColor, bf:cs.backdropFilter};}; return {top:q('.topbar'), rail:q('.rail-pane'), chat:q('.chat-header')};})()");
      for (const k of ['top', 'rail', 'chat']) {
        assert.ok(d[k], k + ' 没找到');
        assert.equal(d[k].bf, 'none', k + ' 还有磨砂模糊（壁纸被糊成方板）：' + d[k].bf);
      }
      // 底色回到 style.css 里的原设计值（浅色）
      assert.equal(d.rail.bg, 'rgba(255, 255, 255, 0.32)', '导航条底色跟原设计不一致：' + d.rail.bg);
      assert.equal(d.top.bg, 'rgba(255, 255, 255, 0.2)', '顶栏底色跟原设计不一致：' + d.top.bg);
      assert.equal(d.chat.bg, 'rgba(255, 255, 255, 0.2)', '聊天头底色跟原设计不一致：' + d.chat.bg);
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(700);
    });

    await step('有圆角的玻璃层都不带 backdrop-filter（背景不会溢出成方块）', async () => {
      const d = await ev("(function(){const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const cs=getComputedStyle(e); return {bf:cs.backdropFilter, r:cs.borderRadius};}; return {rail:q('.rail-pane'), list:q('.list-pane'), right:q('.right-pane'), btn:q('.icon-btn'), card:q('.modal-card'), notice:q('.notice-rail'), tab:q('.tabbar'), top:q('.topbar')};})()");
      // 这几个都有圆角，带上 backdrop-filter 浏览器就不裁圆角 —— 背景会溢出成方块
      for (const k of ['rail', 'list', 'right', 'btn', 'card', 'notice']) {
        assert.ok(d[k], k + ' 元素没找到');
        assert.equal(d[k].bf, 'none', k + ' 还带着 backdrop-filter —— 浏览器不按 border-radius 裁剪它，背景会溢出成方块：' + d[k].bf);
      }
      if (d.tab) assert.equal(d.tab.bf, 'none', 'tab 还带着 backdrop-filter：' + d.tab.bf);
      // 通栏的顶栏没有圆角，但它原来的 16px 磨砂把壁纸糊掉了 —— 也得撤
      assert.ok(d.top && d.top.bf === 'none', '顶栏还有磨砂模糊：' + (d.top && d.top.bf));
    });

    console.log('\n[3] 日常照片按原图比例');
    await click('.side-nav-item[data-pane="moment"]', 1600);
    await step('列表里的横图竖图都按原比例，不裁成方块', async () => {
      await sleep(700);
      const d = await measureImgs();
      assert.ok(d.wide && d.wide.loaded, '探针图没解码出来');
      const wideRatio = d.wide.w / d.wide.h;
      const tallRatio = d.tall.w / d.tall.h;
      assert.ok(Math.abs(wideRatio - 2) < 0.12, '横图比例不对：' + wideRatio.toFixed(2) + '（应为 2）');
      assert.ok(Math.abs(tallRatio - 0.5) < 0.12, '竖图比例不对：' + tallRatio.toFixed(2) + '（应为 0.5）');
      assert.equal(d.wide.fit, 'contain', 'object-fit 不是 contain：' + d.wide.fit);
      assert.ok(!/^1\s*\/\s*1$/.test(d.wide.ar), '还是 aspect-ratio 1/1：' + d.wide.ar);
    });
    await step('详情页的大图同样不裁', async () => {
      const d = await measureImgs();
      const r = d.dwide.w / d.dwide.h;
      assert.ok(Math.abs(r - 2) < 0.12, '详情图比例不对：' + r.toFixed(2));
      assert.equal(d.dwide.fit, 'contain', '详情图 object-fit 不是 contain');
    });
    await step('发日常的预览图也不裁', async () => {
      const d = await measureImgs();
      const r = d.prev.w / d.prev.h;
      assert.ok(Math.abs(r - 0.5) < 0.12, '预览图比例不对：' + r.toFixed(2));
      assert.equal(d.prev.fit, 'contain', '预览图 object-fit 不是 contain');
    });

    console.log('\n[6] 封面趋同');
    await step('换官方封面后整页染上封面色', async () => {
      await click('#btn-cover-pick', 900);
      await click('#cover-grid .cover-item[data-id="cov-03"]', 1400);
      const d = await ev(TINT_PROBE);
      assert.ok(d.tinted, '页面没有加 tinted');
      assert.equal(String(d.tint).toLowerCase(), '#226866', '主色不对：' + d.tint);
      assert.ok(/rgba\(/.test(d.a), '页面底色没写进去：' + d.a);
      assert.ok(/rgba\(/.test(d.b), '卡片色没写进去：' + d.b);
      assert.ok(d.bg.indexOf('gradient') >= 0, '页面底没有渐变：' + d.bg);
    });
    await shot('03-cover-tint');
    await step('换另一张封面，主色跟着换', async () => {
      await click('#btn-cover-pick', 900);
      await click('#cover-grid .cover-item[data-id="cov-02"]', 1400);
      const d = await ev(TINT_PROBE);
      assert.equal(String(d.tint).toLowerCase(), '#75395a', '主色没跟着换：' + d.tint);
    });
    await step('底色够淡（alpha 不超过 0.25），不抢眼', async () => {
      const d = await ev(TINT_PROBE);
      const m = /rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/.exec(d.a || '');
      assert.ok(m, '底色格式不对：' + d.a);
      const al = Number(m[1]);
      assert.ok(al <= 0.25, '底色太浓：alpha=' + al);
    });

    console.log('\n[5] emoji 面板适配');
    await step('手机上（390×844）每格够大、网格能滚、弹窗不是正方形', async () => {
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(500);
      await click('.side-nav-item[data-pane="more"]', 1400);
      await openAvatar();
      const d = await ev(EMOJI_PROBE);
      assert.ok(d.open, '头像选择器没打开');
      assert.ok(d.ratio < 0.95 || d.ratio > 1.05, '弹窗还是正方形（高宽比 ' + d.ratio + '）');
      assert.ok(d.pickW >= 46, '每格只有 ' + d.pickW + 'px，太挤');
      assert.ok(d.pickH >= 46, '每格只有 ' + d.pickH + 'px 高');
      assert.ok(d.gridH >= 240, '网格可视高度只有 ' + d.gridH + 'px');
      assert.ok(d.lastBottom <= d.gridBottom + 1, '最后一个 emoji 被裁了（' + d.lastBottom + ' > ' + d.gridBottom + '）');
      assert.ok(d.cardBottom <= d.vh, '弹窗超出屏幕：' + d.cardBottom + ' > ' + d.vh);
      console.log('      [emoji] ' + JSON.stringify(d));
      assert.ok(d.oflow === 'auto' || d.oflow === 'scroll', 'overflow-y=' + d.oflow);
    });
    await shot('04-emoji-phone');
    await step('iPad（820×1180）同样不拥挤', async () => {
      await ev("(()=>{const b=document.querySelector('#modal-avatar-picker [data-close]'); if(b) b.click(); return 1})()");
      await send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 2, mobile: true });
      await sleep(700);
      await openAvatar();
      const d = await ev(EMOJI_PROBE);
      assert.ok(d.open, '头像选择器没打开');
      assert.ok(d.pickW >= 46, '每格只有 ' + d.pickW + 'px');
      assert.ok(d.gridH >= 240, '网格可视高度只有 ' + d.gridH + 'px');
      assert.ok(d.lastBottom <= d.gridBottom + 1, '最后一个 emoji 被裁了');
      assert.ok(d.ratio < 0.95 || d.ratio > 1.05, '弹窗还是正方形');
    });
    await shot('05-emoji-ipad');
    await ev("(()=>{const b=document.querySelector('#modal-avatar-picker [data-close]'); if(b) b.click(); return 1})()");

    console.log('\n[4b] AI 密钥配置入口（管理员）');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: BASE + '/' });
    await sleep(3000);
    await ev("(()=>{const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(()=>{const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(()=>{const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + ADMIN.u + "'); s('#auth-password','" + ADMIN.p + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(4200);
    for (let i = 0; i < 8; i++) { await ev("(()=>{const b=document.querySelector('#guide-next'); if(b&&!document.querySelector('#modal-guide').classList.contains('hidden')) b.click(); return 1})()"); await sleep(200); }
    await click('.side-nav-item[data-pane="ai"]', 2600);
    await step('管理员能看到「接入免费模型密钥」入口', async () => {
      const d = await ev("(()=>{const b=document.querySelector('#ai-setup-btn'); if(!b) return {none:1}; const r=b.getBoundingClientRect(); return {vis:r.width>0&&r.height>0, hidden:b.classList.contains('hidden'), disabled:b.disabled};})()");
      assert.ok(!d.none, '没有 #ai-setup-btn');
      assert.ok(d.vis && !d.hidden, '按钮不可见');
      assert.ok(!d.disabled, '按钮是禁用的');
    });
    await step('点开能列出全部源，Cloudflare 还要 Account ID', async () => {
      await click('#ai-setup-btn', 1300);
      const d = await ev("(()=>{const m=document.querySelector('#modal-ai-setup'); if(!m) return {none:1}; const pl=m.querySelector('#ai-key-pollinations'); return {open:true, keys:m.querySelectorAll('input[id^=ai-key-]').length, cfKey:!!m.querySelector('#ai-key-cloudflare'), cf:!!m.querySelector('#ai-extra-cloudflare'), envHints:m.querySelectorAll('.ai-provider-env').length, plEnabled:!!pl && !pl.disabled};})()");
      assert.ok(d.open, '弹窗没打开');
      assert.ok(d.keys >= 13, '源只有 ' + d.keys + ' 个');
      assert.ok(d.cfKey, '没有 Cloudflare 的密钥输入框');
      assert.ok(d.cf, '没有 Cloudflare 的 Account ID 输入框');
      assert.ok(d.envHints > 0, '没有显示环境变量名（部署会丢密钥）');
      assert.ok(d.plEnabled, 'Pollinations 的可选密钥框被禁用了');
    });
    await shot('07-ai-setup');

    close();
  } finally {
    proc.kill();
  }

  console.log('\n[4] 免费源池（后端接口）');
  if (!ADMIN.p) {
    console.log('  · 跳过管理员相关检查（没给 VV_ADMIN_PASS）');
    console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
    process.exit(fail ? 1 : 0);
  }
  const admin = await api('/api/login', jbody({ username: ADMIN.u, password: ADMIN.p }));
  assert.equal(admin.status, 200, '管理员登录失败');
  const at = admin.data.token;
  const st = await api('/api/ai/status', jget(at));
  assert.equal(st.status, 200, '拿不到 /api/ai/status');
  const ps = st.data.providers;
  await step('provider 至少 10 个', async () => {
    assert.ok(ps.length >= 10, '只有 ' + ps.length + ' 个：' + ps.map(p => p.id).join(','));
  });
  await step('每个源都带环境变量名（设了它，部署不会丢密钥）', async () => {
    const noEnv = ps.filter(p => !Array.isArray(p.env));
    assert.equal(noEnv.length, 0, '没有 env 字段：' + noEnv.map(p => p.id).join(','));
    const pl = ps.find(p => p.id === 'pollinations');
    assert.ok(pl && pl.env.indexOf('POLLINATIONS_API_KEY') >= 0, 'Pollinations 没给环境变量名');
  });
  await step('分钟级限流不再被当成额度用尽（别把能用的源躺平 6 小时）', async () => {
    const src = fs.readFileSync(__dirname + '/../server.js', 'utf8');
    assert.ok(/retryAfter > 300/.test(src), '429 没按 retry-after 分级');
    assert.ok(/upstream\.status === 429\) aiSourceCooledDown\(entry\.id, retryAfter, false\)/.test(src), '分钟级 429 还在走 6 小时冷却');
  });
  await step('上游硬错（400/404）立刻换源，不重试干等', async () => {
    const src = fs.readFileSync(__dirname + '/../server.js', 'utf8');
    assert.ok(/upstream\.status < 500 && upstream\.status !== 429/.test(src), '硬错还在重试');
  });
  await step('用户显式挑的源，冷却中也照样试一次', async () => {
    const src = fs.readFileSync(__dirname + '/../server.js', 'utf8');
    assert.ok(/const wanted = catalog\.find\(/.test(src), '还在从 pool 里找（冷却中的源会被吞掉）');
  });
  await step('源全挂时给的是「下一步怎么做」，不是一串上游英文', async () => {
    const src = fs.readFileSync(__dirname + '/../server.js', 'utf8');
    assert.ok(src.indexOf('接入免费模型密钥') >= 0, '错误文案没告诉用户去接密钥');
  });
  await step('「额度会自己回来」的源都在池子里', async () => {
    const want = ['siliconflow', 'modelscope', 'groq', 'cerebras', 'pollinations', 'gemini', 'zhipu', 'qiniu', 'cloudflare', 'nvidia', 'openrouter'];
    const have = ps.map(p => p.id);
    const miss = want.filter(x => have.indexOf(x) < 0);
    assert.equal(miss.length, 0, '少了：' + miss.join(','));
  });
  await step('Cloudflare 多了 Account ID 输入框，没配时不算可用', async () => {
    const cf = ps.find(p => p.id === 'cloudflare');
    assert.ok(cf, '没有 cloudflare');
    assert.equal(cf.extraField, 'account_id', '没有 extraField');
    assert.equal(cf.ready, false, '没配 Account ID 却显示可用');
  });
  await step('Account ID 能存能取', async () => {
    const v = '0123456789abcdef0123456789abcdef';
    const put = await api('/api/ai/config', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at }, body: JSON.stringify({ source: 'cloudflare:account_id', key: v }) });
    assert.equal(put.status, 200, '存 Account ID 失败：' + JSON.stringify(put.data));
    const st2 = await api('/api/ai/status', jget(at));
    const cf = st2.data.providers.find(p => p.id === 'cloudflare');
    assert.equal(cf.extraValue, v, '取回来的值不对：' + cf.extraValue);
    const clean = await api('/api/ai/config', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at }, body: JSON.stringify({ source: 'cloudflare:account_id', key: '' }) });
    assert.equal(clean.status, 200, '清理失败');
  });
  await step('新增的免费模型都进了目录', async () => {
    const put = await api('/api/ai/config', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at }, body: JSON.stringify({ source: 'cloudflare:account_id', key: '' }) });
    const ids = (put.data.models || []).map(m => m.id);
    const want = ['zp-glm-4-7-flash', 'qn-conatus', 'cf-qwen3-8-27b', 'cf-glm-4-7-flash', 'nv-deepseek-v4', 'nv-qwen3-32b', 'or-qwen3-32b'];
    const miss = want.filter(x => ids.indexOf(x) < 0);
    assert.equal(miss.length, 0, '少了：' + miss.join(','));
  });
  await step('没填 key 的源不算可用（不会瞎报能聊）', async () => {
    const st3 = await api('/api/ai/status', jget(at));
    const qn = st3.data.providers.find(p => p.id === 'qiniu');
    assert.equal(qn.hasKey, false, '测试库里居然有七牛的 key');
    assert.equal(qn.ready, false, '没 key 却可用');
  });

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
