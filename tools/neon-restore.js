#!/usr/bin/env node
/* Neon 恢复子进程
   ------------------------------------------------------------
   启动时把本地 SQLite 的内容从 Neon(Postgres)搬回来 —— 前提是本地是空的
   (Render 免费版换容器后就是这样)。

   为什么单独一个进程:pg 是异步的,而主流程是同步的模块加载,没法 await。
   父进程同步等这个子进程跑完,顺序就确定了:
     恢复 → 算 pepper → 建官方群 → 种子账号 → 开门

   用法: NEON_DATABASE_URL=xxx node tools/neon-restore.js <db文件>
   结果打在 stdout 的 __RESULT__ 那一行(父进程靠它判断成没成功)。
*/
'use strict';

const path = require('path');
const Database = require('better-sqlite3');

const dbFile = process.argv[2];
const url = process.env.NEON_DATABASE_URL;
const done = (obj, code) => {
  console.log('__RESULT__' + JSON.stringify(obj));
  process.exit(code);
};

if (!dbFile || !url) {
  done({ ok: false, error: '缺少参数:db 文件路径或 NEON_DATABASE_URL' }, 1);
}

(async () => {
  const { NeonMirror, makePg } = require(path.join(__dirname, '..', 'db-neon.js'));
  const { pool, query } = makePg(url);
  const db = new Database(dbFile);
  const mirror = new NeonMirror(db, query);
  await mirror.syncSchema();
  const r = await mirror.restoreIfEmpty();
  db.close();
  await pool.end();
  done({ ok: true, ...r });
})().catch(e => {
  done({ ok: false, error: (e && e.message) || String(e) }, 1);
});
