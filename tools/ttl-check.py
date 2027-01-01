import sqlite3, json, sys
# 把清理后的状态读出来，交给 node 断言。
c = sqlite3.connect(sys.argv[1])
q = lambda s: c.execute(s).fetchone()[0]
old_moment = c.execute("SELECT content, images, likes, comments FROM moments WHERE content='老动态'").fetchone()
out = {
  'old_media_msgs': q("SELECT COUNT(*) FROM messages WHERE type IN ('image','file') AND content IN ('data:image/png;base64,AAA','oldfile')"),
  'fresh_img_msgs': q("SELECT COUNT(*) FROM messages WHERE content='data:image/png;base64,BBB'"),
  'old_files': q("SELECT COUNT(*) FROM files WHERE id='oldfileid'"),
  'new_files': q("SELECT COUNT(*) FROM files WHERE id='newfileid'"),
  'old_moment': list(old_moment) if old_moment else None,
  'fresh_moment_images': q("SELECT images FROM moments WHERE content='新动态'"),
  'cover': q("SELECT data FROM moment_covers WHERE user_id=1"),
}
print(json.dumps(out, ensure_ascii=False))
