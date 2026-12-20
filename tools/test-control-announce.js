#!/usr/bin/env node
/* 控制台「通报操作窗口」自检 —— 三层面板
   ------------------------------------------------------------
   通报窗口是管理员唯一能对全体用户喊话的地方，坏了就是「发了没人收到」
   或者「撤不回来」。所以盯住这些事：
     ① 通报是三层面板：写 / 已发列表 / 详情，留在仪表盘上，没有弹窗
     ② 卡里能写能发，正文带「VVeChat官方」署名和北京时间
     ③ 列表点一条能选中，详情里看得到全文和撤回按钮
     ④ 撤回后列表和计数徽章都跟着变
     ⑤ 不残留任何通报弹窗

   用法: node tools/test-control-announce.js
   （需要本地 3000 端口的服务：PORT=3000 DB_FILE=/tmp/x.db node server.js）
*/
'use strict';

const assert = require('assert');
const { launch, connect, sleep } = require('./cdp.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3000';
const ADMIN = { username: 'Jack', password: process.env.VV_ADMIN_PASS || 'Zhr121005' };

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
      const v = JSON.parse(r.result.value);
      if (v && v.__err) throw new Error(v.__err);
      return v;
    };
    const shot = async (n) => {
      const s = await send('Page.captureScreenshot', {});
      require('fs').mkdirSync('/workspace/shots/control-announce', { recursive: true });
      require('fs').writeFileSync('/workspace/shots/control-announce/' + n + '.png', Buffer.from(s.data, 'base64'));
    };

    await send('Page.navigate', { url: BASE + '/control/' });
    await sleep(3000);
    await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#gate-user','" + ADMIN.username + "'); s('#gate-pass','" + ADMIN.password + "'); document.querySelector('#gate-go').click(); return 1})()");
    await sleep(4000);

    await step('通报是三层面板：写 / 已发列表 / 详情，都留在仪表盘上', async () => {
      const d = await ev("(function(){const card=document.querySelector('.card-announce'); const ann=document.querySelector('.ann3'); const panes=document.querySelectorAll('.ann3-pane'); const t=document.querySelector('#announce-text'); const l=document.querySelector('#announce-list'); const det=document.querySelector('#announce-detail'); const fw=document.querySelector('.card-fw'); if(!card||!ann) return null; const cr=card.getBoundingClientRect(); const fr=fw?fw.getBoundingClientRect():null; return {panes:panes.length, hasInput:!!t, hasList:!!l, hasDetail:!!det, winGone: !document.querySelector('#announce-win') && !document.querySelector('.awin'), inPanel: !!document.querySelector('#panel'), wider: fr ? cr.width >= fr.width - 2 : true};})()");
      assert.ok(d, '仪表盘上没有通报卡');
      assert.equal(d.panes, 3, '面板层数不对：' + d.panes);
      assert.ok(d.hasInput, '第一层没有撰写框');
      assert.ok(d.hasList, '第二层没有已发列表');
      assert.ok(d.hasDetail, '第三层没有详情区');
      assert.ok(d.winGone, '通报弹窗还在');
      assert.ok(d.inPanel, '通报不在仪表盘里');
      assert.ok(d.wider, '通报卡没有横跨整行，三层挤不开');
    });

    await step('写的时候能看到字数', async () => {
      await ev("(function(){const t=document.querySelector('#announce-text'); t.value='窗口测试通报：第一行'+String.fromCharCode(10)+'第二行'; t.dispatchEvent(new Event('input',{bubbles:true})); const e2=document.querySelector('#announce-text-en'); if(e2){e2.value='Window test broadcast: line one'+String.fromCharCode(10)+'line two'; e2.dispatchEvent(new Event('input',{bubbles:true}));} return 1})()");
      await sleep(300);
      const d = await ev("(function(){const l=document.querySelector('#announce-len'); return l?l.textContent:'';})()");
      assert.ok(/\d+ \/ 1000/.test(d), '字数显示不对：' + d);
    });

    await step('能写能发，正文带署名和北京时间', async () => {
      await ev("(function(){const b=document.querySelector('#btn-announce'); if(b) b.click(); return 1})()");
      await sleep(800);
      await ev("(function(){const y=document.querySelector('#confirm-yes'); if(y) y.click(); return 1})()");
      await sleep(900);
      await ev("(function(){const p=document.querySelector('#stepup-pass'); if(p){p.value='" + ADMIN.password + "'; p.dispatchEvent(new Event('input',{bubbles:true}));} return 1})()");
      await ev("(function(){const y=document.querySelector('#stepup-yes'); if(y) y.click(); return 1})()");
      await sleep(2200);
      const d = await ev("(function(){const t=document.querySelector('#announce-text'); const rows=document.querySelectorAll('#announce-list .announce-row'); const badge=document.querySelector('#announce-count'); return {cleared: t? t.value==='':false, n: rows.length, badge: badge?badge.textContent:'', first: rows.length? rows[0].textContent:''};})()");
      assert.ok(d.cleared, '发完撰写框没清空');
      assert.ok(d.n >= 1, '已发列表里没有刚发的那条');
      assert.equal(d.badge, String(d.n), '计数徽章对不上：' + d.badge + ' vs ' + d.n);
    });

    await step('通报带英文版（署名和北京时间也一起翻过去）', async () => {
      const list = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      const a = (list.data.announcements || [])[0];
      assert.ok(a, '没有刚发的通报');
      assert.ok(a.body_en, '通报没有英文版');
      assert.ok(a.body_en.indexOf('VVeChat Official') >= 0, '英文版署名不对：' + a.body_en.slice(0, 120));
      assert.ok(a.body_en.indexOf('Beijing time') >= 0, '英文版没有北京时间：' + a.body_en.slice(0, 140));
    });

    await step('列表点一条就选中，详情里看得到全文和撤回', async () => {
      await ev("(function(){const r=document.querySelector('#announce-list .announce-row'); if(r) r.click(); return 1})()");
      await sleep(600);
      const d = await ev("(function(){const act=document.querySelector('#announce-list .announce-row.active'); const body=document.querySelector('#announce-detail .announce-detail-body'); const btn=document.querySelector('#announce-detail .btn-danger'); return {active:!!act, body: body?body.textContent:'', hasBtn:!!btn, head: (document.querySelector('#announce-list .announce-row .announce-row-body')||{}).textContent||''};})()");
      assert.ok(d.active, '点列表项没有选中态');
      assert.ok(d.body.indexOf('窗口测试通报') >= 0, '详情里没有正文：' + d.body.slice(0, 80));
      assert.ok(d.body.indexOf('VVeChat官方') >= 0, '详情里的正文没署名：' + d.body.slice(0, 120));
      assert.ok(d.body.indexOf('北京时间') >= 0, '详情里的正文没北京时间');
      assert.ok(d.hasBtn, '详情里没有撤回按钮');
      assert.ok(d.head.indexOf('VVeChat官方') < 0, '列表里不该塞全文，只要一行摘要');
    });
    await ev("(function(){const c=document.querySelector('.card-announce'); if(c){c.scrollIntoView({block:'start'}); window.scrollBy(0,-70);} return 1})()");
    await sleep(600);
    await shot('01-announce-three-panes');

    await step('详情里能撤回', async () => {
      const before = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      const n0 = (before.data.announcements || []).length;
      assert.ok(n0 >= 1, '一条通报都没有');
      await ev("(function(){const b=document.querySelector('#announce-detail .btn-danger'); if(b) b.click(); return 1})()");
      await sleep(800);
      await ev("(function(){const y=document.querySelector('#confirm-yes'); if(y) y.click(); return 1})()");
      await sleep(900);
      await ev("(function(){const p=document.querySelector('#stepup-pass'); if(p){p.value='" + ADMIN.password + "'; p.dispatchEvent(new Event('input',{bubbles:true}));} return 1})()");
      await ev("(function(){const y=document.querySelector('#stepup-yes'); if(y) y.click(); return 1})()");
      await sleep(2200);
      const after = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      const n1 = (after.data.announcements || []).length;
      assert.ok(n1 < n0, '撤回后通报没少：' + n0 + ' -> ' + n1);
      const d = await ev("(function(){const rows=document.querySelectorAll('#announce-list .announce-row'); const badge=document.querySelector('#announce-count'); const det=document.querySelector('#announce-detail'); return {n:rows.length, badge:badge?badge.textContent:'', empty: !!det && det.textContent.indexOf('点中间那栏的一条')>=0, detail: det?det.textContent.slice(0,60):''};})()");
      assert.equal(d.n, n1, '列表条数跟服务端对不上');
      assert.equal(d.badge, String(n1), '计数徽章没跟着更新');
      assert.ok(d.empty, '撤回后详情没回到空态：' + d.detail);
    });

    await step('仪表盘上不残留任何通报弹窗', async () => {
      const d = await ev("(function(){return {win: !!document.querySelector('#announce-win'), open: !!document.querySelector('#btn-announce-open'), awin: !!document.querySelector('.awin')};})()");
      assert.ok(!d.win && !d.open && !d.awin, '还有通报弹窗的残留：' + JSON.stringify(d));
    });

    close();
  } finally {
    proc.kill();
  }

  // 主界面：界面切到英文，通报要跟着变英文（正文 + 署名 + 日期）
  {
    // 上一步把通报撤了 —— 这里再发一条专门验英文显示。
    const sent = await post('/api/control/broadcast', { text: '英文模式测试：大家好', textEn: 'English mode test: hello everyone' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(sent.status, 200, '发测试通报失败：' + JSON.stringify(sent.data));
    const { proc, wsUrl } = await launch({ width: 1440, height: 900 });
    try {
      const { send, close } = await connect(wsUrl);
      await send('Runtime.enable'); await send('Page.enable');
      const ev = async (e) => {
        const r = await send('Runtime.evaluate', { expression: 'JSON.stringify((()=>{try{return ' + e + '}catch(err){return {__err:String(err)}}})())', returnByValue: true, awaitPromise: true });
        const v = JSON.parse(r.result.value);
        if (v && v.__err) throw new Error(v.__err);
        return v;
      };
      await send('Page.navigate', { url: BASE + '/' });
      await sleep(3200);
      await ev("(function(){const s=document.querySelector('#hello-splash'); if(s) s.click(); return 1})()");
      await sleep(600);
      await ev("(function(){const p=document.querySelector('#lang-pick [data-lang=zh]'); if(p) p.click(); return 1})()");
      await sleep(700);
      await ev("(function(){const s=(q,v)=>{const e=document.querySelector(q); if(e){e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));}}; s('#auth-username','" + ADMIN.username + "'); s('#auth-password','" + ADMIN.password + "'); document.querySelector('#auth-submit').click(); return 1})()");
      await sleep(4200);
      await ev("(function(){localStorage.setItem('vve:lang','en'); return 1})()");
      await send('Page.reload');
      await sleep(4200);
      await ev("(function(){document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); return 1})()");
      await ev("(function(){const b=document.querySelector('#btn-bell'); if(b) b.click(); return 1})()");
      await sleep(1000);
      await ev("(function(){const it=document.querySelector('#notice-list-items .notice-item'); if(it) it.click(); return 1})()");
      await sleep(800);
      const d = await ev("(function(){const b=document.querySelector('#notice-detail .notice-detail-body'); const t=document.querySelector('#notice-list-items .notice-item-name .nm'); return {body:b?b.textContent:'', title:t?t.textContent:''};})()");

      await step('英文界面下通报显示英文版', async () => {
        assert.ok(d.body, '通知详情里没有正文');
        assert.ok(d.body.indexOf('VVeChat Official') >= 0, '英文模式下署名还是中文：' + d.body.slice(0, 120));
        assert.ok(d.body.indexOf('Beijing time') >= 0, '英文模式下没有北京时间：' + d.body.slice(0, 140));
        assert.ok(d.body.indexOf('北京时间') < 0, '英文模式下还混着中文日期');
        assert.ok(d.title && d.title.indexOf('VVeChat') < 0, '列表标题没跟着翻：' + d.title);
      });

      close();
    } finally {
      proc.kill();
    }
  }

  // 自动翻译：公共翻译服务会限流、从机房 IP 还可能被拒 ——
  // 通了就该有英文版；不通也不能影响通报本身发出去。
  await step('自动翻译是尽力而为：不通也不能影响发送', async () => {
    const auto = await post('/api/control/broadcast', { text: '自动翻译测试：大家好 我是Jack' }, atok, { 'X-Step-Up': stepToken });
    assert.equal(auto.status, 200, '自动翻译那条通报没发出去');
    let autoEn = null;
    for (let i = 0; i < 10 && !autoEn; i++) {
      await sleep(1500);
      const l2 = await api('/api/control/announcements', { headers: { Authorization: 'Bearer ' + atok } });
      autoEn = ((l2.data.announcements || []).find(x => x.id === auto.data.announcement.id) || {}).body_en || null;
    }
    if (!autoEn) console.log('      · 公共翻译服务这次没响应（不影响使用，界面回退中文）');
  });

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
