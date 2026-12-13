#!/usr/bin/env node
/* 全体通报 + 换行 + 欢迎页雾感 自检
   ------------------------------------------------------------
   1. 管理员在控制台发一条通报 -> 正文末尾自动署上「VVeChat官方」和北京时间
   2. 普通用户能在铃铛里看到通报，角标只数没看过的，打开铃铛后变已读
   3. 聊天输入框是真 textarea：Shift+回车能打出换行，气泡按换行分行显示
   4. 欢迎页(多语言「你好」那页)背景带模糊，深色模式下也有

   跑法（端口只能是 3000 —— 前端把本地 API 写死在 127.0.0.1:3000）：
     DB_FILE=/tmp/bc.db PORT=3000 node server.js
     node tools/test-broadcast.js
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const ADMIN = { username: 'Jack', password: 'Zhr121005' };
const USER = 'bctuser';
const PASS = 'QaPass123';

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
    console.error('连不上 ' + BASE + ' —— 先起开发服务器：DB_FILE=/tmp/bc.db PORT=3000 node server.js');
    process.exit(1);
  }

  let reg = await api('/api/register', { method: 'POST', body: { username: USER, password: PASS } });
  if (reg.status !== 200) {
    const lg = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    assert.equal(lg.status, 200, '注册和登录都失败');
  }
  const admin = await api('/api/login', { method: 'POST', body: ADMIN });
  assert.equal(admin.status, 200, '管理员登录失败');
  const atok = admin.data.token;
  const su = await post('/api/control/step-up', { password: ADMIN.password }, atok);
  assert.ok(su.data && su.data.token, '拿不到二次验证令牌');
  const stepToken = su.data.token;

  await step('管理员发通报 -> 正文自动署上「VVeChat官方」和北京时间', async () => {
    const sent = await post('/api/control/broadcast', { text: '各位 VVeChat 用户：今晚 20:00 全站维护。' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(sent.status, 200, JSON.stringify(sent.data));
    const body = sent.data.announcement.body;
    assert.ok(body.indexOf('各位 VVeChat 用户') === 0, '正文不在开头：' + body);
    assert.ok(body.indexOf('—— VVeChat官方') > 0, '没有署名：' + body);
    assert.ok(/\d{4}年\d{1,2}月\d{1,2}日 \d{2}:\d{2}（北京时间）/.test(body), '没有北京时间：' + body);
    assert.ok(body.indexOf('\n\n—— VVeChat官方') > 0, '正文和署名之间没有空行：' + JSON.stringify(body));
  });

  await step('非管理员发不了通报（被拒绝）', async () => {
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const r = await post('/api/control/broadcast', { text: '我也想发通报' }, u.data.token, { 'X-Step-Up': stepToken });
    assert.ok(r.status === 403 || r.status === 401, '普通用户竟然发了通报：HTTP ' + r.status);
  });

  await step('空内容不能发（被拒绝）', async () => {
    const r = await post('/api/control/broadcast', { text: '   ' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(r.status, 400, 'HTTP ' + r.status);
  });

  await step('普通用户能拉到通报，且初始是未读', async () => {
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const r = await api('/api/announcements', { headers: { Authorization: 'Bearer ' + u.data.token } });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.ok(r.data.announcements.length >= 1, '一条都没拉到');
    const a = r.data.announcements[0];
    assert.equal(a.is_read, 0, '新通报不该是已读');
    assert.ok(a.body.indexOf('VVeChat官方') > 0, '拉到的通报没有署名');
  });

  await step('通报能撤回（撤回后拉不到了）', async () => {
    const sent = await post('/api/control/broadcast', { text: '这是一条待撤回的通报。' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(sent.status, 200, JSON.stringify(sent.data));
    const id = sent.data.announcement.id;
    const del = await api('/api/control/announcement/' + id, {
      method: 'DELETE', headers: { Authorization: 'Bearer ' + atok, 'X-Step-Up': stepToken },
    });
    assert.equal(del.status, 200, JSON.stringify(del.data));
    const u = await api('/api/login', { method: 'POST', body: { username: USER, password: PASS } });
    const after = await api('/api/announcements', { headers: { Authorization: 'Bearer ' + u.data.token } });
    assert.ok(!after.data.announcements.some(a => a.id === id), '撤回后还能拉到这条通报');
  });

  // 自检会发通报，跑完必须清掉 —— 通报是全体可见的，不能留在库里。
  const cleanupAnnouncements = async () => {
    try {
      const list = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      for (const a of (list.data.announcements || [])) {
        await api('/api/control/announcement/' + a.id, {
          method: 'DELETE',
          headers: { Authorization: 'Bearer ' + atok, 'X-Step-Up': stepToken },
        });
      }
    } catch (e) { /* 清理失败不影响测试结论 */ }
  };

  const { proc, wsUrl } = await launch({ width: 1280, height: 900 });
  try {
    const { send, close } = await connect(wsUrl);
    await send('Runtime.enable'); await send('Page.enable');
    const ev = async (e) => {
      const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面求值失败: ' + JSON.stringify(r.exceptionDetails.text || ''));
      return JSON.parse(r.result.value);
    };

    await send('Page.navigate', { url: BASE + '/' });
    await sleep(2500);
    await step('欢迎页背景带模糊（浅色与深色都要有）', async () => {
      const light = await ev("(function(){const e=document.querySelector('#hello-splash'); if(!e) return null; const s=getComputedStyle(e); return s.backdropFilter||s.webkitBackdropFilter||'';})()");
      assert.ok(light && light.indexOf('blur(') >= 0, '浅色欢迎页没有 blur：' + light);
      await ev("(function(){document.body.classList.add('dark'); return 1})()");
      await sleep(400);
      const dark = await ev("(function(){const e=document.querySelector('#hello-splash'); if(!e) return null; const s=getComputedStyle(e); return s.backdropFilter||s.webkitBackdropFilter||'';})()");
      assert.ok(dark && dark.indexOf('blur(') >= 0, '深色欢迎页没有 blur：' + dark);
      await ev("(function(){document.body.classList.remove('dark'); return 1})()");
    });

    await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
    await sleep(600);
    await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
    await sleep(700);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + USER + "'); s('#auth-password','" + PASS + "'); document.querySelector('#auth-submit').click(); return 1})()");
    await sleep(4000);
    await ev("(function(){try{['vve:guide-chats','vve:guide-ai','vve:moment-guide-done','vve:guide-discover','vve:guide-more'].forEach(function(k){localStorage.setItem(k,'1')});}catch(e){} var g=document.querySelector('#modal-guide'); if(g) g.classList.add('hidden'); return 1})()");

    await step('铃铛点开是整页通知中心：三层、角标数对、看完变已读', async () => {
      // 角标要在点开之前量 —— 一打开通知中心就算看过了。
      const before = await ev("(function(){const badge=document.querySelector('#bell-badge'); return badge && !badge.classList.contains('hidden') ? badge.textContent : '0';})()");
      assert.ok(Number(before) >= 1, '点开之前角标没有计数：' + before);
      await ev("(function(){const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
      await sleep(1200);
      // 不是弹窗了 —— 是一整页，三层：分类 / 列表 / 详情
      const d = await ev("(function(){const v=document.querySelector('#notice-view'); if(!v) return null; const rail=v.querySelector('.notice-rail'); const list=v.querySelector('.notice-list'); const detail=v.querySelector('.notice-detail'); const items=list?list.querySelectorAll('.notice-item'):[]; const first=items.length?items[0]:null; return {open: !v.classList.contains('hidden'), hasRail: !!rail, hasList: !!list, hasDetail: !!detail, kinds: rail?rail.querySelectorAll('.notice-rail-item').length:0, n: items.length, text: first?first.textContent.slice(0,80):'', modalGone: !document.querySelector('#modal-bell')};})()");
      assert.ok(d, '通知中心这页不存在');
      assert.ok(d.open, '通知中心没打开');
      assert.ok(d.hasRail && d.hasList && d.hasDetail, '三层结构不齐：' + JSON.stringify(d));
      assert.ok(d.kinds >= 4, '分类少于 4 个：' + d.kinds);
      assert.ok(d.n >= 1, '列表里没有通报');
      assert.ok(d.text.indexOf('官方通报') >= 0, '列表里的条目没有标题：' + d.text);
      assert.ok(d.modalGone, '旧的铃铛弹窗还在');
      await sleep(900);
      const after = await ev("(function(){const badge=document.querySelector('#bell-badge'); return badge && !badge.classList.contains('hidden') ? badge.textContent : '0';})()");
      assert.equal(String(after), '0', '看完之后角标还在：' + after);
    });

    await step('通知中心：点条目出详情，切分类换列表', async () => {
      await ev("(function(){const it=document.querySelector('#notice-list-items .notice-item'); if(it) it.click(); return 1})()");
      await sleep(500);
      const det = await ev("(function(){const b=document.querySelector('#notice-detail-body')||document.querySelector('.notice-detail-body'); const d=document.querySelector('#notice-detail'); return {body: b? b.textContent.slice(0,80):'', active: !!d.querySelector('.notice-item.active')};})()");
      assert.ok(det.body.indexOf('VVeChat官方') > 0, '详情里没有通报正文：' + det.body);
      // 切到「好友申请」分类
      await ev("(function(){const b=document.querySelector('.notice-rail-item[data-kind=\"friend\"]'); if(b) b.click(); return 1})()");
      await sleep(600);
      const flt = await ev("(function(){const t=document.querySelector('#notice-list-title'); const items=document.querySelectorAll('#notice-list-items .notice-item'); return {title: t?t.textContent:'', n: items.length};})()");
      assert.ok(flt.title.indexOf('好友申请') >= 0, '分类标题没切：' + flt.title);
      assert.ok(flt.n === 0, '没有好友申请却列出了 ' + flt.n + ' 条');
      // 切回全部
      await ev("(function(){const b=document.querySelector('.notice-rail-item[data-kind=\"all\"]'); if(b) b.click(); return 1})()");
      await sleep(500);
      const back = await ev("(function(){const items=document.querySelectorAll('#notice-list-items .notice-item'); return items.length;})()");
      assert.ok(back >= 1, '切回全部后列表空了');
      // 关掉通知中心，回到原来的页面（返回键）
      await ev("(function(){const b=document.querySelector('#notice-back'); if(b) b.click(); return 1})()");
      await sleep(600);
      const closed = await ev("(function(){const v=document.querySelector('#notice-view'); return v? v.classList.contains('hidden') : false;})()");
      assert.ok(closed, '通知中心关不掉');
    });

    await step('手机端：详情打开时列表要让位，不能叠在一起', async () => {
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(900);
      await ev("(function(){const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
      await sleep(1000);
      await ev("(function(){const it=document.querySelector('#notice-list-items .notice-item'); if(it) it.click(); return 1})()");
      await sleep(600);
      // 列表必须收起 —— 之前详情是 absolute 盖上去的，底下的字会透上来叠字。
      const m = await ev("(function(){const v=document.querySelector('#notice-view'); const l=document.querySelector('.notice-list'); const d=document.querySelector('.notice-detail'); const bk=document.querySelector('.notice-detail-back'); return {listHidden: l? getComputedStyle(l).display==='none' : true, detailShown: d? getComputedStyle(d).display!=='none' : false, hasBack: !!bk};})()");
      assert.ok(m.listHidden, '手机端列表没收起来，详情会跟列表叠字');
      assert.ok(m.detailShown, '手机端详情没显示出来');
      assert.ok(m.hasBack, '手机端详情里没有返回键 —— 列表收起来后就出不来了');
      // 点详情里的返回键要能退回列表
      await ev("(function(){const b=document.querySelector('.notice-detail-back'); if(b) b.click(); return 1})()");
      await sleep(500);
      const back2 = await ev("(function(){const l=document.querySelector('.notice-list'); const v=document.querySelector('#notice-view'); return {listShown: l? getComputedStyle(l).display!=='none':false, detailOpen: v? v.classList.contains('detail-open'):false};})()");
      assert.ok(back2.listShown && !back2.detailOpen, '点返回键没退回列表：' + JSON.stringify(back2));
      await send('Emulation.clearDeviceMetricsOverride');
      await sleep(600);
      await ev("(function(){const b=document.querySelector('#notice-back'); if(b) b.click(); return 1})()");
      await sleep(400);
    });

    await step('英文状态下侧边栏分类要完整显示（不能被截断）', async () => {
      // 英文标签比中文长得多（Friend requests / Notification centre），
      // 侧边栏窄一点就会变成「Friend req...」—— 这里量一下有没有被裁。
      await ev("(function(){const b=document.querySelector('#btn-lang'); if(b) b.click(); return 1})()");
      await sleep(900);
      const en = await ev("(function(){const l=document.querySelector('.notice-rail-label'); return l? l.textContent : '';})()");
      assert.ok(/^(All|Official notice|Friend requests|Join requests)$/.test(en), '没切成英文：' + en);
      const clipped = await ev("(function(){const rail=document.querySelector('.notice-rail'); if(!rail) return null; const labels=[...rail.querySelectorAll('.notice-rail-label')]; const title=rail.querySelector('.notice-rail-title'); const bad=[]; for(const l of labels){ if(l.scrollWidth > l.clientWidth + 1) bad.push(l.textContent + ' (' + l.scrollWidth + '>' + l.clientWidth + ')'); } const tr=title? title.getBoundingClientRect():null; const rr=rail.getBoundingClientRect(); return {bad: bad, titleOver: tr ? Math.round(tr.right - rr.right) : 0, titleText: title?title.textContent:''};})()");
      assert.ok(clipped, '侧边栏没了');
      assert.equal(clipped.bad.length, 0, '这些分类被截断了：' + clipped.bad.join(', '));
      assert.ok(clipped.titleOver <= 1, '标题「' + clipped.titleText + '」超出侧边栏 ' + clipped.titleOver + 'px');
      // 切回中文，别影响后面的用例
      await ev("(function(){const b=document.querySelector('#btn-lang'); if(b) b.click(); return 1})()");
      await sleep(900);
    });

    await step('聊天输入框在浅色/深色下都有正确的配色（选择器没失配）', async () => {
      // 聊天输入框从 <input type="text"> 改成 textarea 之后，
      // 样式里如果还写 input[type="text"]，深色那套就全失效了
      // （底色还是浅色的、文字却是深色的）。这里量实际计算样式。
      const probe = "(function(){const e=document.querySelector('#chat-input'); if(!e) return null; const s=getComputedStyle(e); const ph=getComputedStyle(e,'::placeholder'); return {bg:s.backgroundColor, color:s.color, ph:ph.color};})()";
      const light = await ev(probe);
      assert.ok(light, '找不到聊天输入框');
      assert.ok(light.bg.indexOf('255, 255, 255') >= 0, '浅色模式底色不对：' + light.bg);
      await ev("(function(){document.body.classList.add('dark'); return 1})()");
      await sleep(700);
      const dark = await ev(probe);
      assert.ok(dark.bg.indexOf('255, 255, 255, 0.12') >= 0, '深色模式底色不对（选择器可能失配了）：' + dark.bg);
      assert.ok(dark.ph === 'rgb(148, 163, 184)', '深色模式 placeholder 不对：' + dark.ph);
      await ev("(function(){document.body.classList.remove('dark'); return 1})()");
      await sleep(600);
      // 选择器本身也别再写回 input[type="text"] —— 在 Node 侧查源文件，
      // 在页面里翻 cssRules 要处理跨域样式表和转义，太脆。
      const fs2 = require('fs');
      const path2 = require('path');
      const root2 = path2.join(__dirname, '..');
      for (const f of ['frontend/style.css', 'frontend/boot550c.css']) {
        const txt = fs2.readFileSync(path2.join(root2, f), 'utf8');
        assert.ok(txt.indexOf('.chat-composer input[type=') < 0, f + ' 里还有 .chat-composer input[type=...] 这种对 textarea 失效的选择器');
      }
    });

    await step('部署接口如实报告数据是不是落在持久磁盘上', async () => {
      // 数据写在容器本地 = 每部署一次清空一次。控制台靠这个标志标红，
      // 这里盯着它别被改坏（比如正则写错、或者标志名对不上）。
      const admin = await api('/api/login', { method: 'POST', body: { username: 'Jack', password: 'Zhr121005' } });
      assert.equal(admin.status, 200, '管理员登录失败');
      const d = await api('/api/control/deploy', { headers: { Authorization: 'Bearer ' + admin.data.token } });
      assert.equal(d.status, 200, '读不到部署信息：' + JSON.stringify(d.data));
      assert.ok('data_persistent' in (d.data || {}), '部署接口没返回 data_persistent 标志');
      assert.ok(typeof d.data.data_persistent === 'boolean', 'data_persistent 不是布尔值：' + JSON.stringify(d.data.data_persistent));
      assert.ok(typeof d.data.db_file === 'string' && d.data.db_file, '部署接口没返回 db_file');
      // 标志必须跟路径对得上：库在源码目录里 = 不持久。
      const inSrc = /^\/opt\/render\/project\/src(\/|$)/.test(d.data.db_file);
      assert.equal(d.data.data_persistent, !inSrc, 'data_persistent 跟 db_file 对不上：db_file=' + d.data.db_file + ' flag=' + d.data.data_persistent);
    });

    await step('聊天输入框是 textarea：存得住换行，Shift+回车不被拦', async () => {
      const tag = await ev("(function(){const e=document.querySelector('#chat-input'); return e? e.tagName : null;})()");
      assert.equal(tag, 'TEXTAREA', '输入框仍是 ' + tag);
      // 换行必须真的留在框里（input 是单行的，会把换行吃掉）
      const keep = await ev("(function(){const e=document.querySelector('#chat-input'); e.value='第一行'+String.fromCharCode(10)+'第二行'; return e.value;})()");
      assert.ok(keep && keep.indexOf(String.fromCharCode(10)) >= 0, '输入框存不住换行：' + JSON.stringify(keep));
      // Shift+回车不能被 Enter 发送的逻辑拦掉 —— 拦了就不会换行
      const notSwallowed = await ev("(function(){const e=document.querySelector('#chat-input'); e.focus(); const k=new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true,cancelable:true}); const ok=e.dispatchEvent(k); return {ok: ok, prevented: k.defaultPrevented};})()");
      assert.ok(notSwallowed && notSwallowed.ok && !notSwallowed.prevented, 'Shift+回车被拦了，换行出不来：' + JSON.stringify(notSwallowed));
    });

    await step('消息气泡按换行分行显示（Jack 的中英文欢迎信分两行）', async () => {
      // 打开和 Jack 的会话 —— 那里有他那封中英文欢迎信。
      const opened = await ev("(function(){const rows=[...document.querySelectorAll('#chats-list .list-item')]; const row=rows.find(r=>/Jack/.test(r.textContent||'')); if(row){row.click(); return true;} return false;})()");
      assert.ok(opened, '会话列表里找不到 Jack');
      await sleep(2500);
      const d = await ev("(function(){const bs=[...document.querySelectorAll('.msg-bubble')]; const jack=bs.find(b=>/Jack/.test(b.textContent||'')); const b=jack||bs[0]; if(!b) return null; const s=getComputedStyle(b); const r=b.getBoundingClientRect(); const lh=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.5; return {ws:s.whiteSpace, text:(b.textContent||'').slice(0,80), lines: Math.round(r.height/lh)};})()");
      assert.ok(d, '没有消息气泡');
      assert.equal(d.ws, 'pre-wrap', '气泡的 white-space 是 ' + d.ws);
      assert.ok(d.lines >= 2, 'Jack 的欢迎信应该分成两行以上，实际 ' + d.lines + ' 行');
    });

    await step('发一条两行的消息 → 气泡里真的分两行', async () => {
      const NL = String.fromCharCode(10);
      await ev("(function(){const e=document.querySelector('#chat-input'); e.focus(); e.value='第一行'+String.fromCharCode(10)+'第二行'; e.dispatchEvent(new Event('input',{bubbles:true})); return 1})()");
      await sleep(300);
      await ev("(function(){const f=document.querySelector('#chat-composer'); if(f) f.requestSubmit? f.requestSubmit() : f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); return 1})()");
      await sleep(3000);
      const d = await ev("(function(){const bs=[...document.querySelectorAll('.msg-bubble')]; const b=bs[bs.length-1]; if(!b) return null; const s=getComputedStyle(b); const r=b.getBoundingClientRect(); const lh=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.5; return {text:(b.textContent||'').slice(0,40), lines: Math.round(r.height/lh), hasNl: (b.textContent||'').indexOf(String.fromCharCode(10))>=0};})()");
      assert.ok(d, '没看到刚发的消息');
      assert.ok(d.lines >= 2, '两行的消息只显示成 ' + d.lines + ' 行：' + JSON.stringify(d));
    });

    close();
  } finally {
    proc.kill();
    await cleanupAnnouncements();
  }

  console.log('\n' + pass + ' 通过 / ' + fail + ' 失败');
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('崩了:', e && e.stack); process.exit(1); });
