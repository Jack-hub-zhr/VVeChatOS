import sqlite3, json, sys
# 往临时库里塞两批数据：30 天前的（该被清）和昨天的（该留着）。
db = sys.argv[1]
old = int(sys.argv[2])
fresh = int(sys.argv[3])
c = sqlite3.connect(db)

# 30 天前：image 消息、file 消息、files 行、moment（带配图+评论+点赞）、朋友圈封面
c.execute("INSERT INTO messages (conv_type, conv_id, sender_id, content, type, meta, reply_to, is_deleted, created_at) VALUES ('user',1,1,?,'image',NULL,NULL,0,?)", ('data:image/png;base64,AAA', old))
c.execute("INSERT INTO messages (conv_type, conv_id, sender_id, content, type, meta, reply_to, is_deleted, created_at) VALUES ('user',1,1,?,'file',NULL,NULL,0,?)", ('oldfile', old))
c.execute("INSERT INTO files (id, owner_id, name, mime, size, path, conv_type, conv_id, created_at) VALUES ('oldfileid',1,'a.bin','application/octet-stream',3,'oldfile.bin','user','u_1_1',?)", (old,))
c.execute("INSERT INTO moments (user_id, content, images, likes, comments, created_at) VALUES (1,?,?,?,?,?)",
          ('老动态', json.dumps(['data:image/png;base64,AAA']), json.dumps(['2']), json.dumps([{'username':'b','text':'hi'}]), old))
c.execute("INSERT INTO moment_covers (user_id, data, updated_at) VALUES (1,?,?)", ('data:image/png;base64,AAA', old))

# 昨天：全都该留着
c.execute("INSERT INTO messages (conv_type, conv_id, sender_id, content, type, meta, reply_to, is_deleted, created_at) VALUES ('user',1,1,?,'image',NULL,NULL,0,?)", ('data:image/png;base64,BBB', fresh))
c.execute("INSERT INTO files (id, owner_id, name, mime, size, path, conv_type, conv_id, created_at) VALUES ('newfileid',1,'b.bin','application/octet-stream',3,'newfile.bin','user','u_1_1',?)", (fresh,))
c.execute("INSERT INTO moments (user_id, content, images, likes, comments, created_at) VALUES (1,?,?,?,?,?)",
          ('新动态', json.dumps(['data:image/png;base64,BBB']), '[]', '[]', fresh))
c.commit()
print('seeded')
