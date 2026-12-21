/* VVeChat 控制台 — client (vanilla, no deps) */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const state = { token: '', user: null, data: null };

  function el(tag, props = {}, ...children) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
      else n.setAttribute(k, v);
    }
    for (const c of children) {
      if (c == null || c === false) continue;
      n.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return n;
  }
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  // Jacky Bot 的头像:跟聊天界面一样的发光圆环
  function assistantRing() {
    // 一张笑脸:两只长条竖眼 + 一条小弧嘴 —— 跟前端同一个算法。
    // 控制台是深色底,所以脸用浅色勾线;脸盘不填充,否则浅底上浅线看不见。
    const r = 11, w = r * 0.21, h = r * 0.86, gap = r * 0.30;
    const cy = 16 - r * 0.16, y = cy - h / 2, rx = w / 2;
    const x1 = (16 - gap - w / 2).toFixed(2), x2 = (16 + gap - w / 2).toFixed(2);
    const mw = r * 0.34, mh = r * 0.17, my = y + h + r * 0.30;
    return '<svg class="qwen-ring" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">'
      + '<circle class="qwen-halo" cx="16" cy="16" r="11" fill="none" stroke="#fff" stroke-width="5" opacity="0.9" filter="url(#qwenGlow)"/>'
      + '<circle cx="16" cy="16" r="11" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.5"/>'
      + '<circle cx="16" cy="16" r="11" fill="none" stroke="#e2e8f0" stroke-width="3.2"/>'
      + '<g class="qwen-eyes" fill="#e2e8f0">'
      + '<rect x="' + x1 + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="' + rx.toFixed(2) + '"/>'
      + '<rect x="' + x2 + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="' + rx.toFixed(2) + '"/>'
      + '<path d="M ' + (16 - mw / 2).toFixed(2) + ' ' + my.toFixed(2) + ' Q 16 ' + (my + mh).toFixed(2) + ' ' + (16 + mw / 2).toFixed(2) + ' ' + my.toFixed(2) + '" fill="none" stroke="#e2e8f0" stroke-width="' + (r * 0.15).toFixed(2) + '" stroke-linecap="round"/>'
      + '</g>'
      + '</svg>';
  }

  function initials(name) {
    if (!name) return '?';
    return /[\u4e00-\u9fa5]/.test(name) ? name.slice(-1) : name.slice(0, 1).toUpperCase();
  }
  // 时间一律按 Asia/Shanghai 显示 —— 和服务器上记的攻击时间一致。
  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(Number(ts));
    return d.toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
  }
  function fmtRemain(s) {
    s = Number(s) || 0;
    if (s <= 0) return '0 分钟';
    const m = Math.ceil(s / 60);
    if (m < 60) return m + ' 分钟';
    return Math.floor(m / 60) + ' 小时 ' + (m % 60) + ' 分';
  }
  function toast(msg, ms = 2400) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), ms);
  }

  // If this panel is hosted on its own domain (vvechat-control.onrender.com),
  // talk to the main VVeChat service; if it is served from the main service
  // under /control, the relative path already resolves to the same origin.
  const API_BASE = window.VVECHAT_API_BASE
    || (location.pathname.startsWith('/control') ? '' : 'https://vvechat.onrender.com');

  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
    Object.assign(headers, opts.headers || {});
    const r = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let j = null;
    try { j = await r.json(); } catch (_) {}
    if (!r.ok) throw new Error((j && j.error) || ('HTTP ' + r.status));
    return j || {};
  }

  // ---------- 二次验证(第 5 层保护) ----------
  // 关键操作前要再输一次密码,换来的令牌只能用 5 分钟。
  let stepUpToken = null, stepUpUntil = 0;
  function askStepUp() {
    return new Promise((resolve) => {
      const box = $('#stepup');
      const input = $('#stepup-pass');
      input.value = '';
      box.classList.remove('hidden');
      setTimeout(() => input.focus(), 30);
      let closed = false;
      const done = (v) => {
        if (closed) return;
        closed = true;
        box.classList.add('hidden');
        $('#stepup-yes').removeEventListener('click', onYes);
        $('#stepup-no').removeEventListener('click', onNo);
        document.removeEventListener('keydown', onKey);
        resolve(v);
      };
      const onYes = async () => {
        const pw = input.value;
        if (!pw) { toast('请输入密码'); return; }
        try {
          const r = await api('/api/control/step-up', { method: 'POST', body: { password: pw } });
          stepUpToken = r.token;
          stepUpUntil = Date.now() + (r.expires_in || 300) * 1000;
          done(true);
        } catch (e) { toast('验证失败：' + e.message); }
      };
      const onNo = () => done(false);
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      $('#stepup-yes').addEventListener('click', onYes);
      $('#stepup-no').addEventListener('click', onNo);
      document.addEventListener('keydown', onKey);
    });
  }
  // 关键操作前调用:没令牌(或者过期了)就先弹密码框。
  async function ensureStepUp() {
    if (stepUpToken && Date.now() < stepUpUntil) return true;
    const ok = await askStepUp();
    return ok && !!stepUpToken;
  }

  // Confirm dialog (own class names so nothing else can tear it down).
  function askConfirm(title, message, okText) {
    return new Promise((resolve) => {
      const box = $('#confirm');
      $('#confirm-title').textContent = title;
      $('#confirm-msg').textContent = message;
      $('#confirm-yes').textContent = okText || '确定';
      box.classList.remove('hidden');
      let closed = false;
      const done = (v) => {
        if (closed) return;
        closed = true;
        box.classList.add('hidden');
        $('#confirm-yes').removeEventListener('click', onYes);
        $('#confirm-no').removeEventListener('click', onNo);
        document.removeEventListener('keydown', onKey);
        resolve(v);
      };
      const onYes = () => done(true);
      const onNo = () => done(false);
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      $('#confirm-yes').addEventListener('click', onYes);
      $('#confirm-no').addEventListener('click', onNo);
      document.addEventListener('keydown', onKey);
      box.querySelector('.confirm-mask').onclick = () => done(false);
    });
  }

  // ---------------- login ----------------
  $('#gate-go').addEventListener('click', async () => {
    const u = $('#gate-user').value.trim();
    const p = $('#gate-pass').value;
    const msg = $('#gate-msg');
    msg.textContent = '';
    if (!u || !p) { msg.textContent = '请输入用户名和密码'; return; }
    const btn = $('#gate-go');
    btn.disabled = true;
    try {
      const r = await fetch(API_BASE + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || '登录失败');
      if (!j.user || !j.user.is_admin) throw new Error('只有管理员 Jack 可以访问控制台');
      state.token = j.token;
      state.user = j.user;
      try {
        sessionStorage.setItem('vve-ctl-token', j.token);
      } catch (_) {}
      $('#gate').classList.add('hidden');
      $('#panel').classList.remove('hidden');
      document.querySelectorAll('.topbar-right .pill').forEach(b => { b.disabled = false; });
      await load();
      // 已发过的通报要登录之后才拉得到（刚才还没 token）。
      loadAnnouncements();
    } catch (e) {
      msg.textContent = e.message;
    } finally {
      btn.disabled = false;
    }
  });
  $('#gate-pass').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('#gate-go').click();
  });

  // ---------------- data ----------------
  // 三个接口并行跑,别一个接一个等 —— 控制台打开慢主要是这个。
  async function load() {
    const t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    const grab = (p) => api(p).then(d => ({ ok: true, d })).catch(e => ({ ok: false, e: e.message }));
    const [snap, sec, dep] = await Promise.all([
      grab('/api/control/snapshot'),
      grab('/api/security/overview?limit=60'),
      grab('/api/control/deploy'),
    ]);
    if (snap.ok) {
      state.data = snap.d;
      render(snap.d);
      $('#stamp').textContent = '更新于 ' + fmtTime(snap.d.generated_at);
    } else {
      toast('加载失败：' + snap.e);
    }
    if (sec.ok) {
      state.security = sec.d;
      renderSecurity(sec.d);
      if (state.data) renderKpis(state.data);   // 封禁数要跟着安全数据一起更新
    } else if ($('#fw-stats')) {
      $('#fw-stats').innerHTML = '<div class="empty-note">安全数据读取失败：' + esc(sec.e) + '</div>';
    }
    if (dep.ok) renderDeploy(dep.d);
    else if ($('#deploy')) $('#deploy').innerHTML = '<div class="empty-note">读取失败：' + esc(dep.e) + '</div>';
    const ms = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
    const stamp = $('#stamp');
    if (stamp) stamp.title = '加载耗时 ' + Math.round(ms) + ' ms';
    console.log('[control] loaded in', Math.round(ms), 'ms');
  }

  // ---------------- 部署信息 ----------------
  // 保活状态一行 —— 「服务到底醒着没有」看这里,不用猜。
  function keepaliveRow(ka) {
    if (!ka) return '';
    if (!ka.armed) {
      const why = ka.env ? ('环境变量 KEEPALIVE=' + esc(ka.env)) : '（代码默认应为武装）';
      return '<div class="kv-row"><span class="k">保活</span><span class="d warn">已关闭 —— '+ why +
        '。在 Render 的 Environment 里把 KEEPALIVE 设成 off（或加一项 KEEPALIVE_DISABLED=1）再重新部署,就能彻底关掉。</span></div>';
    }
    const mins = Math.round((ka.intervalMs || 0) / 60000);
    const last = ka.lastPingAt ? fmtTime(ka.lastPingAt) : '—';
    const state = ka.lastStatus ? ('HTTP ' + ka.lastStatus) : (ka.lastError ? ('失败:' + ka.lastError) : '—');
    const until = ka.fullUntil ? fmtTime(ka.fullUntil) : '—';
    return '<div class="kv-row"><span class="k">保活</span><span class="d">每 ' + mins +
      ' 分钟 ping 一次 · 已 ping ' + (ka.pings || 0) + ' 次 · 上次 ' + last + ' → ' + esc(state) +
      ' · 24/7 到 ' + until + '</span></div>';
  }

  function renderDeploy(d) {
    const box = $('#deploy');
    if (!box) return;
    try {
      const mb = d.db_size ? (d.db_size / 1048576).toFixed(2) + ' MB' : '—';
      const up = d.uptime_s ? Math.round(d.uptime_s / 60) + ' 分钟' : '—';
      box.innerHTML = `
        <div class="kv-row"><span class="k">网页地址</span>
          <span class="d"><a href="${esc(d.frontend_url)}" target="_blank" rel="noopener">${esc(d.frontend_url)}</a></span></div>
        <div class="kv-row"><span class="k">接口地址</span>
          <span class="d"><code>${esc(d.api_base)}</code></span></div>
        <div class="kv-row"><span class="k">数据库</span>
          <span class="d"><code>${esc(d.db_file)}</code> · ${mb}</span></div>
        <div class="kv-row"><span class="k">上传文件</span>
          <span class="d"><code>${esc(d.upload_dir)}</code> · ${d.upload_count || 0} 个</span></div>
        <div class="kv-row"><span class="k">运行</span>
          <span class="d">Node ${esc(d.node)} · 已运行 ${up}</span></div>
        ${keepaliveRow(d.keepalive)}
        ${d.jwt_secret_is_default ? '<div class="kv-row"><span class="k">注意</span><span class="d warn">还没设 JWT_SECRET 环境变量 —— 在 Render 里加一个随机值更安全。</span></div>' : ''}
        ${d.data_persistent === false ? '<div class="kv-row"><span class="k">危险</span><span class="d warn">数据库在容器本地（' + esc(d.db_file) + '）—— 每部署一次，全站用户、消息和上传文件都会清空。要挂持久磁盘并把 DB_FILE 指过去（如 /var/data/vvechat.db）。</span></div>' : ''}
      `;
    } catch (e) {
      box.innerHTML = '<div class="empty-note">读取失败：' + esc(e.message) + '</div>';
    }
  }

  // ---------------- 防火墙 / 安全中心 ----------------
  async function loadSecurity() {
    const box = $('#fw-stats');
    try {
      const d = await api('/api/security/overview?limit=60');
      state.security = d;
      renderSecurity(d);
    } catch (e) {
      if (box) box.innerHTML = '<div class="empty-note">安全数据读取失败：' + esc(e.message) + '</div>';
    }
  }
  // 事件详情:完整 UA / 请求头 / 正文
  function eventDetail(e) {
    const L = [];
    L.push('时间: ' + fmtTime(e.ts));
    L.push('来源 IP: ' + e.ip);
    L.push('类型: ' + e.kind + '   级别: ' + e.severity);
    L.push('结果: ' + (e.action === 'blocked' ? '已拦截' : '已记录'));
    if (e.rule) L.push('命中规则: ' + e.rule);
    L.push('请求: ' + (e.method || '-') + ' ' + (e.path || '-'));
    L.push('说明: ' + (e.detail || '-'));
    L.push('User-Agent: ' + (e.ua || '-'));
    if (e.headers) {
      let h = {};
      try { h = JSON.parse(e.headers); } catch (_) {}
      const keys = Object.keys(h || {});
      if (keys.length) {
        L.push('请求头:');
        for (const k of keys) L.push('  ' + k + ': ' + h[k]);
      }
    }
    if (e.payload) L.push('请求正文: ' + e.payload);
    return L.join('\n');
  }

  function renderSecurity(d) {
    const s = d.stats || {};
    const agent = s.agent || {};
    const badge = $('#fw-badge');
    if (badge) {
      badge.textContent = s.enabled ? '运行中' : '已关闭';
      badge.style.color = s.enabled ? '' : 'var(--red)';
    }
    const st = $('#fw-state');
    const stt = $('#fw-state-text');
    if (st && stt) {
      const ok = s.enabled && agent.lastCheckOk !== false;
      st.classList.toggle('chip-ok', ok);
      st.classList.toggle('chip-bad', !ok);
      stt.textContent = ok ? '防火墙运行中' : '防火墙异常';
    }
    const agentEl = $('#fw-agent');
    if (agentEl) {
      // 间隔从接口拿,别在这儿写死 —— 写死过一次就忘了跟着改。
      agentEl.textContent = 'agent · 每 ' + Math.round((agent.intervalMs || 0) / 60000) + ' 分钟自检一次 · ' +
        agent.checks + ' 次 · 失败 ' + agent.failures +
        ' 次 · 自动补规则 ' + (agent.fixes || 0) + ' 条 · 上次 ' + (agent.lastCheckAt ? fmtTime(agent.lastCheckAt) : '—') +
        (agent.lastCheckOk === false ? ' · ⚠ 自检未通过' : ' · 正常');
    }

    const box = $('#fw-stats');
    if (!box) return;
    box.innerHTML = '';
    const stat = (k, v, cls) => {
      const n = el('div', { class: 'stat' });
      n.innerHTML = '<div class="k">' + esc(k) + '</div><div class="v' + (cls ? ' ' + cls : '') + '">' + esc(String(v)) + '</div>';
      return n;
    };
    box.appendChild(stat('已扫描请求', s.scanned || 0));
    box.appendChild(stat('已拦截', s.blocked || 0, (s.blocked || 0) > 0 ? 'warn' : ''));
    box.appendChild(stat('24 小时事件', s.events24h || 0, (s.events24h || 0) > 0 ? 'warn' : ''));
    box.appendChild(stat('当前封禁 IP', (s.blockedIps || []).length, (s.blockedIps || []).length ? 'bad' : ''));

    // 封禁名单
    const ips = s.blockedIps || [];
    if (ips.length) {
      const wrap = el('div', { class: 'events' });
      wrap.appendChild(el('h3', { class: 'sub-title' }, '当前封禁的 IP'));
      for (const b of ips) {
        const row = el('div', { class: 'event event-ban' });
        row.innerHTML =
          '<span class="t">' + (b.until ? fmtTime(b.until) : '—') + '</span>' +
          '<span class="ip">' + esc(b.ip) + '</span>' +
          '<span class="d">' + esc(b.reason || '') +
          (b.rule ? ' · 规则 ' + esc(b.rule) : '') +
          ' · ' + (b.count || 1) + ' 次 · 剩余 ' + fmtRemain(b.remaining_s) + '</span>' +
          '<span class="a blocked">封禁中</span>';
        const btn = el('button', { class: 'unblock' }, '解封');
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          try {
            await api('/api/security/unblock', { method: 'POST', body: { ip: b.ip } });
            toast('已解封 ' + b.ip);
            await loadSecurity();
          } catch (e) {
            toast('解封失败：' + e.message);
            btn.disabled = false;
          }
        });
        row.appendChild(btn);
        wrap.appendChild(row);
      }
      // 放进 #fw-bans（独立容器），不是 #fw-stats —— 后者是 grid，
      // 塞进去会被压成一列窄条，IP 每个字符换一行。
      const banBox = $('#fw-bans');
      if (banBox) banBox.appendChild(wrap);
    }

    // 最近事件
    const ev = $('#fw-events');
    if (!ev) return;
    ev.innerHTML = '';
    // 本机(127.0.0.1)和 agent 自检不是攻击 —— 展示层滤掉,
    // 免得淹没真正的入侵记录,管理员还可能误点「封禁」把自己封了。
    // 数据库里仍然全量留着,CSV 导出和事后排查看得到。
    const events = (d.events || []).filter((e) => !isInternalSource(e.ip));
    if (!events.length) {
      ev.appendChild(el('div', { class: 'empty-note' }, '暂无安全事件 —— 一切正常'));
      return;
    }
    const bannedNow = new Set(ips.map(b => b.ip));
    for (const e of events) {
      const row = el('div', { class: 'event event-row' });
      const top = el('div', { class: 'event-top' });
      top.innerHTML =
        '<span class="t">' + fmtTime(e.ts) + '</span>' +
        '<span class="ip">' + esc(e.ip) + '</span>' +
        '<span class="k">' + esc(e.kind) + '</span>' +
        '<span class="d">' + esc(e.detail || '') + '</span>' +
        '<span class="a ' + (e.action === 'blocked' ? 'blocked' : 'logged') + '">' +
        (e.action === 'blocked' ? '已拦截' : '已记录') + '</span>';
      row.appendChild(top);

      // 一键封禁 / 解封
      const isBanned = bannedNow.has(e.ip);
      // 本机/内网地址封了没用 —— 按钮置灰,别让管理员把自己关在门外。
      const isLocal = /^(127\.|::1$|::ffff:127\.)/.test(e.ip) ||
        /^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(e.ip);
      const banBtn = el('button', { class: 'unblock' }, isBanned ? '解封' : '封禁');
      if (isLocal && !isBanned) { banBtn.disabled = true; banBtn.title = '内网地址不封禁'; }
      banBtn.addEventListener('click', async () => {
        banBtn.disabled = true;
        try {
          if (isBanned) {
            await api('/api/security/unblock', { method: 'POST', body: { ip: e.ip } });
            toast('已解封 ' + e.ip);
          } else {
            const ok = await askConfirm('封禁 IP', '把 ' + e.ip + ' 封 60 分钟?', '封禁');
            if (!ok) { banBtn.disabled = false; return; }
            await api('/api/security/block', {
              method: 'POST',
              body: { ip: e.ip, minutes: 60, reason: '控制台手动封禁:' + e.kind, rule: e.kind },
            });
            toast('已封禁 ' + e.ip);
          }
          await loadSecurity();
        } catch (err) {
          toast('操作失败：' + err.message);
          banBtn.disabled = false;
        }
      });
      top.appendChild(banBtn);

      // 详情(点开看完整 UA / 请求头 / 正文)
      const det = el('details', { class: 'event-detail' });
      det.innerHTML = '<summary>详情</summary><pre>' + esc(eventDetail(e)) + '</pre>';
      row.appendChild(det);
      ev.appendChild(row);
    }

    // agent 自己补的规则
    const rules = d.rules || [];
    if (rules.length) {
      const wrap = el('div', { class: 'events' });
      wrap.appendChild(el('h3', { class: 'sub-title' }, 'agent 自动补的规则'));
      for (const r of rules) {
        const row = el('div', { class: 'event' });
        row.innerHTML =
          '<span class="t">' + fmtTime(r.created_at) + '</span>' +
          '<span class="k">' + esc(r.kind) + '</span>' +
          '<span class="d">' + esc(r.scope) + ' · ' + esc(r.pattern) + ' · ' + esc(r.source) + '</span>';
        wrap.appendChild(row);
      }
      box.appendChild(wrap);
    }
  }

  function render(d) {
    // users
    const uw = $('#users');
    uw.innerHTML = '';
    $('#user-count').textContent = d.users.length;
    for (const u of d.users) {
      const isJack = u.username === 'Jack';
      const row = el('div', { class: 'user-row' });
      const isAssistant = u.username === 'AI' || u.username === 'Jacky Bot' || u.username === 'Qwen';
      const hasEmoji = !!u.avatar_emoji;
      const hasPhoto = !!u.avatar;
      // 助手的头像底色是黑的(绿色是普通用户的),发光圆环压在上面。
      const bg = isAssistant ? 'background:var(--bg);'
        : (hasPhoto ? 'background:transparent;'
          : (hasEmoji ? 'background:rgba(255,255,255,0.55);'
            : (u.avatar_color ? `background:linear-gradient(135deg, ${u.avatar_color}, ${shade(u.avatar_color, -25)});` : '')));
      // 头像内容:上传的照片 > 表情 > 首字母 —— 跟聊天界面一个规矩。
      const face = isAssistant ? assistantRing()
        : (hasPhoto ? '<img class="avatar-img" src="' + esc(u.avatar) + '" alt=""/>'
          : (hasEmoji ? '<span class="avatar-emoji">' + esc(u.avatar_emoji) + '</span>' : esc(initials(u.username))));
      row.innerHTML = `
        <div class="avatar${isJack ? ' jack' : ''}" style="${isJack ? '' : bg}">${face}</div>
        <div class="u-meta">
          <div class="u-name">${esc(u.username)}${isJack ? ' <span class="jack-tag">管理员</span>' : ''}${(u.is_system || u.is_assistant) ? ' <span class="jack-tag sys">系统账号</span>' : ''}</div>
          <div class="u-sub">ID ${u.id} · 注册于 ${fmtTime(u.created_at)}${u.bio ? ' · ' + esc(u.bio) : ''}</div>
        </div>`;
      // 系统账号(Jacky Bot / 文件传输助手)不给注销按钮 ——
      // 删了群里的机器人就没了,文件也没地方放。
      if (!isJack && !u.is_system && !u.is_assistant) {
        const kill = el('button', { class: 'kill', 'data-id': u.id }, '注销');
        kill.addEventListener('click', async () => {
          const ok = await askConfirm(
            '注销账号',
            '确定永久删除「' + u.username + '」吗？该账号发出过的全部消息、好友关系和好友申请都会一并消失，无法恢复。',
            '永久删除'
          );
          if (!ok) return;
          if (!await ensureStepUp()) return;
          kill.disabled = true;
          try {
            await api('/api/control/purge-user/' + u.id, {
              method: 'POST', body: {},
              headers: { 'X-Step-Up': stepUpToken },
            });
            toast('已注销 ' + u.username);
            await load();
          } catch (e) {
            toast('注销失败：' + e.message);
            kill.disabled = false;
          }
        });
        row.appendChild(kill);
      }
      uw.appendChild(row);
    }

    // 1:1 conversations —— 只显示「谁和谁、多少条」。
    // 消息正文不再提供（隐私）：服务端已经不下发，这里也不留入口。
    const cw = $('#convos');
    cw.innerHTML = '';
    $('#convo-count').textContent = d.conversations.length;
    if (!d.conversations.length) {
      cw.appendChild(el('div', { class: 'empty-note' }, '暂无好友对话'));
    }
    for (const c of d.conversations) {
      const box = el('div', { class: 'convo' });
      const head = el('div', { class: 'convo-head' });
      head.innerHTML = `<span style="color:#a78bfa">${esc(c.user_a.username)}</span><span class="arrow">↔</span><span style="color:#60a5fa">${esc(c.user_b.username)}</span>`;
      box.appendChild(head);
      box.appendChild(el('span', { class: 'convo-count' }, (c.message_count || 0) + ' 条'));
      cw.appendChild(box);
    }

    // Jacky Bot 的对话记录:默认折叠,展开后能再收起。
    const jf = $('#jacky-fold');
    const jc = $('#jacky-convos');
    const jcc = $('#jacky-convo-count');
    if (jf && jc) {
      const jlist = d.jacky_conversations || [];
      if (jcc) jcc.textContent = jlist.length;
      jc.innerHTML = '';
      if (!jlist.length) {
        jc.appendChild(el('div', { class: 'empty-note' }, '暂无 Jacky Bot 的对话'));
      }
      for (const c of jlist) {
        // 每段 1 对 1 聊天都能展开看正文、再点收起。
        const box = el('details', { class: 'convo convo-fold' });
        const head = el('summary', { class: 'convo-head' });
        head.innerHTML = `<span style="color:#a78bfa">Jacky Bot</span><span class="arrow">↔</span><span style="color:#60a5fa">${esc(c.peer.username)}</span>`;
        head.appendChild(el('span', { class: 'convo-count' }, (c.message_count || 0) + ' 条'));
        box.appendChild(head);
        const msgs = el('div', { class: 'jacky-msgs' });
        box.appendChild(msgs);
        // 展开时才去拉正文,拉过一次就记住 —— 再展开不用重新请求。
        let loaded = false;
        box.addEventListener('toggle', async () => {
          if (!box.open || loaded) return;
          loaded = true;
          msgs.appendChild(el('div', { class: 'empty-note' }, '加载中…'));
          try {
            const r = await api('/api/control/jacky-messages?peer=' + c.peer.id);
            msgs.innerHTML = '';
            const list = r.messages || [];
            if (!list.length) {
              msgs.appendChild(el('div', { class: 'empty-note' }, '没有消息'));
            } else {
              if (r.truncated) msgs.appendChild(el('div', { class: 'privacy-note' }, '只显示最近 300 条'));
              for (const m of list) {
                msgs.appendChild(el('div', { class: 'jacky-msg' + (m.from_bot ? ' bot' : '') },
                  el('span', { class: 'who' }, m.from_bot ? 'Jacky Bot' : c.peer.username),
                  el('span', { class: 'txt' }, m.content),
                  el('span', { class: 'tm' }, fmtTime(m.created_at))));
              }
            }
          } catch (e) {
            loaded = false;
            msgs.innerHTML = '';
            msgs.appendChild(el('div', { class: 'empty-note' }, '加载失败：' + e.message));
          }
        });
        jc.appendChild(box);
      }
      jc.appendChild(el('div', { class: 'privacy-note' },
        '这里能看到每个人跟 Jacky Bot 的私聊正文;好友之间的私聊和群聊正文仍然只给条数。'));
      // 展开/收起时换提示文字
      const hint = jf.querySelector('.fold-hint');
      const syncHint = () => { if (hint) hint.textContent = jf.open ? '收起' : '展开'; };
      jf.addEventListener('toggle', syncHint);
      syncHint();
    }

    // 官方群：同样只有条数。
    const gw = $('#groups');
    gw.innerHTML = '';
    const gCounts = d.group_message_counts || {};
    // 这里报的是「群聊数量」= 群个数,不是消息条数。
    $('#group-count').textContent = (d.groups || []).length;
    const gNames = (d.groups || []).filter(g => g.is_official || Object.prototype.hasOwnProperty.call(gCounts, String(g.id)));
    if (!gNames.length) {
      gw.appendChild(el('div', { class: 'empty-note' }, '暂无群消息'));
    }
    for (const g of gNames) {
      const box = el('div', { class: 'convo' });
      const head = el('div', { class: 'convo-head' });
      head.innerHTML = `<span>${esc(g.name)}</span>`;
      box.appendChild(head);
      box.appendChild(el('span', { class: 'convo-count' }, (gCounts[String(g.id)] || 0) + ' 条'));
      gw.appendChild(box);
    }
    gw.appendChild(el('div', { class: 'privacy-note' }, '消息正文不再下发，也不提供查看入口。'));

    renderKpis(d);
  }

  // ---------- KPI 卡片 ----------
  function renderKpis(d) {
    const box = $('#kpis');
    if (!box) return;
    // 「好友会话」= 1 对 1 的会话数;「群聊数量」= 1 对多的群个数。
    const convos = (d.conversations || []).length;
    const groupCount = (d.groups || []).length;
    const sec = state.security && state.security.stats ? state.security.stats : {};
    const blocked = (sec.blockedIps || []).length;
    const items = [
      { k: '账号总数', v: (d.users || []).length, s: '含系统账号' },
      { k: '好友会话', v: convos, s: '1 对 1 的私聊', },
      { k: '群聊数量', v: groupCount, s: '1 对多的群聊个数' },
      { k: '当前封禁', v: blocked, s: '被防火墙挡下的 IP', cls: blocked ? 'bad' : '' },
    ];
    box.innerHTML = '';
    for (const it of items) {
      const n = el('div', { class: 'kpi' + (it.cls ? ' k-' + it.cls : '') });
      n.innerHTML = '<div class="k">' + esc(it.k) + '</div><div class="v' + (it.cls ? ' ' + it.cls : '') + '">' + esc(String(it.v)) + '</div><div class="s">' + esc(it.s) + '</div>';
      box.appendChild(n);
    }
  }

  // 本机 / agent 自己 —— 不是攻击者。跟 firewall.js 里的判断一致。
  function isInternalSource(ip) {
    const s = String(ip || '');
    if (s === 'self-check' || s === 'agent') return true;
    if (s === '::1' || s === '::ffff:127.0.0.1') return true;
    const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    return !!m && Number(m[1]) === 127;
  }

  function shade(hex, percent) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return hex;
    let [r, g, b] = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    r = Math.max(0, Math.min(255, Math.round(r + r * percent / 100)));
    g = Math.max(0, Math.min(255, Math.round(g + g * percent / 100)));
    b = Math.max(0, Math.min(255, Math.round(b + b * percent / 100)));
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  // ---------------- actions ----------------
  $('#btn-refresh').addEventListener('click', load);

  // 已发过的通报 —— 列表点一条，右侧详情里看全文和撤回。
  const announceList = $('#announce-list');
  const announceDetail = $('#announce-detail');
  const announceCount = $('#announce-count');
  let announceItems = [];
  let announcePicked = null;

  function announceTime(ts) {
    const d = new Date(Number(ts) || 0);
    if (!ts || isNaN(d.getTime())) return '';
    return d.toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false,
    });
  }

  function renderAnnounceList() {
    if (!announceList) return;
    announceList.innerHTML = '';
    if (!announceItems.length) {
      announceList.appendChild(el('div', { class: 'empty-note' }, '还没有发过通报'));
      return;
    }
    for (const a of announceItems) {
      // 列表只给一行摘要（正文第一行），全文在详情层里
      const head = String(a.body || '').split('\n')[0];
      announceList.appendChild(el('button', {
        type: 'button',
        class: 'announce-row' + (String(a.id) === String(announcePicked) ? ' active' : ''),
        onclick: () => { announcePicked = a.id; renderAnnounceList(); renderAnnounceDetail(); },
      },
        el('div', { class: 'announce-row-body' }, head),
        el('div', { class: 'announce-row-time' }, announceTime(a.created_at))
      ));
    }
  }

  function renderAnnounceDetail() {
    if (!announceDetail) return;
    const a = announceItems.find(x => String(x.id) === String(announcePicked));
    announceDetail.innerHTML = '';
    if (!a) {
      announceDetail.appendChild(el('div', { class: 'empty-note' }, '点中间那栏的一条，看全文和撤回'));
      return;
    }
    announceDetail.appendChild(el('div', { class: 'announce-detail-time' }, announceTime(a.created_at)));
    announceDetail.appendChild(el('div', { class: 'announce-detail-body' }, a.body));
    if (a.body_en) announceDetail.appendChild(el('div', { class: 'announce-detail-en' }, a.body_en));
    announceDetail.appendChild(el('button', {
      class: 'btn btn-sm btn-danger',
      onclick: async () => {
        if (!await askConfirm('撤回通报', '撤回后所有人的铃铛里就看不到这条了。确定吗？', '撤回')) return;
        try {
          if (!await ensureStepUp()) return;
          await api('/api/control/announcement/' + a.id, {
            method: 'DELETE', headers: { 'X-Step-Up': stepUpToken },
          });
          toast('已撤回');
          announcePicked = null;
          await loadAnnouncements();
        } catch (e) {
          toast('撤回失败：' + e.message);
        }
      },
    }, '撤回这条'));
  }

  async function loadAnnouncements() {
    if (!announceList) return;
    try {
      const r = await api('/api/control/announcements');
      announceItems = (r && r.announcements) || [];
      if (announceCount) announceCount.textContent = String(announceItems.length);
      if (announcePicked != null && !announceItems.some(x => String(x.id) === String(announcePicked))) {
        announcePicked = null;   // 刚撤回的那条已经不在列表里了
      }
      renderAnnounceList();
      renderAnnounceDetail();
    } catch (e) {
      announceList.innerHTML = '<div class="empty-note">读取失败：' + esc(e.message) + '</div>';
    }
  }
  // 写通报的框 + 字数 —— 写的时候就知道还剩多少。
  const announceBox = $('#announce-text');
  const announceLen = $('#announce-len');
  // 英文版（可选）—— 填了就用你写的；留空就自动翻。
  const announceBoxEn = $('#announce-text-en');
  if (announceBox && announceLen) {
    const updLen = () => { announceLen.textContent = (announceBox.value || '').length + ' / 1000'; };
    announceBox.addEventListener('input', updLen);
    updLen();
  }

  // 自动翻英文 —— 走管理员自己的网络。
  // 机房 IP（Render 出口）被 MyMemory 限流，管理员的浏览器反而没事。
  // MyMemory 一次只吃 500 字节，长文按句号切开分次翻。
  async function translateToEn(text) {
    const chunks = [];
    let rest = String(text || '').trim();
    while (rest.length) {
      if (rest.length <= 300) { chunks.push(rest); break; }
      let cut = rest.lastIndexOf('。', 300);
      if (cut < 120) cut = rest.lastIndexOf('\n', 300);
      if (cut < 120) cut = 300;
      chunks.push(rest.slice(0, cut + 1));
      rest = rest.slice(cut + 1).trim();
    }
    const out = [];
    for (const c of chunks) {
      const u = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(c) + '&langpair=zh-CN|en-US';
      const r = await fetch(u);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      let t = String((j.responseData && j.responseData.translatedText) || '');
      // 配额用完时它会把警告塞在译文里 —— 那不是译文
      if (!t || /MYMEMORY WARNING/i.test(t)) throw new Error('translate failed');
      const d = document.createElement('textarea');
      d.innerHTML = t;                       // 解 HTML 实体
      out.push(d.value);
    }
    return out.join('\n');
  }

  // 全体通报 —— 发给所有人，铃铛里都会收到。
  const announceBtn = $('#btn-announce');
  if (announceBtn) {
    announceBtn.addEventListener('click', async () => {
      const box = announceBox;
      const text = (box.value || '').trim();
      if (!text) { toast('通报内容不能为空'); box.focus(); return; }
      // 英文版没填就自动翻 —— 翻好先摆在框里，管理员看得见再确认。
      let textEn = (announceBoxEn ? (announceBoxEn.value || '').trim() : '');
      if (!textEn && /[\u4e00-\u9fa5]/.test(text)) {
        announceBtn.disabled = true;
        try {
          textEn = await translateToEn(text);
          if (announceBoxEn) announceBoxEn.value = textEn;
        } catch (e) {
          // 翻不了就照发 —— 服务器会后台再翻一次
          console.warn('[announce] 自动翻译没成功，交给服务器后台翻', e);
          textEn = '';
        } finally {
          announceBtn.disabled = false;
        }
      }
      const ok = await askConfirm(
        '发给所有人',
        '这条通报会出现在每一个用户的铃铛里，未读时铃铛上会有角标。确定发送吗？',
        '发送'
      );
      if (!ok) return;
      announceBtn.disabled = true;
      try {
        if (!await ensureStepUp()) return;
        const r = await api('/api/control/broadcast', {
          method: 'POST', body: { text, textEn },
          headers: { 'X-Step-Up': stepUpToken },
        });
        box.value = '';
        if (announceBoxEn) announceBoxEn.value = '';
        if (announceLen) announceLen.textContent = '0 / 1000';
        toast('已发给所有人');
        await loadAnnouncements();
        // 发完就选中它 —— 详情层立刻能看到发出去的样子
        if (r.announcement && r.announcement.id) {
          announcePicked = r.announcement.id;
          renderAnnounceList();
          renderAnnounceDetail();
        }
        console.log('[announce]', r.announcement);
      } catch (e) {
        toast('发送失败：' + e.message);
      } finally {
        announceBtn.disabled = false;
      }
    });
  }

  // 导出安全事件 CSV(要带 token,所以用 fetch 取回 blob 再存)。
  const exportBtn = $('#btn-export');
  if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
      exportBtn.disabled = true;
      try {
        const r = await fetch(API_BASE + '/api/security/events.csv?limit=1000', {
          headers: { 'Authorization': 'Bearer ' + state.token },
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const blob = await r.blob();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'vvechat-security-events.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast('已导出 CSV');
      } catch (e) {
        toast('导出失败：' + e.message);
      } finally {
        exportBtn.disabled = false;
      }
    });
  }

  $('#btn-scan').addEventListener('click', async () => {
    const btn = $('#btn-scan');
    btn.disabled = true;
    try {
      await api('/api/security/scan', { method: 'POST', body: {} });
      toast('自检完成');
      await loadSecurity();
    } catch (e) {
      toast('自检失败：' + e.message);
    } finally {
      btn.disabled = false;
    }
  });

  $('#btn-format').addEventListener('click', async () => {
    const ok = await askConfirm(
      '格式化一切信息',
      '这会把 VVeChat 恢复到最初状态：除基本功能和管理员 Jack 外，所有账号、照片和消息都会被永久删除，无法恢复。确定继续吗？',
      '全部删除'
    );
    if (!ok) return;
    const btn = $('#btn-format');
    btn.disabled = true;
    try {
      if (!await ensureStepUp()) return;
      await api('/api/control/format-all', {
        method: 'POST', body: {},
        headers: { 'X-Step-Up': stepUpToken },
      });
      toast('已格式化，一切恢复初始状态');
      await load();
    } catch (e) {
      toast('格式化失败：' + e.message);
    } finally {
      btn.disabled = false;
    }
  });

  // ---------------- boot ----------------
  (async function init() {
    // honour the stored theme
    try {
      const t = localStorage.getItem('vve:theme');
      if (t === 'dark') document.body.classList.add('dark');
    } catch (_) {}
    // 顶栏的按钮在登录前不可用 —— 否则点了会拿到 "missing token"
    const topbarBtns = Array.from(document.querySelectorAll('.topbar-right .pill'));
    const setTopbarEnabled = (on) => topbarBtns.forEach(b => { b.disabled = !on; });
    setTopbarEnabled(false);
    // restore an admin session if we have one
    try {
      const t = sessionStorage.getItem('vve-ctl-token');
      if (t) {
        state.token = t;
        const probe = await api('/api/control/snapshot');
        state.data = probe;
        $('#gate').classList.add('hidden');
        $('#panel').classList.remove('hidden');
        setTopbarEnabled(true);
        await load();
      }
    } catch (_) {
      state.token = '';
    }
  })();

  window.addEventListener('error', (e) => console.error('[control]', e.error || e.message));
})();
