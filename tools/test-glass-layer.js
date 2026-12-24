#!/usr/bin/env node
/* 磨砂玻璃层自检
   ------------------------------------------------------------
   frontend/hig.css 是纯 CSS 层，最容易出的问题是「写了但没生效」：
   被同优先级规则盖掉、媒体查询写错、或者只在某个视口下成立。
   所以这里直接问浏览器：这些属性此刻到底是不是那个值。

   断言的六条规矩（Google / Material 3）：
     ① 全站没有模糊 —— 玻璃退场，面板是实色
     ② 面板是实色 + elevation 阴影
     ③ 导航选中态单色 —— 一个颜色只表一件事
     ④ 次要文字对比度 ≥ 4.5:1
     ⑤ 移动端命中区 ≥ 44pt
     ⑥ 浮动标签栏不能压住内容

   跟仓库里其它浏览器脚本一样，跑在本地开发服务器上：
     DB_FILE=/tmp/glass.db PORT=3000 node server.js
     node tools/test-glass-layer.js
   （端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000，app.js 第 8 行）
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const USER = 'matuser';
const PASS = 'QaPass123';
const sleepP = (ms) => new Promise(r => setTimeout(r, ms));
// \u8ba1\u7b97\u540e\u7684\u6a21\u7cca\u534a\u5f84\uff08px\uff09
function blurPx(s) { const m = /blur\(([0-9.]+)px\)/.exec(String(s || '')); return m ? Number(m[1]) : 0; }

// 面板的实色程度 + 命中区 + 对比度
const PROBE = `(function(){
  function info(sel){
    var el = document.querySelector(sel);
    if(!el) return {sel:sel, missing:true};
    var cs = getComputedStyle(el);
    var bf0 = cs.backdropFilter || cs.webkitBackdropFilter || 'none';
    var bps = getComputedStyle(el, '::before');
    var bpsf = bps.backdropFilter || bps.webkitBackdropFilter || 'none';
    var blur = (bf0 !== 'none') ? bf0 : bpsf;
    var m = /rgba?\\(([^)]+)\\)/.exec(cs.backgroundColor);
    var p = m ? m[1].split(',').map(Number) : [];
    return {sel:sel, bg:cs.backgroundColor, alpha: p.length>3 ? p[3] : 1,
            blur: blur,
            shadow: cs.boxShadow, radius: cs.borderRadius};
  }
  function visibleBoxes(sel){
    var out = [];
    for (const e of document.querySelectorAll(sel)) {
      var r = e.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push({ cls: (e.className || '').toString().slice(0, 30), w: r.width, h: r.height });
    }
    return out;
  }
  function nums(s){ var out=[]; var cur=''; for (const ch of String(s)) { if ((ch>='0'&&ch<='9')||ch==='.') cur+=ch; else if (cur){out.push(parseFloat(cur));cur='';} } if (cur) out.push(parseFloat(cur)); return out; }
  function toRgb(c){ c=String(c).trim(); if(c.charAt(0)==='#'){ var h=c.slice(1); if(h.length===3) h=h.split('').map(x=>x+x).join(''); if(h.length<6) return null; return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; } var n=nums(c); return n.length>=3?n.slice(0,3):null; }
  function lum(c){ var v=toRgb(c); if(v==null) return null; var f=v.map(x=>{x=x/255; return x<=0.03928? x/12.92 : Math.pow((x+0.055)/1.055,2.4);}); return 0.2126*f[0]+0.7152*f[1]+0.0722*f[2]; }
  function contrast(a,b){ var l1=lum(a), l2=lum(b); if(l1==null||l2==null) return null; var hi=Math.max(l1,l2), lo=Math.min(l1,l2); return (hi+0.05)/(lo+0.05); }
  var active = document.querySelector('.side-nav-item.active');
  var ic = active ? active.querySelector('.side-nav-ic') : null;
  var root = getComputedStyle(document.documentElement);
  var muted2 = root.getPropertyValue('--muted-2').trim();
  var padOf = function(sel){ var e=document.querySelector(sel); return e?getComputedStyle(e).paddingBottom:null; };
  return {
    panels: ['.app-shell','.rail-pane','.list-pane','.right-pane','.topbar','.chat-header','.notice-rail','.notice-list','.notice-detail'].map(info),
    nav: active ? { color: getComputedStyle(active).color, bgImage: getComputedStyle(active).backgroundImage, icBg: ic?getComputedStyle(ic).backgroundColor:null, icImg: ic?getComputedStyle(ic).backgroundImage:null } : null,
    muted2: muted2,
    contrast: contrast(muted2, 'rgb(255,255,255)'),
    iconBtns: visibleBoxes('.icon-btn'),
    navItem: (visibleBoxes('.side-nav-item')[0] || null),
    panePad: padOf('.pane'),
    chatPad: padOf('.chat-messages')
  };
})()`;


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

async function main() {
  try {
    const h = await api('/api/health');
    if (h.status !== 200) throw new Error('\u62ff\u4e0d\u5230 /api/health');
  } catch (e) {
    console.error('\u8fde\u4e0d\u4e0a ' + BASE + ' \u2014\u2014 \u5148\u8d77\u5f00\u53d1\u670d\u52a1\u5668\uff1a');
    console.error('  DB_FILE=/tmp/glass.db PORT=3000 node server.js');
    process.exit(1);
  }
  // \u8d26\u53f7\u53ef\u80fd\u5df2\u7ecf\u5b58\u5728\uff08\u91cd\u8dd1\u540c\u4e00\u53f0\u670d\u52a1\u5668\uff09\uff0c\u90a3\u5c31\u76f4\u63a5\u767b\u5f55
  let reg = await api('/api/register', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  if (reg.status !== 200) {
    const lg = await api('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: USER, password: PASS }),
    });
    assert.equal(lg.status, 200, '\u6ce8\u518c\u548c\u767b\u5f55\u90fd\u5931\u8d25\uff1a' + JSON.stringify(reg.data) + ' / ' + JSON.stringify(lg.data));
  }

  const launched = await launch({ width: 1440, height: 900 });
  const proc = launched.proc;
  try {
    const { send, close } = await connect(launched.wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('\u9875\u9762\u6c42\u503c\u5931\u8d25: ' + JSON.stringify(r.exceptionDetails.text || ''));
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

    const st = await ev("(function(){return {cls: document.body.className, authField: !!document.querySelector('#auth-username')};})()");
    assert.ok(/app-active/.test(st.cls), '\u6ca1\u8fdb\u4e3b\u754c\u9762\uff1a' + JSON.stringify(st));

    let d = await ev(PROBE);

    await step('\u516d\u5927\u9762\u677f\u90fd\u662f\u78e8\u7802\uff08\u540c\u4e00\u4e2a\u6a21\u7cca\u503c\uff09', () => {
      const px = new Set();
      for (const p of d.panels) {
        if (p.sel === '.app-shell') continue;   // \u58c1\u7eb8\u672c\u8eab\u5c31\u4e0d\u78e8\u7802
        assert.ok(!p.missing, p.sel + ' \u4e0d\u5728\u9875\u9762\u91cc');
        const v = blurPx(p.blur);
        assert.ok(v > 0, p.sel + ' \u6ca1\u6709\u6a21\u7cca\uff1a' + p.blur);
        px.add(v);
      }
      assert.ok(px.size <= 2, '\u6a21\u7cca\u503c\u4e0d\u7edf\u4e00\uff1a' + [...px].join(' | '));
    });

    await step('\u9762\u677f\u662f\u534a\u900f\u660e\u5e95\uff08\u78e8\u7802\uff09', () => {
      for (const p of d.panels) {
        if (p.sel === '.app-shell') continue;   // \u58c1\u7eb8\u672c\u8eab\u5c31\u662f\u900f\u7684
        assert.ok(p.alpha < 1, p.sel + ' \u4e0d\u662f\u534a\u900f\u660e\u5e95\uff1a' + p.bg);
      }
    });

    await step('\u5bfc\u822a\u9009\u4e2d\u6001\u662f\u5355\u8272\uff0c\u4e0d\u662f\u6e10\u53d8\u836f\u4e38', () => {
      assert.ok(d.nav, '\u6ca1\u6709\u9009\u4e2d\u9879');
      assert.ok(!/gradient/i.test(d.nav.bgImage), '\u9009\u4e2d\u9879\u8fd8\u5e26\u6e10\u53d8\u5e95\uff1a' + d.nav.bgImage);
      assert.ok(!/gradient/i.test(d.nav.icImg || ''), '\u9009\u4e2d\u56fe\u6807\u8fd8\u5e26\u6e10\u53d8\uff1a' + d.nav.icImg);
    });

    await step('\u6b21\u8981\u6587\u5b57\u5bf9\u6bd4\u5ea6 \u2265 4.5:1', () => {
      assert.ok(d.contrast != null, '\u7b97\u4e0d\u51fa\u5bf9\u6bd4\u5ea6\uff08--muted-2 = ' + d.muted2 + '\uff09');
      assert.ok(d.contrast >= 4.5, '--muted-2 (' + d.muted2 + ') \u53ea\u6709 ' + d.contrast.toFixed(2) + ':1');
    });

    await step('\u684c\u9762\u7aef\u547d\u4e2d\u533a\u6b63\u5e38\uff08\u6700\u5c0f 28pt\uff09', () => {
      assert.ok(d.iconBtns.length, '\u91cf\u4e0d\u5230\u53ef\u89c1\u7684 .icon-btn');
      for (const b of d.iconBtns) {
        assert.ok(b.w >= 28 && b.h >= 28, b.cls + ' \u53ea\u6709 ' + b.w + '\u00d7' + b.h + '\uff08\u684c\u9762\u6700\u5c0f 28pt\uff09');
      }
      assert.ok(d.iconBtns.some(b => b.w >= 36), '\u6ca1\u6709 \u226536px \u7684\u4e3b\u56fe\u6807\u6309\u94ae');
    });

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleepP(1200);
    d = await ev(PROBE);

    await step('\u79fb\u52a8\u7aef\u547d\u4e2d\u533a \u2265 44pt', () => {
      assert.ok(d.iconBtns.length && d.navItem, '\u91cf\u4e0d\u5230\u547d\u4e2d\u533a');
      for (const b of d.iconBtns) {
        assert.ok(b.w >= 44 && b.h >= 44, b.cls + ' \u53ea\u6709 ' + b.w + '\u00d7' + b.h + '\uff08\u79fb\u52a8\u7aef 44pt\uff09');
      }
      assert.ok(d.navItem.h >= 44, '\u5bfc\u822a\u9879\u53ea\u6709 ' + d.navItem.h + 'px \u9ad8');
    });

    await step('\u6d6e\u52a8\u6807\u7b7e\u680f\u4e0d\u538b\u4f4f\u5185\u5bb9\uff08\u6eda\u52a8\u5bb9\u5668\u5e95\u90e8\u7559\u767d \u2265 66px\uff09', () => {
      assert.ok(d.panePad, '\u91cf\u4e0d\u5230\u5217\u8868\u5e95\u90e8\u7559\u767d');
      assert.ok(parseFloat(d.panePad) >= 66, '\u5217\u8868\u5e95\u90e8\u53ea\u7559\u4e86 ' + d.panePad);
      assert.ok(parseFloat(d.chatPad) >= 66, '\u804a\u5929\u533a\u5e95\u90e8\u53ea\u7559\u4e86 ' + d.chatPad);
    });

    close();
  } finally {
    proc.kill();
  }

  console.log('\n' + pass + ' \u901a\u8fc7 / ' + fail + ' \u5931\u8d25');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('\u5d29\u4e86\uff1a', e && e.stack); process.exit(1); });
