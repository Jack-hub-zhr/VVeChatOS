#!/usr/bin/env node
/* HIG 层次层自检
   ------------------------------------------------------------
   frontend/hig.css 是纯 CSS 层，最容易出的问题是「写了但没生效」：
   被同优先级规则盖掉、媒体查询写错、或者只在某个视口下成立。
   所以这里直接问浏览器：这些属性此刻到底是不是那个值。

   断言的六条规矩（来自 apple-design-skill 的 HIG）：
     ① 内容层不做玻璃 —— 文字、列表、聊天区只有底色，没有模糊
     ② 功能层才有玻璃 —— 顶栏 / 导航 / 聊天头部是轻模糊
     ③ 导航选中态单色 —— 一个颜色只表一件事
     ④ 次要文字对比度 ≥ 4.5:1
     ⑤ 移动端命中区 ≥ 44pt
     ⑥ 浮动标签栏不能压住内容

   跟仓库里其它浏览器脚本一样，跑在本地开发服务器上：
     DB_FILE=/tmp/hig.db PORT=3000 node server.js
     node tools/test-hig-layer.js
   （端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000，app.js 第 8 行）
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'higuser';
const PASS = 'QaPass123';
const sleepP = (ms) => new Promise(r => setTimeout(r, ms));

const PROBE = "(()=>{\nconst bf = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e) : null; };\nconst nums = (s) => { const out = []; let cur = ''; for (const ch of String(s)) { if ((ch >= '0' && ch <= '9') || ch === '.') cur += ch; else if (cur) { out.push(parseFloat(cur)); cur = ''; } } if (cur) out.push(parseFloat(cur)); return out; };\nconst blurOf = (sel) => { const s = bf(sel); if (!s) return null; const v = (s.backdropFilter || s.webkitBackdropFilter || 'none'); const i = v.indexOf('blur('); if (i < 0) return { raw: v, px: 0 }; const rest = v.slice(i + 5); const j = rest.indexOf('px)'); return { raw: v, px: j > 0 ? parseFloat(rest.slice(0, j)) : 0 }; };\nconst visibleBoxes = (sel) => { const out = []; for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) out.push({ cls: (e.className || '').toString().slice(0, 30), w: r.width, h: r.height }); } return out; };\nconst toRgb = (c) => { c = String(c).trim(); if (c.charAt(0) === '#') { let h = c.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join(''); if (h.length < 6) return null; return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; } const n = nums(c); return n.length >= 3 ? n.slice(0,3) : null; };\nconst lum = (c) => { const v = toRgb(c); if (!v) return null; const f = v.map(x => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };\nconst contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); if (l1 == null || l2 == null) return null; const hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + 0.05) / (lo + 0.05); };\nconst active = document.querySelector('.side-nav-item.active');\nconst ic = active ? active.querySelector('.side-nav-ic') : null;\nconst root = getComputedStyle(document.documentElement);\nconst muted2 = root.getPropertyValue('--muted-2').trim();\nconst padOf = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).paddingBottom : null; };\nreturn {\n  content: ['.app-shell', '.list-pane', '.right-pane'].map(s => ({ sel: s, blur: blurOf(s) })),\n  floats: ['.topbar', '.rail-pane', '.chat-header'].map(s => ({ sel: s, blur: blurOf(s) })),\n  nav: active ? { color: getComputedStyle(active).color, bgImage: getComputedStyle(active).backgroundImage, icBg: ic ? getComputedStyle(ic).backgroundColor : null, icImg: ic ? getComputedStyle(ic).backgroundImage : null } : null,\n  muted2: muted2,\n  contrast: contrast(muted2, 'rgb(255,255,255)'),\n  iconBtns: visibleBoxes('.icon-btn'),\n  navItem: (visibleBoxes('.side-nav-item')[0] || null),\n  panePad: padOf('.pane'),\n  chatPad: padOf('.chat-messages')\n};\n})()";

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

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('拿不到 /api/health');
  } catch (e) {
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：');
    console.error('  DB_FILE=/tmp/hig.db PORT=3000 node server.js');
    process.exit(1);
  }
  // 账号可能已经存在（重跑同一台服务器），那就直接登录
  let reg = await api('/api/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  if (reg.status !== 200) {
    const lg = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: PASS }),
    });
    assert.equal(lg.status, 200, '注册和登录都失败：' + JSON.stringify(reg.data) + ' / ' + JSON.stringify(lg.data));
  }

  const launched = await launch({ width: 1440, height: 900 });
  const proc = launched.proc;
  try {
    const { send, close } = await connect(launched.wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Page.navigate', { url: BASE + '/' });
    await sleepP(2600);
    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleepP(900);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleepP(900);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleepP(3500);

    // 先确认真的进了主界面 —— 否则下面量的是登录页的节点
    const st = await ev("(function(){return {cls: document.body.className, authField: !!document.querySelector('#auth-username')};})()");
    assert.ok(/app-active/.test(st.cls), '没进主界面：' + JSON.stringify(st));

    let d = await ev(PROBE);

    await step('内容层不带模糊（app-shell / 列表 / 右栏）', () => {
      for (const c of d.content) {
        assert.ok(c.blur, '找不到 ' + c.sel);
        assert.equal(c.blur.px, 0, c.sel + ' 还在模糊：' + c.blur.raw);
      }
    });

    await step('功能层有轻玻璃，且半径 ≤ 20px', () => {
      for (const f of d.floats) {
        assert.ok(f.blur, '找不到 ' + f.sel);
        assert.ok(f.blur.px > 0, f.sel + ' 没有玻璃：' + f.blur.raw);
        assert.ok(f.blur.px <= 20, f.sel + ' 模糊太大（会糊成磨砂）：' + f.blur.px + 'px');
      }
    });

    await step('导航选中态是单色，不是渐变药丸', () => {
      assert.ok(d.nav, '没有选中项');
      assert.ok(!/gradient/i.test(d.nav.bgImage), '选中项还带渐变底：' + d.nav.bgImage);
      assert.ok(!/gradient/i.test(d.nav.icImg || ''), '选中图标还带渐变：' + d.nav.icImg);
    });

    await step('次要文字对比度 ≥ 4.5:1', () => {
      assert.ok(d.contrast != null, '算不出对比度（--muted-2 = ' + d.muted2 + '）');
      assert.ok(d.contrast >= 4.5, '--muted-2 (' + d.muted2 + ') 只有 ' + d.contrast.toFixed(2) + ':1');
    });

    await step('桌面端命中区正常（HIG 桌面最小 28pt）', () => {
      assert.ok(d.iconBtns.length, '量不到可见的 .icon-btn');
      for (const b of d.iconBtns) {
        assert.ok(b.w >= 28 && b.h >= 28, b.cls + ' 只有 ' + b.w + '×' + b.h + '（桌面最小 28pt）');
      }
      assert.ok(d.iconBtns.some(b => b.w >= 36), '没有 ≥36px 的主图标按钮');
    });

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleepP(1200);
    d = await ev(PROBE);

    await step('移动端命中区 ≥ 44pt', () => {
      assert.ok(d.iconBtns.length && d.navItem, '量不到命中区');
      for (const b of d.iconBtns) {
        assert.ok(b.w >= 44 && b.h >= 44, b.cls + ' 只有 ' + b.w + '×' + b.h + '（移动端 44pt）');
      }
      assert.ok(d.navItem.h >= 44, '导航项只有 ' + d.navItem.h + 'px 高');
    });

    await step('浮动标签栏不压住内容（滚动容器底部留白 ≥ 66px）', () => {
      assert.ok(d.panePad, '量不到列表底部留白');
      assert.ok(parseFloat(d.panePad) >= 66, '列表底部只留了 ' + d.panePad);
      assert.ok(parseFloat(d.chatPad) >= 66, '聊天区底部只留了 ' + d.chatPad);
    });

    close();
  } finally {
    proc.kill();
  }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });
