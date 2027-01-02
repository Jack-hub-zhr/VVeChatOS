/* ==========================================================
   VVeChat — frontend app v3 (clean rebuild)
   ========================================================== */

(() => {
  // ---------- config ----------
  const DEFAULT_PROD_API = 'https://vvechat.onrender.com';
  const API_BASE = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://127.0.0.1:3000'
    : (window.VVECHAT_API || DEFAULT_PROD_API);
  const IS_MOCK = !API_BASE && !!window.__mockBackend;

  // ---------- i18n strings (no function calls — safe) ----------
  const STRINGS = {
    zh: {
      theme_auto: '跟随系统',
      theme_light: '浅色',
      theme_dark: '深色',
      ai_checking: '正在检查中转状态…',
      think_low: '思考 · 低',
      think_medium: '思考 · 中',
      think_high: '思考 · 高',
      plus_title: '搜索 / 添加',
      plus_add_user: '添加用户',
      plus_add_user_desc: '按用户名搜索并发送申请',
      their_username: '对方的用户名',
      requests_title: '好友申请',
      members_title: '群成员',
      profile_title: '个人资料',
      confirm_title: '确认',
      reconnecting: '正在重新连接…',
      cancel: '取消',
      cancel_at: '取消 @',
      tag_official: '官方',
      official_group_name: 'VVeChat 官方群',
      me: '我',
      file_assistant_name: '文件传输助手',
      ok: '确定',
      send_request: '发送申请',
      auth_username: '用户名',
      auth_password: '密码',
      auth_err_fill: '请填写用户名和密码',
      auth_loading_login: '登录中…',
      auth_loading_register: '注册中…',
      auth_ok_login: '登录成功',
      auth_ok_register: '注册成功，已加入官方群',
      err_network: '无法连接服务器',
      err_timeout: '服务器响应超时（可能在冷启动）',
      wakeup_hint: '服务正在唤醒，约需 30 秒，请稍候…',
      err_username_required: '用户名和密码不能为空',
      err_self: '不能加自己',
      err_already_friend: '已经是好友了',
      err_pending: '已发送过申请，等待对方处理',
      err_user_not_found: '该用户不存在',
      err_username_taken: '该用户名已被使用',
      err_username_len: '用户名长度需 2-24',
      err_password_len: '密码至少 4 位',
      err_account: '账号不存在',
      err_password_wrong: '密码错误',
      err_load: '加载失败',
      err_send: '发送失败',
      err_action: '操作失败',
      err_group_create_min: '至少选择 1 位好友',
      err_group_create_name: '请输入群名称',
      ok_friend_added: '已添加好友',
      ok_rejected: '已拒绝',
      ok_auto_friend: '对方也发过申请，已自动互加好友',
      ok_request_sent: '申请已发送，等待对方处理',
      ok_group_created: '群创建成功',
      ok_joined: '已加入群',
      toast_copied: '已复制',
      toast_img_too_big: '图片超过 5MB',
      toast_img_only: '只支持图片',
      msg_deleted: '消息已删除',
      msg_deleted_title: '撤回这条消息？',
      empty: '暂无',
      notice_title: '官方通报',
      notice_announcement: '官方通报',
      notice_empty: '暂无通报',
      notice_new: '有新的官方通报',
      notice_center: '通知中心',
      guide_open: '使用说明',
      notice_all: '全部',
      notice_friend: '好友申请',
      notice_group: '入群申请',
      notice_none: '这里还没有通知',
      notice_pick_one: '左边挑一条通知看详情',
      notice_joined: '已同意入群',
      no_friends_yet: '还没有好友',
      tap_magnifier_to_search: '点击右上角放大镜搜索',
      splash_hint: '（点击任意一处开始使用）',
      no_groups_yet: '还没有群聊',
      today: '今天',
      sent: '已发送',
      read: '已读',
      img_alt: '图片',
      type_image: '🖼  图片',
      new_msg: '新消息',
      online: '在线',
      friend: '好友',
      member_sub: '成员',
      group_sub: '群聊',
      official_sub: '系统通知、新人欢迎',
      reply: '回复',
      add: '加入',
      cancel: '取消',
      ok: '确定',
      avatar_picker_title: '选择头像',
      nav_moment: '日常',
      nav_webhub: 'WebHub',
      webhub_sub: '让每一份有趣的想法都能被看到',
      webhub_add: '发布',
      webhub_info: '说明',
      webhub_publish_title: '发布到 WebHub',
      webhub_url: '网址',
      webhub_desc: '一句说明',
      webhub_desc_ph: '这个网站是做什么的？',
      webhub_cover: '截图',
      webhub_pick: '选截图（可以多选）',
      webhub_shots_hint: '最多 9 张 · 挑一张当封面',
      webhub_set_cover: '设为封面',
      webhub_cover_tag: '封面',
      webhub_submit: '发布',
      webhub_published: '已发布',
      webhub_need_url: '网址得能打开（要写成 https:// 开头）',
      webhub_need_desc: '写一句说明吧',
      webhub_need_cover: '选几张截图吧',
      webhub_max9: '截图最多 9 张',
      webhub_failed: '发布失败',
      webhub_empty: '还没有人分享网站',
      webhub_official: 'VVeChat官方',
      webhub_detail: '更多描述',
      webhub_detail_ph: '点开条目后会看到这段文字',
      webhub_open_site: '打开网站',
      webhub_made: '制作',
      webhub_prev: '上一张',
      webhub_next: '下一张',
      webhub_add_shot: '加一张图',
      webhub_del_shot: '删掉这张',
      webhub_comments: '评论',
      webhub_comment_ph: '说点什么…',
      webhub_comment_send: '发送',
      webhub_comment_empty: '还没有评论，来说第一句',
      webhub_comment_del: '删掉这条',
      webhub_comment_failed: '评论发不出去',
      webhub_backup_dl: '下载本地备份',
      webhub_backup_up: '从备份文件恢复',
      webhub_backup_done: '本地备份已下载',
      webhub_backup_restored: '本地备份已恢复',
      webhub_backup_bad: '这个备份文件读不了',
      translate_by_jackybot: 'Translate by JackyBot',
      translate_working: 'JackyBot 正在翻译…',
      translate_failed: '翻译没成功，等会儿再试',
      translate_show_en: 'Show the original',
      close: '关闭',
      pref_memory: '内存管理',
      pref_memory_desc: '浏览器本地占用',
      pref_memory_clear: '清理',
      pref_memory_cleared: '本地缓存已清空',
      pref_cache_chat: '聊天记录本地缓存',
      pref_cache_chat_desc: '在浏览器里留一份最近会话的副本，秒开和断网时也能看。服务器上的才是准的。',
      pref_cache_off: '本地缓存已关闭',
      pref_cache_on: '本地缓存已开启',
      moment_title: '日常',
      moment_compose: '发一条日常…',
      moment_compose_title: '发一条日常',
      moment_ph: '这一刻的想法…',
      moment_add_img: '添加图片',
      moment_publish: '发表',
      moment_write: '写点什么',
      moment_add: '加图片',
      moment_side_write: '编写文案',
      draft_prefix: '【草稿】',
      friend_tag_label: '标签（可选）',
      friend_tag_ph: '给这个好友起个标签，比如「同事」',
      cat_users: '用户',
      cat_system: '系统',
      tag_pick: '词条',
      tag_auto: '不分类',
      tag_custom_ph: '自定义词条',
      tag_saved: '词条已更新',
      pref_version: '版本',
      loading_retry: '加载中…（点这里重试）',
      member_unit: '人',
      moment_like: '点赞',
      moment_comment: '评论',
      moment_delete: '删除',
      moment_zoom: '点击查看原图',
      moment_draft_title: '删除后自动保存为草稿',
      moment_draft_sub: '下次打开时自动显示为编辑完成的草稿',
      moment_draft_yes: '要',
      moment_draft_no: '不必了',
      moment_draft_badge: '草稿',
      moment_draft_edit: '编辑',
      moment_publishing: '发布中',
      moment_publish_done: '发布完成',
      moment_del_title: '删除这条动态',
      moment_del_msg: '删掉之后就没了,确定吗?',
      moment_del_ok: '删除',
      moment_empty: '还没有动态',
      moment_has_img: '[图片]',
      moment_detail_title: '这条动态',
      moment_no_detail: '往右翻一条动态,这里会显示它的点赞和评论',
      moment_likes: '点赞',
      moment_comments: '评论',
      moment_no_likes: '还没有人点赞',
      moment_comment_sent: '评论已发送',
      moment_no_comments: '还没有评论',
      btn_back: '返回',
      avatar_upload: '上传照片',
      btn_pick_avatar: '选择头像',
      btn_change_avatar: '更换头像',
      profile_title: '我的资料',
      profile_username: '用户名',
      profile_bio: '个人简介',
      profile_bio_ph: '说点什么吧…',
      profile_color: '头像颜色',
      profile_bio_empty: '这个人很懒，什么都没写',
      profile_saved: '已保存',
      bio_sub: '好友',
      ai_assistant_role: 'AI 助手',
      bio_online: '在线',
      me: '我',
      member: '成员',
      btn_pm: '私聊',
      btn_edit: '编辑资料',
      btn_msg: '发消息',
      btn_save: '保存',
      btn_refresh: '刷新',
      btn_back: '返回',
      btn_logout: '退出',
      btn_login: '登录',
      btn_register: '注册',
      btn_logout: '退出登录',
      confirm_logout: '确定要退出登录？',
      btn_accept: '同意',
      btn_reject: '拒绝',
      btn_delete: '撤回',
      btn_copy: '复制',
      btn_reply: '回复',
      btn_retry: '↻ 点此重试',
      toast_friend_req: '{0} 想加你为好友',
      toast_req_accepted: '对方接受了你的好友申请',
      toast_req_rejected: '对方拒绝了你的好友申请',
      toast_new_friend: '{0} 成为你的好友啦',
      // 好友申请被同意 → 弹出的消息提醒(跟群聊新消息一样)
      friend_accepted_msg: '{0} 同意添加你为好友，现在可以开始聊天了',
      friend_accepted_sub: '新好友',
      // 朋友圈封面
      cover_pick: '换个封面',
      cover_pick_title: '朋友圈封面',
      cover_official: '官方配色',
      cover_upload: '上传照片',
      cover_use: '使用',
      cover_current: '当前封面',
      cover_remove_photo: '用回官方配色',
      cover_upload_ph: '选择一张照片当封面',
      cover_saved: '封面已更新',
      cover_uploaded: '照片已上传',
      toast_new_group: '你被拉入群：{0}',
      req_want: '想加你为好友 · ',
      loading: '加载中',
      group_count: '已选',
      group_min_hint: '至少 1 位好友',
      admin_login_title: '管理员登录',
      admin_active: '管理员已激活',
      admin_key_placeholder: '输入管理员密钥',
      admin_panel: '管理面板',
      admin_users: '用户',
      admin_groups: '群',
      admin_messages: '消息',
      admin_official_msgs: '官方群消息',
      admin_wipe_official: '清空官方群消息',
      admin_wipe_official_hint: '删除官方群内的所有消息（不可恢复）',
      admin_wipe_official_btn: '清空官方群',
      admin_batch: '批量删除',
      admin_batch_hint: '按群 ID / 发送者 / 关键字 / 仅官方群筛选',
      admin_group_id: '群 ID（可选）',
      admin_sender_id: '发送者 ID（可选）',
      admin_keyword: '内容包含',
      admin_official_only: '仅官方群',
      admin_preview: '预览',
      admin_execute: '执行删除',
      admin_logout: '退出管理员',
      admin_logout_btn: '退出',
      admin_need_login: '需要先登录管理员',
      admin_key_wrong: '密钥错误',
      admin_logged_out: '已退出管理员',
      confirm_wipe_official: '确定清空官方群所有消息？此操作不可恢复',
      confirm_batch: '确定删除匹配的消息？',
      matched: '匹配',
      deleted: '已删除',
      wiped: '已清空',
      admin_delete: '管理员删除',
      admin_badge: '管理员',
      jack_delete: 'Jack 删除',
      jack_remove: '移除',
      confirm_jack_delete: '确定要删除这条消息？',
      confirm_delete_msg: '确定要删除这条消息？',
      admin_dev: '管理员 / 开发者',
      forward: '转发',
      forward_to: '转发到',
      reply: '引用',
      copied: '已复制',
      copy_failed: '复制失败',
      forwarded: '已转发',
      groups: '群聊',
      confirm_kick: '确定把 {0} 从群里移除？',
      removed: '已移除',
      rename_group: '重命名',
      rename_group_prompt: '新的群名称',
      rename_ok: '已修改',
      members: '成员',
      only_jack_rename_official: '只有 Jack 才能修改官方群名称',
      nav_chats: '聊天',
      nav_assistant: 'AI',
      nav_discover: '发现',
      discover_title: '发现',
      discover_sub: '看看大家在聊什么',
      discover_empty: '还没有人推荐群聊',
      discover_empty_sub: '你可以自己建一个',
      cg_title: '建个群聊',
      cg_name: '群名称',
      cg_emoji: '群头像',
      cg_emoji_random: '🎲 随机换一个',
      cg_emoji_hint: '不挑也行，开群时自动随机分配',
      plus_create_group: '建个群聊',
      plus_create_group_desc: '拉人一起聊，自选群头像',
      cg_name_ph: '给群起个名字',
      cg_recommend: '在 发现页 里推荐',
      cg_recommend_note: '此开关将在群聊的设置里显示',
      cg_create: '创建',
      pref_discover: '发现',
      pref_discover_desc: '看看别人建的群聊，申请加入就能一起聊',
      pref_guide: '功能说明',
      pref_guide_title: '重看一遍各页说明',
      pref_guide_desc: '清掉「看过」的记录，重新弹出五个页面的使用说明',
      nav_personal: '设置',
      pref_look: '外观',
      pref_550c: '550C 启动动画主题',
      pref_550c_desc: '重新进入账号时用 550C 开机动画替代欢迎页，并切换为琥珀色终端风格',
      pref_density: '界面密度',
      pref_density_desc: '列表和消息的疏密',
      pref_compact: '紧凑',
      pref_normal: '标准',
      pref_roomy: '宽松',
      pref_font: '字号大小',
      pref_font_desc: '整个界面的文字大小',
      pref_small: '小',
      pref_medium: '标准',
      pref_large: '大',
      pref_clock: '时间格式',
      pref_clock_desc: '消息旁边显示时间的样式',
      pref_24h: '24 小时',
      pref_12h: '12 小时',
      pref_assistant: 'Jacky Bot',
      pref_ai_groups: '群里可以叫助手',
      pref_ai_groups_desc: '在群聊里 @Jacky Bot，它会读完上下文再回答',
      pref_ai_groups_always: '始终开启',
      pref_lang: '语言',
      pref_lang_desc: '界面语言',
      pref_about: '关于',
      pref_about_desc: 'VVeChat OS1（Beta）',
      pref_about_credit: '550C 主题移植自 yannicksong0106/dsh-550c-boot（MIT）',
      list_unread: '未读消息',
      list_no_unread: '没有未读消息',
      list_sessions: '会话',
      list_empty: '还没有群聊或好友',
      list_search_ph: '搜索好友 / 群聊 / 用户',
      hint_assistant_call: '点击我 让 Jacky Bot 也一起来聊',
      ai_new_chat: '新对话',
      ai_welcome: '有什么可以帮你？',
      ai_input_ph: '给 Jacky Bot 发消息…（Enter 发送，Shift+Enter 换行）',
      file_too_big: '文件太大（上限 50MB）',
      file_upload_failed: '文件发送失败',
      file_download_failed: '文件下载失败',
      file_name: '文件',
      ai_today: '今天',
      chat_empty_title: '选择一个会话开始聊天',
      chat_empty_desc: '可以从左侧选一个，或点右上角放大镜添加好友/群聊',
      chat_input_ph: '输入消息…（回车发送，Shift+回车换行）',
      send: '发送',
      attach: '图片',
   
      splash_aria: '点击任意处开始使用',
      auth_username_ph: '2-24 位字符',
      auth_password_ph: '至少 4 位',
      auth_password_ph_reg: '至少 8 位',
      my_profile: '我的资料',
      menu: '菜单',
      main_menu: '主菜单',
      lang_switch: '切换语言',
      friend_requests: '好友申请',
      search_add: '搜索 / 添加',
      log_out: '退出登录',
      toggle_theme: '切换主题',
      nav_ai: 'AI',
      nav_settings: '设置',
      new_chat: '新对话',
      session_list: '会话列表',
      back_to_chat: '返回聊天',
      collapse_list: '收起会话列表',
      refresh: '刷新',
      group_settings: '群聊设置',
      wipe_official: '清空官方群',
      remove: '移除',
      emoji: '表情',
      image: '图片',
      file: '文件',
      mention_members: '@ 群成员',
      search_username_ph: '搜索用户名…',
      any_part_ph: '输入任何部分即可',
      no_friend_requests: '暂无好友申请',
      new_message: '新消息',
      popup_hint: '点击打开对话 · 5 秒后自动关闭',
      popup_hint_open: '点空白处关闭 · 可以直接回一句',
      quick_reply_ph: '快速回复…',

      ai_model_title: '选择模型',
      ai_level_title: '思考档位',
      expand_list: '展开会话列表',
      back: '返回',

      admin_word: '管理员',
      jack_admin_title: 'Jack 管理员',
      mentioned_me: '有人@我',
      confirm_action: '确认操作',
      quote: '引用',
      me_tag: '我',
      remove_from_group: '移出群聊',
      confirm_remove_member: '确定把 {0} 从群里移出？',
      remove_verb: '移出',
      removed_member: '已移出 {0}',
      group_name: '群名称',
      mention_pick_hint: '选择要 @ 的群成员',
      mention_preview_text: '这条消息会 @ 他/她',
      mention_members_title: '@ 群成员',
      mention_only_group: '只有群聊才能 @ 人',
      view_profile: '查看资料',
      more_actions: '更多操作',
      send_emoji: '发送 {0}',
      forward_hint: '转发 — 把这条消息发给其他好友或群聊',
      quote_hint: '引用 — 引用这条消息并回复（显示在发送的消息上方）',
      copy: '复制',
      copy_hint: '复制 — 把消息内容复制到剪贴板',
      clear_msg: '清除',
      clear_msg_hint: '清除 — 管理员可永久清除任何消息',
      recall_msg: '撤回',
      recall_msg_hint: '撤回 — 2 分钟内可撤回自己发送的消息',
      cancel_hint: '取消 — 关闭操作栏',
      pick_conversation_first: '请先选择一个会话',
      server_no_message: '服务器没有返回消息',
      send_failed: '发送失败',
      send_failed_reason: '发送失败：{0}',
      add_friend: '加好友',
      remove_friend: '删除好友',
      now_friends: '已成为好友 ✓',
      request_sent_check: '申请已发送 ✓',
      confirm_remove_friend: '确定不再和 {0} 做好友吗？你们的私聊记录也会一并清除。',
      friend_removed: '已删除好友 {0}',
      delete_failed: '删除失败',
      user_not_found: '找不到该用户',
      sending: '发送中…',
      added_name: '已添加 {0}',
      friend_request_sent_to: '好友申请已发送给 {0}',
      add_failed: '添加失败',
      friend_added: '已添加好友',
      rejected: '已拒绝',
      op_failed: '操作失败',
      requested: '已申请',
      friend_req_sent_to: '已向 {0} 发送好友申请',
      cannot_open_chat: '无法打开会话',
      no_user_found: '没有找到用户',
      send_message: '发消息',
      search_failed: '搜索失败：{0}',
      add_member_to: '添加成员到「{0}」',
      no_matching_user: '没有匹配的用户',
      all_users_in_group: '所有用户都已在群里',
      add_member_verb: '添加',
      added_check: '✓ 已添加',
      load_failed: '加载失败',
      join_requests: '入群申请',
      no_requests_yet: '暂时没有申请',
      admin_wiped_group: '群消息已被管理员清除',
      open_group_first: '请先打开一个群聊',
      jack_only: '只有 Jack 可以使用该功能',
      current_group: '当前群聊',
      wipe_group_title: '清空群内所有消息',
      confirm_wipe_group: '确定要删除「{0}」内的全部消息吗？此操作不可恢复。',
      delete_all: '全部删除',
      deleted_messages: '已删除 {0} 条消息',
      conv_load_failed: '会话加载失败',
      conv_load_failed_reason: '加载会话失败：{0}',
      someone: '有人',
      is_typing: '正在输入…',
      thinking_process: '思考过程',
      need_key_suffix: '（暂不可用）',
      ai_yesterday: '昨天',
      ai_this_week: '本周',
      ai_this_month: '本月',
      ai_earlier: '更早',
      ai_no_chats: '还没有对话记录',
      ai_new_chat_title: '新对话',
      ai_delete_chat: '删除对话',
      ai_load_chat_failed: '加载对话失败',
      ai_new_chat_failed: '新建对话失败',
      no_key_suffix: '（暂不可用）',
      models_available: '{0} 个模型可用',
      no_qwen_source: '没有可用的模型源',
      ai_free_ready: '免密钥源可用（走你自己的网络）',
      ai_free_hint: '不用注册、不用花钱 —— 直接发消息，答案走你自己的网络。',
      relay_unavailable: '中转暂不可用',
      save: '保存',
      stop_generating: '停止生成',
      searching_web: '正在联网搜索…',
      thinking_now: '正在思考…',
      switched_suffix: '（已切换）',
      switching_model: '正在换用其他模型…',
      search_on: '已开启联网搜索（由模型自己搜索）',
      search_results: '已联网搜索 · {0} 条来源',
      search_no_results: '联网搜索没有找到结果',
      relay_failed: '中转失败',
      stopped: '已停止',
      request_failed: '请求失败',
      no_reply: '没有收到回复',
      ready: '就绪',
      toast_theme_auto: '跟随系统',
      toast_theme_dark: '已切换到深色',
      toast_theme_light: '已切换到浅色',
      boot550c_on: '已开启 550C 启动动画主题',
      boot550c_off: '已关闭 550C 启动动画主题',
      group_name_required: '给群起个名字',
      group_created: '群建好了',
      no_messages_yet: '还没有消息',
      a_group: '某个群',
      group_word: '群',
      switched_to_en: '已切换到 English',
      switched_to_zh: '已切换到中文',
      contacts: '联系人',
 },
    en: {
      theme_auto: 'System',
      theme_light: 'Light',
      theme_dark: 'Dark',
      ai_checking: 'Checking the relay status…',
      think_low: 'Think · low',
      think_medium: 'Think · medium',
      think_high: 'Think · high',
      plus_title: 'Search / Add',
      plus_add_user: 'Add a person',
      plus_add_user_desc: 'Search by username and send a request',
      their_username: 'Their username',
      requests_title: 'Friend requests',
      members_title: 'Members',
      profile_title: 'Profile',
      confirm_title: 'Confirm',
      reconnecting: 'Reconnecting…',
      cancel: 'Cancel',
      cancel_at: 'Cancel @',
      tag_official: 'Official',
      official_group_name: 'VVeChat Official Group',
      me: 'Me',
      file_assistant_name: 'File Transfer Assistant',
      ok: 'OK',
      send_request: 'Send request',
      auth_username: 'Username',
      auth_password: 'Password',
      auth_err_fill: 'Please fill in username and password',
      auth_loading_login: 'Signing in…',
      auth_loading_register: 'Signing up…',
      auth_ok_login: 'Signed in',
      auth_ok_register: 'Account created, joined official group',
      err_network: 'Cannot reach server',
      err_timeout: 'Server timed out (likely cold start)',
      wakeup_hint: 'Waking the server up — about 30 seconds, please wait…',
      err_username_required: 'Username and password required',
      err_self: 'You cannot add yourself',
      err_already_friend: 'Already friends',
      err_pending: 'Request already sent',
      err_user_not_found: 'User not found',
      err_username_taken: 'Username already taken',
      err_username_len: 'Username must be 2-24 chars',
      err_password_len: 'Password must be at least 4 chars',
      err_account: 'Account not found',
      err_password_wrong: 'Wrong password',
      err_load: 'Failed to load',
      err_send: 'Failed to send',
      err_action: 'Action failed',
      err_group_create_min: 'Select at least 1 friend',
      err_group_create_name: 'Group name is required',
      ok_friend_added: 'Friend added',
      ok_rejected: 'Declined',
      ok_auto_friend: 'They also requested you — auto-friended',
      ok_request_sent: 'Request sent, waiting',
      ok_group_created: 'Group created',
      ok_joined: 'Joined',
      toast_copied: 'Copied',
      toast_img_too_big: 'Image larger than 5MB',
      toast_img_only: 'Images only',
      msg_deleted: 'Message deleted',
      msg_deleted_title: 'Delete this message?',
      empty: 'Empty',
      notice_title: 'Official notice',
      notice_announcement: 'Official notice',
      notice_empty: 'No notices yet',
      notice_new: 'New official notice',
      notice_center: 'Notifications',
      guide_open: 'Help',
      notice_all: 'All',
      notice_friend: 'Friend requests',
      notice_group: 'Join requests',
      notice_none: 'Nothing here yet',
      notice_pick_one: 'Pick a notification to read it',
      notice_joined: 'Let them join the group',
      no_friends_yet: 'No friends yet',
      tap_magnifier_to_search: 'Tap magnifier to search',
      splash_hint: '(Tap anywhere to start)',
      no_groups_yet: 'No groups yet',
      today: 'Today',
      sent: 'Sent',
      read: 'Read',
      img_alt: 'Image',
      type_image: '🖼  Image',
      new_msg: 'New message',
      online: 'Online',
      friend: 'Friend',
      member_sub: 'member',
      group_sub: 'Group',
      official_sub: 'Announcements & new members',
      reply: 'Reply',
      add: 'Join',
      cancel: 'Cancel',
      ok: 'OK',
      avatar_picker_title: 'Choose an avatar',
      nav_moment: 'Moments',
      nav_webhub: 'WebHub',
      webhub_sub: 'Let every interesting idea be seen',
      webhub_add: 'Post',
      webhub_info: 'What is this',
      webhub_publish_title: 'Post to WebHub',
      webhub_url: 'URL',
      webhub_desc: 'A short note',
      webhub_desc_ph: 'What is this site about?',
      webhub_cover: 'Screenshots',
      webhub_pick: 'Pick screenshots (several is fine)',
      webhub_shots_hint: 'Up to 9 — pick one as the cover',
      webhub_set_cover: 'Set as cover',
      webhub_cover_tag: 'Cover',
      webhub_submit: 'Post',
      webhub_published: 'Posted',
      webhub_need_url: 'That URL has to open — write it like https://',
      webhub_need_desc: 'Add a short note',
      webhub_need_cover: 'Pick at least one screenshot',
      webhub_max9: 'Up to 9 screenshots',
      webhub_failed: 'Could not post',
      webhub_empty: 'Nobody has shared a site yet',
      webhub_official: 'VVeChat Official',
      webhub_detail: 'More details',
      webhub_detail_ph: 'This text shows once you open the entry',
      webhub_open_site: 'Open site',
      webhub_made: 'Made',
      webhub_prev: 'Previous',
      webhub_next: 'Next',
      webhub_add_shot: 'Add a picture',
      webhub_del_shot: 'Remove this picture',
      webhub_comments: 'Comments',
      webhub_comment_ph: 'Say something…',
      webhub_comment_send: 'Send',
      webhub_comment_empty: 'No comments yet — say the first one',
      webhub_comment_del: 'Delete this comment',
      webhub_comment_failed: 'Could not post the comment',
      webhub_backup_dl: 'Download local backup',
      webhub_backup_up: 'Restore from a backup file',
      webhub_backup_done: 'Local backup downloaded',
      webhub_backup_restored: 'Local backup restored',
      webhub_backup_bad: 'That backup file cannot be read',
      translate_by_jackybot: 'Translate by JackyBot',
      translate_working: 'JackyBot is translating…',
      translate_failed: 'Translation did not go through, try again later',
      translate_show_en: 'Show the original',
      close: 'Close',
      pref_memory: 'Memory',
      pref_memory_desc: 'Used in this browser',
      pref_memory_clear: 'Clear',
      pref_memory_cleared: 'Local cache cleared',
      pref_cache_chat: 'Local chat cache',
      pref_cache_chat_desc: 'Keeps a copy of recent conversations in this browser for instant opens and offline reads. The server copy is the real one.',
      pref_cache_off: 'Local cache is off',
      pref_cache_on: 'Local cache is on',
      moment_title: 'Moments',
      moment_compose: 'Post a moment…',
      moment_compose_title: 'New moment',
      moment_ph: "What's on your mind…",
      moment_add_img: 'Add photos',
      moment_publish: 'Post',
      moment_write: 'Write something',
      moment_add: 'Add photos',
      moment_side_write: 'Write a Post',
      draft_prefix: '[Draft]',
      friend_tag_label: 'Tag (optional)',
      friend_tag_ph: 'Give this friend a tag, e.g. "colleague"',
      cat_users: 'Users',
      cat_system: 'System',
      tag_pick: 'Tag',
      tag_auto: 'No tag',
      tag_custom_ph: 'Custom tag',
      tag_saved: 'Tag updated',
      pref_version: 'Version',
      loading_retry: 'Loading… (tap to retry)',
      member_unit: 'members',
      moment_like: 'Like',
      moment_comment: 'Comment',
      moment_delete: 'Delete',
      moment_zoom: 'Click to view full size',
      moment_draft_title: 'Deleted posts are saved as drafts',
      moment_draft_sub: 'Next time you open it, it shows up as an edited draft',
      moment_draft_yes: 'Yes',
      moment_draft_no: 'No thanks',
      moment_draft_badge: 'Draft',
      moment_draft_edit: 'Edit',
      moment_publishing: 'Posting',
      moment_publish_done: 'Posted',
      moment_del_title: 'Delete this moment',
      moment_del_msg: "It can't be undone. Delete it?",
      moment_del_ok: 'Delete',
      moment_empty: 'No posts yet',
      moment_has_img: '[Photo]',
      moment_detail_title: 'This moment',
      moment_no_detail: 'Scroll a moment on the right — its likes and comments show up here',
      moment_likes: 'Likes',
      moment_comments: 'Comments',
      moment_no_likes: 'No likes yet',
      moment_comment_sent: 'Comment sent',
      moment_no_comments: 'No comments yet',
      btn_back: 'Back',
      avatar_upload: 'Upload a photo',
      btn_pick_avatar: 'Choose avatar',
      btn_change_avatar: 'Change avatar',
      profile_title: 'My profile',
      profile_username: 'Username',
      profile_bio: 'Bio',
      profile_bio_ph: 'Say something…',
      profile_color: 'Avatar color',
      profile_bio_empty: 'This user is too lazy to write a bio',
      profile_saved: 'Saved',
      bio_sub: 'Friend',
      ai_assistant_role: 'AI Assistant',
      bio_online: 'Online',
      me: 'Me',
      member: 'Member',
      btn_pm: 'Message',
      btn_edit: 'Edit',
      btn_msg: 'Message',
      btn_save: 'Save',
      btn_refresh: 'Refresh',
      btn_back: 'Back',
      btn_logout: 'Log out',
      btn_login: 'Sign in',
      btn_register: 'Sign up',
      btn_logout: 'Log out',
      confirm_logout: 'Log out now?',
      btn_accept: 'Accept',
      btn_reject: 'Decline',
      btn_delete: 'Delete',
      btn_copy: 'Copy',
      btn_reply: 'Reply',
      btn_retry: '↻ Tap to retry',
      toast_friend_req: '{0} wants to be your friend',
      toast_req_accepted: 'They accepted your friend request',
      toast_req_rejected: 'They declined your friend request',
      toast_new_friend: '{0} is now your friend',
      friend_accepted_msg: '{0} accepted your friend request — you can start chatting now',
      friend_accepted_sub: 'New friend',
      cover_pick: 'Change cover',
      cover_pick_title: 'Moments cover',
      cover_official: 'Official colors',
      cover_upload: 'Upload a photo',
      cover_use: 'Use',
      cover_current: 'Current cover',
      cover_remove_photo: 'Back to official colors',
      cover_upload_ph: 'Pick a photo for the cover',
      cover_saved: 'Cover updated',
      cover_uploaded: 'Photo uploaded',
      toast_new_group: 'Added to group: {0}',
      req_want: 'wants to be your friend · ',
      loading: 'Loading',
      group_count: 'Selected',
      group_min_hint: 'at least 1 friend',
      admin_login_title: 'Admin login',
      admin_active: 'Admin active',
      admin_key_placeholder: 'Enter admin key',
      admin_panel: 'Admin panel',
      admin_users: 'Users',
      admin_groups: 'Groups',
      admin_messages: 'Messages',
      admin_official_msgs: 'Official group messages',
      admin_wipe_official: 'Wipe official group',
      admin_wipe_official_hint: 'Delete all messages in the official group (irreversible)',
      admin_wipe_official_btn: 'Wipe official group',
      admin_batch: 'Batch delete',
      admin_batch_hint: 'Filter by group ID / sender / keyword / official only',
      admin_group_id: 'Group ID (optional)',
      admin_sender_id: 'Sender ID (optional)',
      admin_keyword: 'Content contains',
      admin_official_only: 'Official group only',
      admin_preview: 'Preview',
      admin_execute: 'Execute delete',
      admin_logout: 'Logout admin',
      admin_logout_btn: 'Logout',
      admin_need_login: 'Admin login required',
      admin_key_wrong: 'Wrong key',
      admin_logged_out: 'Logged out from admin',
      confirm_wipe_official: 'Wipe all official group messages? This cannot be undone',
      confirm_batch: 'Delete matching messages?',
      matched: 'Matched',
      deleted: 'Deleted',
      wiped: 'Wiped',
      admin_delete: 'Admin delete',
      admin_badge: 'Admin',
      jack_delete: 'Jack delete',
      jack_remove: 'Remove',
      confirm_jack_delete: 'Delete this message?',
      confirm_delete_msg: 'Delete this message?',
      admin_dev: 'Admin / Developer',
      forward: 'Forward',
      forward_to: 'Forward to',
      reply: 'Reply',
      copied: 'Copied',
      copy_failed: 'Copy failed',
      forwarded: 'Forwarded',
      groups: 'Groups',
      confirm_kick: 'Remove {0} from this group?',
      removed: 'Removed',
      rename_group: 'Rename',
      rename_group_prompt: 'New group name',
      rename_ok: 'Renamed',
      members: 'Members',
      only_jack_rename_official: 'Only Jack can rename the official group',
      nav_chats: 'Chats',
      nav_assistant: 'AI',
      nav_discover: 'Discover',
      discover_title: 'Discover',
      discover_sub: 'See what people are talking about',
      discover_empty: 'No groups recommended yet',
      discover_empty_sub: 'You can make one yourself',
      cg_title: 'Create a group',
      cg_name: 'Group name',
      cg_emoji: 'Group avatar',
      cg_emoji_random: '🎲 Shuffle',
      cg_emoji_hint: "Don't pick one — we'll assign a random emoji",
      plus_create_group: 'Create a group',
      plus_create_group_desc: 'Chat together, pick your own group avatar',
      cg_name_ph: 'Give the group a name',
      cg_recommend: 'Recommend it in Discover',
      cg_recommend_note: 'This switch also shows in the group settings',
      cg_create: 'Create',
      pref_discover: 'Discover',
      pref_discover_desc: 'See the groups other people made and apply to join',
      pref_guide: 'Guides',
      pref_guide_title: 'Replay the page guides',
      pref_guide_desc: 'Forget the guides you have seen and show all five again',
      nav_personal: 'Settings',
      pref_look: 'Look & feel',
      pref_550c: '550C boot animation',
      pref_550c_desc: 'Show the 550C boot sequence instead of the welcome screen, in amber terminal colours',
      pref_density: 'Density',
      pref_density_desc: 'How tight the lists and messages sit',
      pref_compact: 'Compact',
      pref_normal: 'Normal',
      pref_roomy: 'Roomy',
      pref_font: 'Text size',
      pref_font_desc: 'The size of the text across the app',
      pref_small: 'Small',
      pref_medium: 'Normal',
      pref_large: 'Large',
      pref_clock: 'Clock',
      pref_clock_desc: 'How the time next to a message is written',
      pref_24h: '24-hour',
      pref_12h: '12-hour',
      pref_assistant: 'Jacky Bot',
      pref_ai_groups: 'Let the assistant join groups',
      pref_ai_groups_desc: '@Jacky Bot in a group reads the conversation, then answers',
      pref_ai_groups_always: 'Always on',
      pref_lang: 'Language',
      pref_lang_desc: 'Interface language',
      pref_about: 'About',
      pref_about_desc: 'VVeChat OS1（Beta）',
      pref_about_credit: 'The 550C theme is ported from yannicksong0106/dsh-550c-boot (MIT)',
      list_unread: 'Unread',
      list_no_unread: 'Nothing unread',
      list_sessions: 'Conversations',
      list_empty: 'No groups or friends yet',
      list_search_ph: 'Search friends / groups / people',
      hint_assistant_call: 'Tap me — let Jacky Bot join the chat',
      ai_new_chat: 'New chat',
      ai_welcome: 'What can I help with?',
      ai_input_ph: 'Message Jacky Bot… (Enter to send, Shift+Enter for a newline)',
      file_too_big: 'File is too large (50MB max)',
      file_upload_failed: 'Could not send the file',
      file_download_failed: 'Could not download the file',
      file_name: 'File',
      ai_today: 'Today',
      chat_empty_title: 'Pick a conversation to start',
      chat_empty_desc: 'Choose one on the left, or use the magnifier to add someone',
      chat_input_ph: 'Type a message… (Enter to send, Shift+Enter for a newline)',
      send: 'Send',
      attach: 'Image',
   
      splash_aria: 'Tap anywhere to start',
      auth_username_ph: '2-24 characters',
      auth_password_ph: 'At least 4 characters',
      auth_password_ph_reg: 'At least 8 characters',
      my_profile: 'My profile',
      menu: 'Menu',
      main_menu: 'Main menu',
      lang_switch: 'Switch language',
      friend_requests: 'Friend requests',
      search_add: 'Search / Add',
      log_out: 'Log out',
      toggle_theme: 'Toggle theme',
      nav_ai: 'AI',
      nav_settings: 'Settings',
      new_chat: 'New chat',
      session_list: 'Conversation list',
      back_to_chat: 'Back to chat',
      collapse_list: 'Collapse conversation list',
      refresh: 'Refresh',
      group_settings: 'Group settings',
      wipe_official: 'Clear official group',
      remove: 'Remove',
      emoji: 'Emoji',
      image: 'Image',
      file: 'File',
      mention_members: '@ group members',
      search_username_ph: 'Search username…',
      any_part_ph: 'Type any part of it',
      no_friend_requests: 'No friend requests',
      new_message: 'New message',
      popup_hint: 'Tap to open · closes in 5s',
      popup_hint_open: 'Tap outside to close · reply right here',
      quick_reply_ph: 'Quick reply…',

      ai_model_title: 'Choose a model',
      ai_level_title: 'Thinking level',
      expand_list: 'Expand conversation list',
      back: 'Back',

      admin_word: 'Admin',
      jack_admin_title: 'Jack · Admin',
      mentioned_me: 'mentioned me',
      confirm_action: 'Confirm action',
      quote: 'Quote',
      me_tag: 'Me',
      remove_from_group: 'Remove from group',
      confirm_remove_member: 'Remove {0} from the group?',
      remove_verb: 'Remove',
      removed_member: 'Removed {0}',
      group_name: 'Group name',
      mention_pick_hint: 'Pick a group member to @',
      mention_preview_text: 'This message will @ him/her',
      mention_members_title: '@ Members',
      mention_only_group: 'You can only @ people in a group chat',
      view_profile: 'View profile',
      more_actions: 'More actions',
      send_emoji: 'Send {0}',
      forward_hint: 'Forward — send this message to a friend or a group',
      quote_hint: 'Quote — reply to this message (shown above your reply)',
      copy: 'Copy',
      copy_hint: 'Copy — copy the message to the clipboard',
      clear_msg: 'Clear',
      clear_msg_hint: 'Clear — an admin can permanently remove any message',
      recall_msg: 'Recall',
      recall_msg_hint: 'Recall — you can recall your own message within 2 minutes',
      cancel_hint: 'Cancel — close the action bar',
      pick_conversation_first: 'Pick a conversation first',
      server_no_message: 'The server did not return a message',
      send_failed: 'Send failed',
      send_failed_reason: 'Send failed: {0}',
      add_friend: 'Add friend',
      remove_friend: 'Remove friend',
      now_friends: 'Now friends ✓',
      request_sent_check: 'Request sent ✓',
      confirm_remove_friend: 'Stop being friends with {0}? Your private chat history will be deleted too.',
      friend_removed: 'Removed friend {0}',
      delete_failed: 'Delete failed',
      user_not_found: 'User not found',
      sending: 'Sending…',
      added_name: 'Added {0}',
      friend_request_sent_to: 'Friend request sent to {0}',
      add_failed: 'Failed to add',
      friend_added: 'Friend added',
      rejected: 'Rejected',
      op_failed: 'Action failed',
      requested: 'Requested',
      friend_req_sent_to: 'Sent a friend request to {0}',
      cannot_open_chat: 'Cannot open the chat',
      no_user_found: 'No users found',
      send_message: 'Message',
      search_failed: 'Search failed: {0}',
      add_member_to: 'Add members to “{0}”',
      no_matching_user: 'No matching users',
      all_users_in_group: 'Everyone is already in the group',
      add_member_verb: 'Add',
      added_check: '✓ Added',
      load_failed: 'Failed to load',
      join_requests: 'Join requests',
      no_requests_yet: 'No requests yet',
      admin_wiped_group: 'The group messages were cleared by the admin',
      open_group_first: 'Open a group chat first',
      jack_only: 'Only Jack can use this',
      current_group: 'This group',
      wipe_group_title: 'Delete every message',
      confirm_wipe_group: 'Delete every message in “{0}”? This cannot be undone.',
      delete_all: 'Delete all',
      deleted_messages: 'Deleted {0} messages',
      conv_load_failed: 'Failed to load conversations',
      conv_load_failed_reason: 'Failed to load conversations: {0}',
      someone: 'Someone',
      is_typing: 'is typing…',
      thinking_process: 'Reasoning',
      need_key_suffix: ' (unavailable)',
      ai_yesterday: 'Yesterday',
      ai_this_week: 'This week',
      ai_this_month: 'This month',
      ai_earlier: 'Earlier',
      ai_no_chats: 'No conversations yet',
      ai_new_chat_title: 'New chat',
      ai_delete_chat: 'Delete chat',
      ai_load_chat_failed: 'Failed to load the chat',
      ai_new_chat_failed: 'Failed to create the chat',
      no_key_suffix: ' (unavailable)',
      models_available: '{0} models available',
      no_qwen_source: 'No model source available',
      ai_free_ready: 'Free source ready (over your own network)',
      ai_free_hint: 'No sign-up, no cost — just type; the answer travels over your own network.',
      relay_unavailable: 'The relay is temporarily unavailable',
      save: 'Save',
      stop_generating: 'Stop generating',
      searching_web: 'Searching the web…',
      thinking_now: 'Thinking…',
      switched_suffix: ' (switched)',
      switching_model: 'Switching to another model…',
      search_on: 'Web search is on (the model searches by itself)',
      search_results: 'Searched the web · {0} sources',
      search_no_results: 'The web search found nothing',
      relay_failed: 'The relay failed',
      stopped: 'Stopped',
      request_failed: 'Request failed',
      no_reply: 'No reply received',
      ready: 'Ready',
      toast_theme_auto: 'Following the system',
      toast_theme_dark: 'Switched to dark',
      toast_theme_light: 'Switched to light',
      boot550c_on: '550C boot theme enabled',
      boot550c_off: '550C boot theme disabled',
      group_name_required: 'Give the group a name',
      group_created: 'Group created',
      no_messages_yet: 'No messages yet',
      a_group: 'A group',
      group_word: 'Group',
      switched_to_en: 'Switched to English',
      switched_to_zh: 'Switched to Chinese',
      contacts: 'Contacts',
 },
  };

  // ---------- state ----------
  // The language is a real, switchable value again: 中文 / English.
  let lang = (() => {
    try { return localStorage.getItem('vve:lang') === 'en' ? 'en' : 'zh'; } catch (_) { return 'zh'; }
  })();
  let authMode = 'login';
  const state = {
    user: null, token: null, socket: null,
    friends: [], groups: [], conversations: [],
    requests: [], unreadRequests: 0,
    announcements: [],        // 全体通报（铃铛里的官方消息）
    groupRequests: [],       // 我能处理的入群申请
    recommended: [],
    currentChat: null, messagesByConv: {},
    online: new Set(),
    typingUsers: new Map(),
    pendingReply: null, pendingImage: null,
    // @ mentions: the member list of every group we have opened, and
    // who the next message is about to call out.
    groupMembers: {}, mentionTarget: null,
  };
  // WebHub 的条目（切语言时要重画，所以状态放在上面，跟其它视图一个层级）
  const WEBHUB = { items: [], detail: null };   // detail = 详情层当前看的那条 + 第几张图

  // ---------- i18n helpers ----------
  function t(key, ...args) {
    const table = STRINGS[lang] || STRINGS.zh;
    const s = table[key] || STRINGS.zh[key] || key;
    if (!args.length) return s;
    return s.replace(/\{(\d+)\}/g, (m, i) => args[Number(i)] ?? m);
  }
  // Walk the markup and swap every translated text node. Elements
  // carry data-i18n="key"; data-i18n-ph fills a placeholder, and
  // data-i18n-title / data-i18n-aria set a tooltip or a label.
  function applyI18n(root) {
    const scope = root || document;
    $$('[data-i18n]', scope).forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      const val = t(key);
      if (val !== key) el.textContent = val;
    });
    $$('[data-i18n-ph]', scope).forEach((el) => {
      const key = el.getAttribute('data-i18n-ph');
      if (key) { const val = t(key); if (val !== key) el.placeholder = val; }
    });
    $$('[data-i18n-title]', scope).forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) { const val = t(key); if (val !== key) el.title = val; }
    });
    $$('[data-i18n-aria]', scope).forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) { const val = t(key); if (val !== key) el.setAttribute('aria-label', val); }
    });
  }
  // Refresh every view after a profile change.
  function setLang(next) {
    if (next) {
      lang = next === 'en' ? 'en' : 'zh';
      try { localStorage.setItem('vve:lang', lang); } catch (_) {}
    }
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    applyI18n();
    // 已经打开的浮层不会自己重画 —— 切语言时手动刷一次，
    // 否则头像选择器、日常引导和动态流会停在旧语言。
    renderApGrid();
    renderGuide();
    renderMoments();
    renderWebHub();
    // 折叠菜单里的标签也是拼出来的 —— 切语言要跟着重贴。
    labelMobileMenuItems($('#mobile-menu-sheet'));
    // 搜索结果里的按钮是 innerHTML 拼的，切语言时重跑一次搜索。
    const pin = $('#plus-search-input');
    if (pin && pin.value.trim() && $('#modal-plus') && !$('#modal-plus').classList.contains('hidden')) {
      renderPlusResults(pin.value.trim());
    }
    const lg = $('#lang-glyph');
    if (lg) lg.textContent = lang === 'en' ? '中' : 'EN';
    if (state.user) {
      renderAll();
      if (state.currentChat) { renderChatHeader(); renderMessages(); }
      renderPrefPanel();
    } else {
      const btn = $('#auth-submit');
      if (btn) btn.textContent = authMode === 'login' ? t('btn_login') : t('btn_register');
    }
    applyAuthPasswordHint();
  }

  // 密码框的提示跟着当前标签页走:注册要 8 位,登录 4 位就够。
  // 换语言之后也要跟着重算 —— applyI18n 会把占位文字刷回默认值。
  function applyAuthPasswordHint() {
    const pw = $('#auth-password');
    if (!pw) return;
    pw.minLength = authMode === 'register' ? 8 : 4;
    pw.placeholder = authMode === 'register' ? t('auth_password_ph_reg') : t('auth_password_ph');
  }

  // ---------- DOM helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  function escapeHtml(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function toast(msg, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), ms);
  }
  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const clock = () => {
      if (prefs.clock24) return d.toTimeString().slice(0, 5);
      let h = d.getHours();
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12; if (h === 0) h = 12;
      return h + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + ampm;
    };
    if (d.toDateString() === now.toDateString()) return clock();
    return `${d.getMonth()+1}/${d.getDate()}`;
  }
  // Group avatar content.
  //   · 官方群  → 🛡️（中英文统一）
  //   · 自建群  → 群里自己的 emoji（服务端建群时随机分配，也可以自己挑）
  //   · 没有 emoji 的老群 → 「群」/ 首字母
  // Returns HTML (the emoji needs the .avatar-emoji wrapper so the font
  // renders it at the right size).
  const OFFICIAL_GROUP_EMOJI = '🛡️';
  function groupAvatarInner(g) {
    const isOfficial = !!(g && g.is_official);
    if (isOfficial) return `<span class="avatar-emoji">${OFFICIAL_GROUP_EMOJI}</span>`;
    const em = g && g.icon_emoji;
    if (em) return `<span class="avatar-emoji">${escapeHtml(em)}</span>`;
    return escapeHtml(groupLetter(g && g.name, false));
  }
  // Plain-text variant (for textContent assignments).
  function groupLetter(name, isOfficial) {
    if (isOfficial) return OFFICIAL_GROUP_EMOJI;
    if (/[\u4e00-\u9fa5]/.test(name || '')) return lang === 'en' ? 'G' : '群';
    return initials(name);
  }

  function initials(name) {
    if (!name) return '?';
    return /[\u4e00-\u9fa5]/.test(name) ? name.slice(-1) : name.slice(0,1).toUpperCase();
  }
  function shade(hex, percent) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return hex;
    let [r, g, b] = [parseInt(m[1],16), parseInt(m[2],16), parseInt(m[3],16)];
    r = Math.max(0, Math.min(255, r + (r * percent / 100)));
    g = Math.max(0, Math.min(255, g + (g * percent / 100)));
    b = Math.max(0, Math.min(255, b + (b * percent / 100)));
    return '#' + [r,g,b].map(x => x.toString(16).padStart(2,'0')).join('');
  }
  function currentPeerId(msg) {
    if (!state.user) return null;
    const m = String(msg.conv_id || '').match(/^u_(\d+)_(\d+)$/);
    if (!m) return null;
    return Number(m[1]) === state.user.id ? Number(m[2]) : Number(m[1]);
  }
  function userInfo(uid, m) {
    if (state.user && state.user.id === uid) return state.user;
    // If we have a message reference, use its sender info directly
    // (avoids stale friend cache showing wrong username like "息")
    if (m && m.sender_id === uid) {
      return {
        id: uid, username: m.sender_username,
        avatar_color: m.sender_avatar_color,
        avatar: m.sender_avatar || null,
        avatar_emoji: m.sender_avatar_emoji || null,
      };
    }
    const f = state.friends.find(f => f.id === uid);
    if (f) return f;
    return { id: uid, username: t('new_msg') };
  }
  // Build an inline style for a user/chat avatar — uses avatar_color gradient.
  function avatarStyle(u) {
    if (!u) return '';
    if (u.avatar_color) return `background:linear-gradient(135deg, ${u.avatar_color}, ${shade(u.avatar_color, -25)});`;
    return '';
  }
  // An emoji avatar wins over the auto-generated initial.
  const EMOJI_AVATARS = [
    '🦊','🐼','🐨','🦁','🐯','🐸','🐵','🐧','🐦','🦉',
    '🐶','🐱','🐭','🐹','🐰','🦄','🐝','🦋','🐢','🐙',
    '🌟','✨','🔥','💎','🎯','🚀','☕️','🍀','🌊','🌙',
    '👑','🧠','👾','🤖','👻','🎨','🎧','📷','🧩','🗝'
  ];

  function emojiOf(c) {
    if (!c) return null;
    if (c.avatar_emoji) return c.avatar_emoji;
    if (state.user && c.id === state.user.id && state.user.avatar_emoji) return state.user.avatar_emoji;
    return null;
  }

  // 助手(Qwen)是个真实账号,但它在群里不是「人」——
  // 不列进成员名册、不计入人数;可它出现的地方(会话列表、聊天气泡、
  // @ 选择器)要用跟侧边栏「助手」按钮一样的发光圆环当头像。
  const ASSISTANT_NAME = 'Jacky Bot';
  // 它一路叫过来:Qwen → Jacky Bot → AI。旧名字都要认,
  // 头像上的发光圆环才不会掉,老消息里的 @Qwen 也还能用。
  const ASSISTANT_ALIASES = ['qwen', 'ai', 'jacky bot'];
  function isAssistant(name) {
    const n = String(name || '').trim().toLowerCase();
    return n === ASSISTANT_NAME.toLowerCase() || ASSISTANT_ALIASES.indexOf(n) >= 0;
  }
  // 头像位上的发光圆环:白晕 + 细白环 + 主色环 + 一张笑脸。
  // 滤镜 #qwenGlow 定义在 index.html 里那一处隐藏的 <svg>,所以随便内联多少次都不会撞 id。
  // 脸盘是空的(不填充)—— 深色模式下环会变成浅色,再填一层实心就是白盘上画白脸,什么都看不见。
  function qwenAvatarRing(size) {
    const s = size || 26;
    return `<svg class="qwen-ring qwen-ring-avatar" viewBox="0 0 32 32" width="${s}" height="${s}" aria-hidden="true">
      <circle class="qwen-halo" cx="16" cy="16" r="11" fill="none" stroke="#fff" stroke-width="5" opacity="0.9" filter="url(#qwenGlow)"/>
      <circle cx="16" cy="16" r="11" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.5"/>
      <circle cx="16" cy="16" r="11" fill="none" stroke="var(--qwen-ring, #0f172a)" stroke-width="3.2"/>
      ${qwenFace(11)}
    </svg>`;
  }
  // 助手的脸:两只长条竖眼 + 一条小弧嘴 —— Grok 头像那味儿,是个笑脸。
  // r = 头像环半径;整张脸往上抬一点,给嘴留出地方。
  // 颜色跟着环走(--qwen-ring):深色模式下环变浅,脸跟着变浅,始终跟背景反着来。
  function qwenFace(r) {
    const w = r * 0.21;            // 竖条粗细 —— 大眼睛
    const h = r * 0.86;            // 竖条高度
    const gap = r * 0.30;          // 两眼间距
    const cy = 16 - r * 0.16;      // 眼睛中心(整体上移)
    const y = cy - h / 2;
    const rx = w / 2;              // 圆角 = 半粗,顶头是胶囊
    const x1 = 16 - gap - w / 2;
    const x2 = 16 + gap - w / 2;
    // 嘴:二次贝塞尔,两端高中间低 = 微笑。只是一道很短的小弧线,别喧宾夺主。
    const mw = r * 0.34, mh = r * 0.17;
    const my = y + h + r * 0.30;
    return `<g class="qwen-eyes">
      <rect x="${x1.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rx.toFixed(2)}" style="fill:var(--qwen-ring, #0f172a)"/>
      <rect x="${x2.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rx.toFixed(2)}" style="fill:var(--qwen-ring, #0f172a)"/>
      <path d="M ${(16 - mw / 2).toFixed(2)} ${my.toFixed(2)} Q 16 ${(my + mh).toFixed(2)} ${(16 + mw / 2).toFixed(2)} ${my.toFixed(2)}" fill="none" stroke-width="${(r * 0.15).toFixed(2)}" stroke-linecap="round" style="stroke:var(--qwen-ring, #0f172a)"/>
    </g>`;
  }
  // 头像里的内容:助手 → 发光圆环;emoji 头像优先;否则首字母
  function avatarContent(username, emoji, size) {
    if (isAssistant(username)) return qwenAvatarRing(size || 26);
    if (emoji) return `<span class="avatar-emoji">${escapeHtml(emoji)}</span>`;
    return escapeHtml(initials(username || '?'));
  }
  // 全站唯一的头像内容来源:上传的图 > 表情 > 助手发光环 > 首字母。
  // 谁新增了一个头像位,都调它 —— 不然就会出现「列表是 📁、弹窗是『手』」。
  function avatarInner(u, size) {
    if (!u) return escapeHtml(initials('?'));
    if (u.avatar) return `<img class="avatar-img" src="${escapeHtml(u.avatar)}" alt="" />`;
    return avatarContent(u.username, emojiOf(u), size || 26);
  }
  // 头像底色:照片/表情 → 柔白;普通用户 → 他自己的色盘。
  function avatarBgOf(u) {
    if (!u) return '';
    if (u.avatar || emojiOf(u)) return 'background:rgba(255,255,255,0.55)';
    return avatarStyle(u);
  }
  function isOnline(uid) { return uid && state.online.has(uid); }

  // ---------- 头像选择器:表情 + 上传照片 ----------
  // 注册和改资料共用一个弹窗,省得两套选择逻辑各走各的。
  let _apState = { emoji: '', img: '' };
  function paintApPreview() {
    const el = $('#ap-preview');
    if (!el) return;
    el.style.background = _apState.img ? 'transparent' : avatarBgOf(state.user);
    el.innerHTML = _apState.img
      ? `<img class="avatar-img" src="${escapeHtml(_apState.img)}" alt=""/>`
      : (_apState.emoji
        ? `<span class="avatar-emoji">${escapeHtml(_apState.emoji)}</span>`
        : escapeHtml(initials(state.user ? state.user.username : '?')));
    $$('#ap-grid .emoji-pick').forEach(b =>
      b.classList.toggle('selected', !_apState.img && b.dataset.emoji === _apState.emoji));
  }
  // 照片先裁成正方形再缩到 256px —— 一张 base64 头像不能背着几 MB。
  function shrinkToAvatar(file, cb, size) {
    if (!file.type.startsWith('image/')) { toast(t('toast_img_only')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const S = size || 256, side = Math.min(img.width, img.height);
        const c = document.createElement('canvas');
        c.width = c.height = S;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
        try { cb(c.toDataURL('image/jpeg', 0.82)); } catch (_) { cb(reader.result); }
      };
      img.onerror = () => cb(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  // 截图：页面长什么样就存什么样 —— 只按最大边缩一缩，不裁成正方形。
  // 缩略图那 56×56 的方块靠 CSS 裁（object-fit: cover）。
  function shrinkShot(file, cb, max) {
    if (!file.type.startsWith('image/')) { toast(t('toast_img_only')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const M = max || 1280;
        const k = Math.min(1, M / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k));
        c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const out = (q) => { try { return c.toDataURL('image/jpeg', q); } catch (_) { return reader.result; } };
        // 太大了就降质量重来 —— 9 张图要一起塞进一次请求（正文上限 5MB）。
        let url = out(0.82);
        if (url.length > 420 * 1024) url = out(0.62);
        cb(url);
      };
      img.onerror = () => cb(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  // 服务端错误文案 → 英文。后端只发中文，英文界面里就会弹中文。
  // 表在 tools/err-en.json，check-i18n-en.js 会盯着它跟后端对齐。
  const SRV_ERR_EN = {
    "请求太频繁，请稍等几秒再试": "Too many requests — try again in a few seconds",
    "登录失败次数过多，请 1 分钟后再试": "Too many failed sign-in attempts — try again in 1 minute",
    "操作过于频繁，请稍后再试": "Too many actions too quickly — try again later",
    "需要 Jack 账号": "Jack account required",
    "需要密码": "Password required",
    "密码错误": "Wrong password",
    "需要二次验证": "Two-step verification required",
    "二次验证已过期,请重新验证": "Two-step verification expired — please verify again",
    "消息正文不再提供（隐私保护）": "Message body is no longer available (privacy protection)",
    "用户不存在": "User does not exist",
    "不能注销管理员 Jack": "The Jack admin account cannot be deleted",
    "不能注销系统账号": "System accounts cannot be deleted",
    "缺少 ip": "Missing IP address",
    "消息不能为空": "Message cannot be empty",
    "网址得能打开（要写成 https:// 开头）": "That URL has to open — write it like https://",
    "网址太长了": "The URL is too long",
    "写一句说明吧": "Add a short note",
    "图片太大（>2MB）": "The image is too large (over 2MB)",
    "图片不存在": "The image does not exist",
    "这条不存在": "That item does not exist",
    "只能删自己发的": "You can only delete your own posts",
    "只能改自己发的": "You can only change your own posts",
    "截图最多 9 张": "Up to 9 screenshots",
    "选一张封面图吧": "Pick a screenshot",
    "只收图片": "Only pictures, please",
    "图片是空的": "That picture is empty",
    "这张图不存在": "That picture does not exist",
    "保存图片失败": "Could not save the picture",
    "通报内容不能为空": "The announcement cannot be empty",
    "通报不超过 1000 字": "The announcement must be 1000 characters or fewer",
    "通报 id 不对": "Invalid announcement id",
    "通报不存在": "The announcement does not exist",
    "没有可用的模型源，稍后再试一次": "No model source available — try again in a bit",
    "内网地址不封禁": "Private/internal addresses cannot be blocked",
    "对话不存在": "Conversation does not exist",
    "标题不能为空": "Title cannot be empty",
    "未知的源": "Unknown source",
    "密钥格式不正确": "Invalid key format",
    "简介不超过 200 字": "Bio must be 200 characters or fewer",
    "颜色格式无效": "Invalid colour format",
    "头像图片格式不支持（仅 PNG/JPG/WebP/GIF）": "Unsupported avatar format (PNG/JPG/WebP/GIF only)",
    "头像图片过大（>2.5MB）": "Avatar image too large (over 2.5MB)",
    "请选择单个 emoji": "Pick a single emoji",
    "用户名长度需 2-24": "Username must be 2–24 characters",
    "该用户名已被使用": "That username is already taken",
    "封面配色图不存在": "That cover preset does not exist",
    "封面图片格式不支持（仅 PNG/JPG/WebP/GIF）": "Unsupported cover format (PNG/JPG/WebP/GIF only)",
    "封面图片过大（>2.5MB）": "Cover image too large (over 2.5MB)",
    "内容不能为空": "Content cannot be empty",
    "动态不存在": "Post does not exist",
    "只能改自己的动态": "You can only edit your own posts",
    "评论不能为空": "Comment cannot be empty",
    "只能删自己的动态": "You can only delete your own posts",
    "群名称不能为空": "Group name cannot be empty",
    "群名称太长了": "Group name is too long",
    "群不存在": "Group does not exist",
    "你不是这个群的成员": "You are not a member of this group",
    "只有群主或管理员可以解散群聊": "Only the group owner or an admin can dissolve the group",
    "官方群不能解散": "Official groups cannot be dissolved",
    "你已经在群里了": "You are already in the group",
    "已发送过申请，等待群主处理": "Request already sent — waiting for the group owner",
    "只有群主或管理员可以查看申请": "Only the group owner or an admin can view requests",
    "只有群主或管理员可以处理申请": "Only the group owner or an admin can handle requests",
    "申请不存在": "Request does not exist",
    "该申请已处理": "That request has already been handled",
    "只有群主或管理员可以添加成员": "Only the group owner or an admin can add members",
    "成员无效": "Invalid member",
    "只有群主或管理员可以移除成员": "Only the group owner or an admin can remove members",
    "只有群主或管理员可以修改群聊": "Only the group owner or an admin can edit the group",
    "群名称不超过 40 字": "Group name must be 40 characters or fewer",
    "只有群主或管理员可以设置公告": "Only the group owner or an admin can set the announcement",
    "公告不超过 500 字": "Announcement must be 500 characters or fewer",
    "该用户不存在": "That user does not exist",
    "不能加自己": "You cannot add yourself",
    "已经是好友了": "You are already friends",
    "已发送过申请，等待对方处理": "Request already sent — waiting for the other person",
    "参数错误": "Invalid parameters",
    "不能对自己操作": "You cannot do that to yourself",
    "对方不是你的好友": "That person is not your friend",
    "系统级账号不能删除": "System accounts cannot be deleted",
    "请输入对方用户名": "Enter the other person's username",
    "无权操作": "You do not have permission",
    "申请已处理": "Request already handled",
    "文件是空的": "The file is empty",
    "文件过大(>50MB)": "File too large (over 50MB)",
    "保存文件失败": "Failed to save the file",
    "文件不存在": "File does not exist",
    "无权下载该文件": "You do not have permission to download that file",
    "文件已丢失": "The file has been lost",
    "图片过大（>5MB）": "Image too large (over 5MB)",
    "内容过长": "Content is too long",
    "内容太长": "Content is too long",
    "回复的消息不存在": "The message being replied to does not exist",
    "消息不存在": "Message does not exist",
    "只能删除自己的消息": "You can only delete your own messages",
    "只能撤回 2 分钟内的消息": "You can only recall messages sent within 2 minutes",
    "内容太大": "Content too large",
    "请求格式不对": "Malformed request",
    "服务器内部错误": "Internal server error",
    "用户名和密码不能为空": "Username and password are required",
    "密码至少 8 位": "Password must be at least 8 characters",
    "注册失败": "Sign-up failed",
    "密码太弱:至少 8 位,别用 123456 / password 这类": "Password too weak — at least 8 characters, and not 123456 / password",
    "用户名和密码都已被注册(请至少修改一项)": "That username + password is already registered — change one of them",
    "用户名或密码错误": "Wrong username or password",
  };
  // 把服务端返回的文案翻成当前界面语言。中文界面原样显示；英文界面查表，
  // 查不到就退成一句通用英文 —— 宁可信息少，也不能让中文漏出去。
  function srvErrText(msg) {
    const text = String(msg || '');
    if (lang !== 'en' || !text) return text;
    if (!/[\u4e00-\u9fa5]/.test(text)) return text;
    return SRV_ERR_EN[text] || 'Request failed — please try again';
  }

  // 服务端的错误码 → 中英文文案。英文界面里不能夹一句中文。
  const AUTH_ERR = {
    empty_credentials: { zh: '用户名和密码不能为空', en: 'Username and password are required' },
    invalid_username: { zh: '用户名长度需 2-24', en: 'Username must be 2–24 characters' },
    short_password: { zh: '密码至少 8 位', en: 'Password must be at least 8 characters' },
    weak_password: { zh: '密码太弱:至少 8 位,别用 123456 / password 这类', en: 'Password too weak — at least 8 characters, and not 123456 / password' },
    username_password_taken: { zh: '用户名和密码都已被注册(请至少修改一项)', en: 'That username + password is already registered — change one of them' },
    bad_credentials: { zh: '用户名或密码错误', en: 'Wrong username or password' },
    honeypot: { zh: '注册失败', en: 'Sign-up failed' },
  };
  function authErrorText(err) {
    const m = err && err.code && AUTH_ERR[err.code];
    if (m) return m[lang === 'en' ? 'en' : 'zh'];
    const text = (err && err.message) || '登录失败';
    // 服务端没给码却给了中文 —— 英文界面里别直接显示中文。
    if (lang === 'en' && /[\u4e00-\u9fa5]/.test(text)) return 'Request failed — please try again';
    return text;
  }

  // 头像格子的文案跟着界面语言走 —— 切语言时重画一遍就行。
  function renderApGrid() {
    const grid = $('#ap-grid');
    if (!grid) return;
    grid.innerHTML = EMOJI_AVATARS.map(em =>
      `<button type="button" class="emoji-pick ${em === _apState.emoji && !_apState.img ? 'selected' : ''}" data-emoji="${em}" title="${em}">${em}</button>`
    ).join('') + `<button type="button" class="emoji-pick-clear" id="ap-clear">${lang === 'en' ? 'Default (first letter)' : '恢复默认（首字母）'}</button>`;
  }
  function openAvatarPicker(cur, onPick) {
    _apState = { emoji: (cur && cur.emoji) || '', img: (cur && cur.img) || '' };
    const grid = $('#ap-grid');
    renderApGrid();
    grid.onclick = (e) => {
      const pick = e.target.closest('.emoji-pick');
      if (pick) { _apState = { emoji: pick.dataset.emoji, img: '' }; paintApPreview(); return; }
      if (e.target.closest('#ap-clear')) { _apState = { emoji: '', img: '' }; paintApPreview(); }
    };
    const file = $('#ap-file');
    file.value = '';
    file.onchange = () => {
      const f = file.files && file.files[0];
      if (f) shrinkToAvatar(f, (url) => { _apState = { emoji: '', img: url }; paintApPreview(); });
    };
    $('#ap-ok').onclick = () => { closeModal('modal-avatar-picker'); onPick(_apState); };
    paintApPreview();
    openModal('modal-avatar-picker');
  }
  function showOffline() { $('#offline-banner')?.classList.remove('hidden'); }
  function hideOffline() { $('#offline-banner')?.classList.add('hidden'); }

  // ---------- API client (with timeout + retry) ----------
  const API_TIMEOUT = 65000;
  async function apiRaw(path, opts = {}) {
    if (IS_MOCK) {
      const method = (opts.method || 'GET').toUpperCase();
      const qs = {};
      if (method === 'GET' && path.includes('?')) {
        const [p, q] = path.split('?');
        path = p;
        for (const part of q.split('&')) {
          const [k, v] = part.split('=');
          qs[decodeURIComponent(k)] = decodeURIComponent(v || '');
        }
      }
      const r = window.__mockBackend.handle(method, path, qs, opts.body || null, state.token);
      if (r.status >= 400) throw new Error((r.body && r.body.error) || `HTTP ${r.status}`);
      return r.body;
    }
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    const url = `${API_BASE}/api${path}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT);
    // 免费层是「按需唤醒」的:容器睡着时第一个请求要等 30–60 秒才有人应。
    // 不给提示的话,用户只看到一个不动的转圈,以为坏了。
    const wakeTimer = setTimeout(() => toast(t('wakeup_hint'), 8000), 5000);
    let resp;
    try {
      resp = await fetch(url, { ...opts, headers, body: opts.body ? JSON.stringify(opts.body) : undefined, signal: ctrl.signal });
    } catch (e) {
      clearTimeout(timer);
      clearTimeout(wakeTimer);
      throw new Error(e.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK');
    }
    clearTimeout(timer);
    clearTimeout(wakeTimer);
    let data = null;
    try { data = await resp.json(); } catch {}
    if (!resp.ok) {
      const err = new Error(srvErrText((data && data.error) || `HTTP ${resp.status}`));
      err.code = data && data.code;      // 前端按界面语言翻译用
      // 401 = 这个 token 已经不能用了（会话世代对不上 = 数据库重建过，
      // 旧 uid 可能已经属于别人）。继续拿着它请求就是把别人的数据当自己的，
      // 所以当场清掉身份回登录页。
      if (resp.status === 401 && path !== '/login' && path !== '/register') {
        handleUnauthorized();
      }
      throw err;
    }
    return data;
  }
  // 带上传进度的请求:朋友圈发图是 base64 大 POST,fetch 不给进度事件,只能用 XHR。
  function apiWithProgress(path, opts, onProgress) {
    if (IS_MOCK) return api(path, opts);
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(opts.method || 'GET', `${API_BASE}/api${path}`, true);
      xhr.timeout = API_TIMEOUT;
      Object.keys(headers).forEach(k => xhr.setRequestHeader(k, headers[k]));
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) onProgress(Math.min(99, Math.round(e.loaded / e.total * 100)));
      };
      xhr.onload = () => {
        let data = null;
        try { data = JSON.parse(xhr.responseText); } catch {}
        if (xhr.status >= 200 && xhr.status < 300) { if (onProgress) onProgress(100); resolve(data); }
        else {
          const err = new Error(srvErrText((data && data.error) || `HTTP ${xhr.status}`));
          err.code = data && data.code;
          reject(err);
        }
      };
      xhr.onerror = () => reject(new Error(t('err_network')));
      xhr.ontimeout = () => reject(new Error(t('err_timeout')));
      xhr.send(opts.body ? JSON.stringify(opts.body) : null);
    });
  }
  async function api(path, opts = {}) {
    try { return await apiRaw(path, opts); }
    catch (e) {
      const retryable = (opts.retryable ?? true);
      if (retryable && (e.message === 'TIMEOUT' || e.message === 'NETWORK')) {
        await new Promise(r => setTimeout(r, 800));
        try { return await apiRaw(path, opts); }
        catch (e2) {
          if (e2.message === 'TIMEOUT') throw new Error(t('err_timeout'));
          if (e2.message === 'NETWORK') throw new Error(t('err_network'));
          throw e2;
        }
      }
      throw e;
    }
  }

  // ---------- admin (Jack-only, automatic via state.user.is_admin) ----------
  // Jack detection must not depend on state.user.is_admin — a user object
  // restored from localStorage can be missing that field. The username is
  // authoritative because the backend treats it as the built-in admin.
  function isJack() {
    if (!state.user) return false;
    return state.user.username === 'Jack' || state.user.is_admin === true;
  }
  async function jackWipeGroup(groupId) {
    return api(`/admin/messages/wipe-group/${groupId}`, { method: 'POST' });
  }
  async function jackBatchDelete(body) {
    return api('/admin/messages/batch', { method: 'POST', body });
  }
  async function jackWipeAll() {
    return api('/admin/wipe', { method: 'POST' });
  }
  async function jackRemoveMember(groupId, userId) {
    return api(`/admin/groups/${groupId}/members/${userId}`, { method: 'DELETE' });
  }
  async function jackDeleteMessage(id) {
    return api(`/messages/${id}`, { method: 'DELETE' });
  }

  // ---------- view switching ----------
  function showAuth() { $('#auth-view').classList.remove('hidden'); $('#app-view').classList.add('hidden'); document.body.classList.remove('app-active'); }
  // token 失效：身份、缓存全清，回登录页。
  function handleUnauthorized() {
    _sessionGen++;
    clearStoredSession();
    state.user = null; state.token = null;
    try { if (state.socket) { state.socket.close(); state.socket = null; } } catch (_) {}
    showAuth();
  }
  function showApp()  { $('#auth-view').classList.add('hidden');  $('#app-view').classList.remove('hidden'); document.body.classList.add('app-active'); }

  // ----- Theme: auto / light / dark (driven by prefers-color-scheme + manual override) -----
  function currentThemeMode() {
    try { return localStorage.getItem('vve:theme') || 'auto'; } catch (_) { return 'auto'; }
  }
  // The 550C flag lives in localStorage, so it can be read BEFORE the
  // theme script has finished loading.  Deciding on window.Boot550C
  // alone was the bug: the theme lands ~300ms after app.js, so
  // initSplash() always saw "no theme" and the boot animation never
  // played — even with the switch turned on.
  function boot550cFlag() {
    try { return localStorage.getItem('vve:boot550c') === '1'; } catch (_) { return false; }
  }
  function boot550cOn() {
    if (window.Boot550C) { try { return !!window.Boot550C.enabled(); } catch (_) {} }
    return boot550cFlag();
  }

  // The 550C theme is ~60 KB and only fetched when it is actually used.
  // This loads it on demand and resolves once it is ready.
  var _boot550cLoading = null;
  function ensureBoot550cLoaded() {
    if (window.Boot550C) return Promise.resolve();
    if (_boot550cLoading) return _boot550cLoading;
    // The inline loader in index.html may already be fetching the theme —
    // share that promise instead of starting a second download.
    if (window.__VV_BOOT_READY) {
      _boot550cLoading = window.__VV_BOOT_READY.then(function () { return null; });
      return _boot550cLoading;
    }
    _boot550cLoading = new Promise((resolve) => {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'boot550c.css?v=' + (window.__VV_ASSET_V || '');
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = 'boot550c.js?v=' + (window.__VV_ASSET_V || '');
      js.async = true;
      js.onload = () => resolve();
      js.onerror = () => resolve();   // a missing theme must not break the app
      document.head.appendChild(js);
    });
    return _boot550cLoading;
  }
  function applyTheme(mode) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const systemDark = mql.matches;
    // The 550C theme is a dark terminal look — it always wins over the
    // light/dark picker.
    const c550 = boot550cOn();
    const wantDark = c550 || mode === 'dark' || (mode === 'auto' && systemDark);
    document.body.classList.toggle('dark', wantDark);
    document.body.classList.remove('theme-light', 'theme-dark', 'theme-auto');
    document.body.classList.add('theme-' + mode);
    document.body.classList.toggle('theme-550c', c550);
    // 液态玻璃：终端主题(550C)是硬边风格，跟液态玻璃是两种语言，
    // 深色主题下也收敛一点，别把整页都糊成毛玻璃。
    try {
      // 折射引擎已移除：550C 主题的玻璃处理交给 glass.css 的 CSS 规则。
    } catch (_) {}
    // Update checkmarks in the menu
    $$('.theme-menu-item').forEach(b => b.classList.toggle('active', b.dataset.theme === mode));

  }
  // ----- 550C boot theme: local (instant) + server (per-account) -----
  // The switch is stored in localStorage so the boot animation can be
  // decided before we know who is signed in, and mirrored to the
  // account so it follows the user to other devices.
  async function saveBoot550cToServer(on) {
    if (!state.token) return;
    try {
      const r = await api('/me', { method: 'PUT', body: { boot_550c: on ? 1 : 0 } });
      if (r && r.user) {
        state.user = r.user;
        try { localStorage.setItem('vve:user', JSON.stringify(state.user)); } catch (_) {}
      }
    } catch (e) { console.warn('[VVeChat] boot_550c save failed:', e); }
  }
  async function applyBoot550cFromUser(user) {
    if (!user || user.boot_550c === undefined || user.boot_550c === null) return false;
    // Once the user has made the choice on this device, the local
    // value wins — the server copy is a backup for other devices, not
    // an override that could yank the switch back mid-session.
    let touched = false;
    try { touched = localStorage.getItem('vve:boot550c') !== null; } catch (_) {}
    const wantOn = touched ? boot550cOn() : !!user.boot_550c;
    if (wantOn === boot550cOn()) return false;
    // The theme files may not be on this device yet — the account has
    // it on but this browser never downloaded it. Fetch them first.
    if (wantOn) await ensureBoot550cLoaded();
    if (!window.Boot550C) return false;
    window.Boot550C.setEnabled(wantOn);
    applyTheme(currentThemeMode());
    const t = $('#toggle-boot-550c');
    if (t) t.checked = wantOn;
    return true;
  }
  function initTheme() {
    let saved = 'auto';
    try { saved = localStorage.getItem('vve:theme') || 'auto'; } catch (_) {}
    applyTheme(saved);
    // Wire up the theme menu
    const wrap = $('#theme-menu-wrap');
    const toggle = $('#btn-theme-toggle');
    const menu = $('#theme-menu');
    if (toggle && menu && wrap) {
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !menu.classList.contains('hidden');
        menu.classList.toggle('hidden', isOpen);
        toggle.setAttribute('aria-expanded', String(!isOpen));
      });
      $$('.theme-menu-item').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = b.dataset.theme;
        try { localStorage.setItem('vve:theme', mode); } catch (_) {}
        applyTheme(mode);
        menu.classList.add('hidden');
        toggle.setAttribute('aria-expanded', 'false');
      }));
      // Close when clicking outside
      document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target)) {
          menu.classList.add('hidden');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    // React to system theme change only when in 'auto' mode
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => { if ((localStorage.getItem('vve:theme') || 'auto') === 'auto') applyTheme('auto'); };
    if (mql.addEventListener) mql.addEventListener('change', handler);
    else if (mql.addListener) mql.addListener(handler);
  }
  initTheme();
  function openModal(id) {
    const el = $('#'+id); if (!el) return;
    el.classList.remove('hidden');
    el.style.display = '';   // clear any inline display:none from previous close
  }
  function closeModal(id) {
    // 没发出去的日常:关掉之前问一句「要不要存草稿」。
    if (id === 'modal-moment' && !MOMENT.skipDraftAsk && momentDirty()) {
      askMomentDraft().then(async (v) => {
        if (v === 'yes') await saveMomentDraft();
        MOMENT.skipDraftAsk = true;
        closeModal('modal-moment');
        MOMENT.skipDraftAsk = false;
      });
      return;
    }
    const el = $('#'+id); if (!el) return;
    el.classList.add('hidden');
    el.style.display = 'none';   // belt + suspenders — make sure it actually hides
    hideSuggestions();
  }
  function switchAuthTab(mode) {
    authMode = mode;
    $$('.auth-card .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === mode));
    $('#auth-submit').textContent = mode === 'login' ? t('btn_login') : t('btn_register');
    $('#auth-msg').textContent = '';
    const row = $('#auth-avatar-row');
    if (row) row.classList.toggle('hidden', mode !== 'register');
    if (mode === 'register') paintRegPreview();
    applyAuthPasswordHint();
  }
  // 注册时选的头像:先放在内存里,注册成功才随请求带上去。
  let _regAvatar = { emoji: '', img: '' };
  function paintRegPreview() {
    const el = $('#auth-avatar-preview');
    if (!el) return;
    el.innerHTML = _regAvatar.img
      ? `<img class="avatar-img" src="${escapeHtml(_regAvatar.img)}" alt=""/>`
      : (_regAvatar.emoji ? `<span class="avatar-emoji">${escapeHtml(_regAvatar.emoji)}</span>` : '🙂');
    el.style.background = _regAvatar.img ? 'transparent' : 'rgba(255,255,255,0.55)';
  }

  // ---------- avatar rendering ----------
  // ---------- rendering ----------
  function renderAll() { renderChats(); renderBell(); renderTopbarAvatar(); renderSideMe(); setListMode('chats'); }

  // ============================================================
  // 液态玻璃
  // ------------------------------------------------------------
  // 把界面里的玻璃面板和可点元素登记给引擎：面板之间会互相照亮，
  // 按钮按下去会有果冻形变 + 体积光。
  // 折射（SVG 位移贴图）只给少数小卡片用 —— 逐像素算一次的成本不低，
  // 铺满整个界面会拖垮手机。
  // ============================================================

  // The identity card at the top of the sidebar.
  function renderSideMe() {
    const av = $('#side-avatar');
    const nm = $('#side-name');
    const sb = $('#side-sub');
    if (!av || !state.user) return;
    av.innerHTML = avatarInner(state.user);
    av.style.background = avatarBgOf(state.user);
    av.classList.toggle('avatar-jack-glow', state.user.username === 'Jack');
    if (nm) nm.textContent = state.user.username;
    if (sb) sb.textContent = state.user.username === 'Jack' ? t('admin_word') : 'VVeChat';
    // The same face, at the top of the list column.
    const la = $('#list-avatar');
    if (la) {
      la.innerHTML = avatarInner(state.user);
      la.style.background = avatarBgOf(state.user);
      la.classList.toggle('avatar-jack-glow', state.user.username === 'Jack');
    }
    const lnm = $('#list-me-name');
    if (lnm) lnm.textContent = state.user.username;
    const lsb = $('#list-me-sub');
    if (lsb) lsb.textContent = state.user.username === 'Jack' ? t('admin_word') : 'VVeChat';
  }

  function renderTopbarAvatar() {
    const el = $('#topbar-avatar');
    if (!el || !state.user) return;
    // Jack ALWAYS gets the signature gold — don't trust stale localStorage.
    const isJack = state.user.username === 'Jack' || !!state.user.is_admin;
    const color = isJack ? '#fbbf24' : (state.user.avatar_color || '#5eead4');
    // 照片 / 表情 / 首字母 —— 跟其它地方同一个 helper。
    el.innerHTML = avatarInner(state.user);
    el.style.backgroundImage = '';
    el.style.background = state.user.avatar
      ? 'transparent'
      : (isJack ? `linear-gradient(135deg, ${color}, ${shade(color, -25)})` : avatarBgOf(state.user));
    // Force white text + sizing inline so no CSS rule can hide the letter
    el.style.color = '#ffffff';
    el.style.fontSize = '13px';
    el.style.fontWeight = '700';
    el.style.lineHeight = '1';
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    // Jack gets signature gold glow on topbar avatar
    el.classList.toggle('avatar-jack-glow', isJack);
    // show Jack pill if this user is Jack (use isJack, not is_admin —
    // is_admin can be missing from a stale localStorage user object)
    const existing = $('#topbar-jack-pill');
    if (existing) existing.remove();
    if (isJack) {
      const pill = document.createElement('span');
      pill.id = 'topbar-jack-pill';
      pill.className = 'admin-pill';
      pill.title = t('jack_admin_title');
      pill.textContent = '';  // ::before adds the shield, no text needed
      // insert before the profile button so layout flows: Jack | avatar | bell | plus | logout
      const profile = $('#btn-profile');
      if (profile && profile.parentElement) {
        profile.parentElement.insertBefore(pill, profile);
      } else {
        el.parentElement?.appendChild(pill);
      }
      // On mobile the sheet owns the topbar buttons — the pill must follow
      // them there instead of staying behind in the collapsed bar.
      syncMobileMenuLayout();
    }
  }

  // Build one sidebar row for a conversation.
  function buildConvRow(c, opts) {
    opts = opts || {};
    const li = document.createElement('li');
    li.className = 'list-item';
    if (state.currentChat && state.currentChat.type===c.type && String(state.currentChat.id)===String(c.id)) li.classList.add('active');
    const isGroup = c.type==='group';
    const isOfficial = !!c.is_official;
    const online = c.type==='user' && isOnline(c.id);
    const ac = isGroup ? `avatar group ${isOfficial?'official':''}` : 'avatar';
    const preview = c.last_message
      ? c.last_message
      : (isGroup
          ? (isOfficial ? t('official_sub') : t('group_sub'))
          : (c.is_new_friend ? (t('friend')) : t('new_msg')));
    const officialTag = isOfficial ? `<span class="tag-official">${escapeHtml(t('tag_official'))}</span>` : '';
    const catTag = convTag(c) ? `<span class="tag-cat">${escapeHtml(tagLabel(convTag(c)))}</span>` : '';
    // avatarStyle() returns a bare CSS declaration list, so it has to be
    // wrapped in style="..." — dropping that produced broken markup like
    // <div class="avatar" background:linear-gradient(...)> and the
    // conversation avatars lost their colour.
    // 表情头像(📁)用柔白底,别再叠色盘;助手走发光圆环。
    const avatarBg = isGroup ? '' : (() => {
      const st = avatarBgOf(c); return st ? ` style="${st}"` : '';
    })();
    const dot = (isGroup || isOfficial) ? '' : `<span class="online-dot"></span>`;
    const avatarCls = [ac, online?'online':''].filter(Boolean).join(' ');
    const senderPrefix = c.last_sender_id && c.last_sender_id !== state.user.id && isGroup
      ? `<span style="color:var(--accent);font-weight:600;">${escapeHtml(userInfo(c.last_sender_id).username)}:</span> ` : '';
    // A group message that calls the user out gets a loud prefix, so it
    // is visible even in the one-line preview.
    const atMePrefix = isGroup && mentionsMe(c.last_message)
      ? `<span style="color:var(--accent);font-weight:700;">[${t('mentioned_me')}] </span>` : '';
    const unreadHtml = c.unread > 0 ? `<span class="unread">${c.unread>99?'99+':c.unread}</span>` : '';
    // 群主还没处理的入群申请 —— 直接标在会话这一行上，
    // 不用先点进群资料才发现。
    const pendingHtml = (isGroup && c.pending_count > 0)
      ? `<span class="unread pending-join" title="${escapeHtml(t('join_requests'))}">${c.pending_count>99?'99+':c.pending_count}</span>` : '';
    const inner = isGroup
      ? groupAvatarInner({ name: c.username, is_official: isOfficial, icon_emoji: c.icon_emoji })
      // 「我」这一条:名字在英文界面显示 Me,但头像是我本人的。
      : (c.special === 'self' ? avatarInner(state.user) : avatarInner(c));
    li.innerHTML = `<div class="${avatarCls}"${avatarBg} data-user-avatar="${isGroup ? '' : c.id}">${inner}${dot}</div>
      <div class="meta"><div class="name">${escapeHtml(c.type === 'user' ? displayName(c.username, c.special) : groupDisplayName(c.username, isOfficial))} ${officialTag}${catTag}</div>
      <div class="preview">${atMePrefix}${senderPrefix}${escapeHtml(preview)}</div></div>
      <div class="time">${fmtTime(c.last_at)}</div>${unreadHtml}${pendingHtml}`;
    li.addEventListener('click', () => {
      openChat(c.type, c.id, c.username, isOfficial);
      // Opening the conversation IS the read receipt — the row must drop out
      // of the 未读消息 block immediately, not on the next refresh.
      if (c.unread > 0) {
        c.unread = 0;
        renderUnread();
      }
    });
    return li;
  }

  // The 未读消息 block: only conversations with unread messages. When the
  // user opens one, the server records the read receipt and the row
  // disappears from here.
  function renderUnread() {
    const list = $('#unread-list');
    const empty = $('#unread-empty');
    const badge = $('#unread-count');
    if (!list) return;
    list.innerHTML = '';
    const unread = state.conversations.filter(c => (c.unread || 0) > 0)
      .sort((a,b) => (b.unread||0)-(a.unread||0) || (b.last_at||0)-(a.last_at||0));
    const total = unread.reduce((n,c) => n + (c.unread||0), 0);
    if (badge) {
      badge.textContent = total > 99 ? '99+' : String(total);
      badge.classList.toggle('hidden', total === 0);
    }
    if (empty) empty.classList.toggle('hidden', unread.length > 0);
    for (const c of unread) list.appendChild(buildConvRow(c, { unread: true }));
  }

  // The 会话 block: one list holding BOTH the group chats and the
  // private chats with friends. The separate 通讯录 pane is gone — this
  // is now the only place to reach your people.
  // 好友归类：系统给的（Jack 的「用户」/共处的群）和用户自己写的标签。
  function convTag(c) {
    if (!c) return '';
    // 群聊（新建的和 VVeChat 官方群）统一归到「会话」—— 不再拆成
    // 「系统」「用户」两组，好友自己的标签分组不受影响。
    if (c.type === 'group') return '';
    if (c.special) return '';
    const f = (state.friends || []).find(x => String(x.id) === String(c.id));
    return (f && f.tag) ? String(f.tag) : '';
  }
  function tagLabel(tag) {
    if (tag === '用户') return t('cat_users');
    if (tag === '系统') return t('cat_system');
    if (tag === 'VVeChat 官方群') return t('official_group_name');
    return tag;
  }
  function renderChats() {
    const list = $('#chats-list'); const empty = $('#chats-empty');
    if (!list) return;
    list.innerHTML = '';
    const groups = state.conversations.filter(c => c.type === 'group');
    const privates = state.conversations.filter(c => c.type === 'user');
    // Friends you have never talked to still belong in the list —
    // otherwise removing the contacts pane would make them unreachable.
    const seen = new Set(privates.map(c => String(c.id)));
    const fresh = state.friends
      .filter(f => !seen.has(String(f.id)))
      .map(f => Object.assign({ type: 'user', unread: 0, last_at: 0, last_message: '', is_new_friend: true }, f));
    // 同组的人要挨在一起 —— 排序乱了，列表里会出现「系统 / 用户 / 系统」三段标题。
    const groupOrder = (c) => {
      if (c.type === 'group') return -1;  // 群聊排在最前，紧跟在「会话」标题下面
      if (c.special) return 1;            // 「我」跟着会话走，不另开一组
      const tag = convTag(c);
      return tag === '系统' ? 0 : tag ? 1 : 2;
    };
    const all = [...groups, ...privates, ...fresh]
      .sort((a, b) => groupOrder(a) - groupOrder(b)
        || convTag(a).localeCompare(convTag(b))
        || (b.is_official || 0) - (a.is_official || 0)
        || (b.last_at || 0) - (a.last_at || 0));
    if (empty) empty.classList.toggle('hidden', all.length > 0);
    let lastTag = null;
    for (const c of all) {
      const tag = convTag(c);
      if (tag) {
        if (tag !== lastTag) {
          const h = document.createElement('li');
          h.className = 'list-section';
          h.textContent = tagLabel(tag);
          list.appendChild(h);
        }
        lastTag = tag;
      }
      // 没归类的（群、系统账号）不重置 lastTag —— 否则同一个人会被拆成两个「用户」段。
      list.appendChild(buildConvRow(c));
    }
    renderUnread();
  }

  // ============================================================
  // 通知中心 —— 铃铛点开的整页，三层：分类 / 列表 / 详情
  // 三种通知：官方通报、好友申请、入群申请。
  // ============================================================
  const NOTICE_KINDS = ['all', 'announcement', 'friend', 'group'];
  let _noticeKind = 'all';
  let _noticeSel = null;      // 选中的那条（kind + id）

  // 把三种通知摊成同一种条目，列表和详情都按它画。
  // 通报正文：界面是英文就用英文版，没有英文版就回退到中文。
  function announcementText(a) {
    if (!a) return '';
    if (lang === 'en' && a.body_en) return String(a.body_en);
    return String(a.body || '');
  }

  function noticeItems(kind) {
    const out = [];
    if (kind === 'all' || kind === 'announcement') {
      for (const a of state.announcements) {
        // 标题用正文首行（像邮件的标题行），「官方通报」退成小字。
        const first = announcementText(a).split('\n').find(x => x.trim()) || '';
        out.push({
          key: 'a' + a.id, kind: 'announcement', id: a.id, unread: !a.is_read,
          title: first,
          sub: t('notice_title'),
          time: a.created_at, raw: a,
        });
      }
    }
    if (kind === 'all' || kind === 'friend') {
      for (const r of state.requests.filter(x => x.status === 'pending')) {
        out.push({
          key: 'f' + r.id, kind: 'friend', id: r.id, unread: true,
          title: r.from_username,
          sub: t('req_want'),
          time: r.created_at, raw: r,
        });
      }
    }
    if (kind === 'all' || kind === 'group') {
      for (const r of (state.groupRequests || [])) {
        out.push({
          key: 'g' + r.id, kind: 'group', id: r.id, unread: true,
          title: r.username,
          sub: (lang === 'en' ? 'wants to join ' : '申请加入「') + r.group_name + (lang === 'en' ? '' : '」'),
          time: r.created_at, raw: r,
        });
      }
    }
    return out.sort((a, b) => (b.time || 0) - (a.time || 0));
  }

  function renderNoticeBadge() {
    const badge = $('#bell-badge');
    if (!badge) return;
    const n = noticeItems('all').filter(x => x.unread).length;
    if (n) { badge.classList.remove('hidden'); badge.textContent = n > 99 ? '99+' : n; }
    else badge.classList.add('hidden');
  }

  function renderNoticeCenter() {
    renderNoticeBadge();
    const view = $('#notice-view');
    if (!view || view.classList.contains('hidden')) return;
    // 分类上的计数
    const counts = {
      all: noticeItems('all').filter(x => x.unread).length,
      announcement: state.announcements.filter(a => !a.is_read).length,
      friend: state.requests.filter(r => r.status === 'pending').length,
      group: (state.groupRequests || []).length,
    };
    for (const k of NOTICE_KINDS) {
      const el = $('#notice-count-' + k);
      if (!el) continue;
      if (counts[k]) { el.textContent = counts[k] > 99 ? '99+' : counts[k]; el.classList.add('on'); }
      else { el.textContent = ''; el.classList.remove('on'); }
    }
    $$('#notice-rail .notice-rail-item').forEach(b => b.classList.toggle('active', b.dataset.kind === _noticeKind));
    const titleEl = $('#notice-list-title');
    if (titleEl) titleEl.textContent = t('notice_' + _noticeKind);

    // 中间这一列
    const box = $('#notice-list-items');
    if (!box) return;
    const items = noticeItems(_noticeKind);
    box.innerHTML = '';
    if (!items.length) {
      box.innerHTML = '<div class="empty-hint small"><p>' + escapeHtml(t('notice_none')) + '</p></div>';
      renderNoticeDetail();
      return;
    }
    for (const it of items) {
      // 用 div + role=button（跟代码库里其它可点列表行一致），
      // button 里塞 div 是不合法的 phrasing content。
      const div = document.createElement('div');
      div.className = 'notice-item' + (_noticeSel && _noticeSel.key === it.key ? ' active' : '');
      div.setAttribute('role', 'button');
      div.setAttribute('tabindex', '0');
      div.innerHTML = noticeIconHtml(it) +
        '<div class="notice-item-main">' +
          '<div class="notice-item-name">' + (it.unread ? '<span class="dot"></span>' : '') + '<span class="nm">' + escapeHtml(it.title) + '</span></div>' +
          '<div class="notice-item-sub">' + escapeHtml(it.sub) + '</div>' +
          '<div class="notice-item-time">' + fmtTime(it.time) + '</div>' +
        '</div>';
      const pick = () => {
        _noticeSel = it;
        $('#notice-view')?.classList.add('detail-open');
        renderNoticeCenter();
        renderNoticeDetail();
      };
      div.addEventListener('click', pick);
      div.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      });
      box.appendChild(div);
    }
  }

  // 通报没有真人头像 —— 用喇叭图标占位，不然会渲染成一个 "?"。
  function noticeIconHtml(it) {
    if (it.kind === 'announcement') {
      return '<div class="avatar sm" style="background:var(--accent-soft);color:var(--accent)">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v3a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9.5a4 4 0 0 1 0 5"/></svg></div>';
    }
    const who = noticeUser(it);
    return '<div class="avatar sm" style="' + avatarBgOf(who) + '" data-user-avatar="' + who.id + '">' + avatarInner(who) + '</div>';
  }

  function noticeUser(it) {
    const r = it.raw || {};
    if (it.kind === 'friend') {
      return { id: r.from_id, username: r.from_username, avatar: r.from_avatar,
               avatar_emoji: r.from_avatar_emoji, avatar_color: r.from_avatar_color };
    }
    return { id: r.user_id, username: r.username, avatar: r.avatar,
             avatar_emoji: r.avatar_emoji, avatar_color: r.avatar_color };
  }

  function renderNoticeDetail() {
    const box = $('#notice-detail');
    if (!box) return;
    const it = _noticeSel && noticeItems(_noticeKind).find(x => x.key === _noticeSel.key);
    if (!it) {
      box.innerHTML = '<div class="notice-detail-empty"><div>' + escapeHtml(t('notice_pick_one')) + '</div></div>';
      return;
    }
    const who = noticeUser(it);
    // 手机上列表被收起来了，详情里自带一个返回键（桌面端 CSS 藏掉）。
    const back = '<button class="icon-btn icon-btn-sm notice-detail-back" type="button" data-act="back" title="' + t('btn_back') + '" aria-label="' + t('btn_back') + '">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg></button>';
    const head = '<div class="notice-detail-title">' + noticeIconHtml(it) +
      '<span>' + escapeHtml(it.kind === 'announcement' ? t('notice_title') : it.title) + '</span></div>' +
      '<div class="notice-detail-time">' + fmtTime(it.time) + '</div>';
    if (it.kind === 'announcement') {
      box.innerHTML = back + '<div class="notice-detail-scroll">' + head +
        '<div class="notice-detail-body">' + escapeHtml(announcementText(it.raw)) + '</div></div>';
      // 通报的服务端英文版没翻出来时，给一条 JackyBot 翻译条兜底。
      const ab = box.querySelector('.notice-detail-body');
      if (ab) attachTranslateBar(ab, announcementText(it.raw));
      return;
    }
    const line = it.kind === 'friend'
      ? t('req_want')
      : (lang === 'en' ? 'wants to join ' : '申请加入「') + escapeHtml(it.raw.group_name || '') + (lang === 'en' ? '' : '」');
    const msg = it.raw.message ? '<div class="notice-detail-body" style="margin-top:12px">' + escapeHtml(it.raw.message) + '</div>' : '';
    box.innerHTML = back + '<div class="notice-detail-scroll">' + head +
      '<div class="notice-detail-body">' + escapeHtml(line) + '</div>' + msg + '</div>' +
      '<div class="notice-detail-actions">' +
        '<button class="btn btn-danger" data-act="reject" data-kind="' + it.kind + '" data-id="' + it.id + '" data-gid="' + (it.raw.group_id || '') + '">' + t('btn_reject') + '</button>' +
        '<button class="btn btn-ok" data-act="accept" data-kind="' + it.kind + '" data-id="' + it.id + '" data-gid="' + (it.raw.group_id || '') + '">' + t('btn_accept') + '</button>' +
      '</div>';
  }

  // 旧的铃铛弹窗没了，但渲染入口还在 —— 统一走通知中心。
  function renderBell() { renderNoticeCenter(); renderNoticeDetail(); }

  // ---------- chat ----------
  async function refreshRecommended() {
    try {
      const r = await api('/groups/recommended');
      state.recommended = r.groups || [];
      renderRecommended();
    } catch (e) { console.error('refreshRecommended', e); }
  }
  function renderRecommended() {
    const list = $('#discover-list');
    if (!list) return;
    list.innerHTML = '';
    if (!state.recommended.length) {
      $('#discover-empty')?.classList.remove('hidden');
      return;
    }
    $('#discover-empty')?.classList.add('hidden');
    for (const g of state.recommended) {
      const card = document.createElement('div');
      card.className = 'discover-card';
      const color = g.icon_color || '#8b5cf6';
      const bg = `background:linear-gradient(135deg, ${color}, ${shade(color, -25)});`;
      const owner = g.owner_name ? (lang === 'en' ? 'by ' + g.owner_name : g.owner_name + ' 建的') : '';
      card.innerHTML = `<div class="avatar" style="${bg}">${groupAvatarInner({ name: g.name, is_official: g.is_official, icon_emoji: g.icon_emoji })}</div>
        <div class="discover-card-main">
          <div class="discover-card-name">${escapeHtml(g.name)}</div>
          <div class="discover-card-meta">${escapeHtml(owner)} · ${memberCountLabel(g.member_count || 0)}</div>
        </div>
        <button class="discover-join${g.requested ? ' pending' : ''}" data-gid="${g.id}">${
          g.requested ? (lang === 'en' ? 'Applied' : '已申请') : (lang === 'en' ? 'Apply' : '申请加入')
        }</button>`;
      const btn = card.querySelector('.discover-join');
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (g.requested) { toast(lang === 'en' ? 'Waiting for the owner' : '已申请，等待群主处理'); return; }
        try {
          await api(`/groups/${g.id}/join`, { method: 'POST', body: {} });
          toast(lang === 'en' ? 'Request sent' : '已发送申请，等群主同意');
          refreshRecommended();
        } catch (e) { toast(e.message); }
      });
      list.appendChild(card);
    }
  }
  // ---- In-app confirm dialog ----
  // Native confirm() is unreliable inside a PWA / standalone Safari view, so
  // every destructive action goes through this instead.
  function askConfirm(opts) {
    return new Promise((resolve) => {
      const mask = document.createElement('div');
      // NOTE: deliberately NOT .modal / .modal-mask — the global modal-close
      // delegate listens for those in the capture phase and would tear this
      // dialog down before the buttons ever get a click.
      mask.className = 'ask-confirm';
      mask.innerHTML = `
        <div class="ask-confirm-mask"></div>
        <div class="modal-card ask-confirm-card">
          <div class="modal-head"><h3>${escapeHtml(opts.title || t('confirm_action'))}</h3></div>
          <div class="modal-body" style="font-size:14px;line-height:1.6;color:var(--ink-2);">
            ${escapeHtml(opts.message || '')}
          </div>
          <div class="modal-actions" style="display:flex;gap:10px;padding:0 20px 20px">
            <button class="btn btn-ghost" data-x="0" style="flex:1">${escapeHtml(opts.cancelText || t('cancel'))}</button>
            <button class="btn ${opts.danger === false ? 'btn-primary' : 'btn-danger'}" data-x="1" style="flex:1">${escapeHtml(opts.okText || t('ok'))}</button>
          </div>
        </div>`;
      document.body.appendChild(mask);
      let closed = false;
      const onKey = (e) => {
        if (e.key === 'Escape') done(false);
      };
      const done = (v) => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey);
        mask.remove();
        resolve(v);
      };
      mask.addEventListener('click', (e) => {
        const b = e.target.closest('[data-x]');
        if (b) { e.stopPropagation(); return done(b.dataset.x === '1'); }
        if (e.target.classList.contains('ask-confirm-mask')) done(false);
      });
      // Escape also cancels.
      document.addEventListener('keydown', onKey);
    });
  }

  async function openGroupInfoModal() {
    const gid = state.currentChat.id;
    const g = state.groups.find(g => g.id === gid) || {};
    const isOfficial = !!g.is_official;
    const isOwner = g.owner_id === state.user.id;
    const isAdmin = isJack();
    const canManage = isOwner || isAdmin;

    // Build iOS-Settings style rows
    const wrap = $('#group-info-list');
    wrap.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'group-info-head';
    const gBg = g.icon_color ? `background:linear-gradient(135deg, ${g.icon_color || '#8b5cf6'}, ${shade(g.icon_color || '#8b5cf6', -25)});` : '';
    head.innerHTML = `<div class="gi-avatar" style="${gBg}">${groupAvatarInner({ name: g.name, is_official: isOfficial, icon_emoji: g.icon_emoji })}</div>
      <div class="gi-name" id="gi-name">${escapeHtml(groupDisplayName(g.name, isOfficial) || '—')}</div>
      <div class="gi-meta">${memberCountLabel(g.member_count || 0)}</div>`;
    wrap.appendChild(head);

    // Editable name row (群主 / 管理员)
    if (canManage) {
      const renameRow = document.createElement('div');
      renameRow.className = 'settings-row';
      renameRow.innerHTML = `<span class="settings-label">${lang==='zh'?'群名称':'Group name'}</span>
        <span class="settings-value" id="gi-rename-value">${escapeHtml(groupDisplayName(g.name, isOfficial) || '—')}</span>
        <span class="settings-chevron">›</span>`;
      renameRow.addEventListener('click', () => doRenameGroup(g, renameRow));
      wrap.appendChild(renameRow);
    }

    // Pin toggle
    const pinRow = document.createElement('div');
    pinRow.className = 'settings-row';
    const pin = !!g.pinned;
    pinRow.innerHTML = `<span class="settings-label">${lang==='zh'?'置顶聊天':'Pin to top'}</span>
      <label class="settings-switch"><input type="checkbox" id="gi-pin" ${pin?'checked':''}><span></span></label>`;
    wrap.appendChild(pinRow);

    // Group announcement
    const annRow = document.createElement('div');
    annRow.className = 'settings-row';
    annRow.innerHTML = `<span class="settings-label">${lang==='zh'?'群公告':'Group notice'}</span>
      <span class="settings-value" id="gi-ann-value">${escapeHtml(g.announcement || (lang==='zh'?'未设置':'Not set'))}</span>
      <span class="settings-chevron">›</span>`;
    if (canManage) annRow.addEventListener('click', () => doEditAnnouncement(gid, annRow));
    wrap.appendChild(annRow);

    // Set notice link row
    if (canManage) {
      const setAnnRow = document.createElement('div');
      setAnnRow.className = 'settings-row';
      setAnnRow.innerHTML = `<span class="settings-label" style="color:#3b82f6;">${lang==='zh'?'设置公告':'Set notice'}</span>
        <span class="settings-chevron" style="color:#3b82f6;">›</span>`;
      setAnnRow.addEventListener('click', () => doEditAnnouncement(gid, annRow));
      wrap.appendChild(setAnnRow);
    }

    // Recommend group toggle (群主可开启)
    if (canManage) {
      const recRow = document.createElement('div');
      recRow.className = 'settings-row';
      recRow.innerHTML = `<span class="settings-label">${lang==='zh'?'推荐群聊':'Recommend group'}</span>
        <span class="settings-value" style="font-size:12px;color:var(--muted);">${lang==='zh'?'开启后出现在"推荐"列表':'Show in Discover'}</span>
        <label class="settings-switch"><input type="checkbox" id="gi-recommend" ${g.recommended?'checked':''}><span></span></label>`;
      wrap.appendChild(recRow);
    }

    // Add-member row — group owner / Jack only
    if (canManage) {
      const addRow = document.createElement('div');
      addRow.className = 'settings-row';
      addRow.id = 'gi-add-member';
      addRow.innerHTML = `<div class="avatar sm" style="background:linear-gradient(135deg,#34d399,#10b981);color:#fff;">+</div>
        <div class="settings-label" style="color:#10b981;font-weight:600;">${lang==='zh'?'添加成员':'Add member'}</div>
        <div class="settings-trailing"><span class="settings-chevron">›</span></div>`;
      addRow.addEventListener('click', () => openAddMemberModal(g));
      wrap.appendChild(addRow);

      // Pending join requests — the owner approves them here.
      const reqRow = document.createElement('div');
      reqRow.className = 'settings-row';
      reqRow.id = 'gi-join-requests';
      const pendingCount = Number(g.pending_count || 0) || (state.pendingGroupRequests || {})[gid] || 0;
      reqRow.innerHTML = `<div class="avatar sm" style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff;">?</div>
        <div class="settings-label" style="color:#f59e0b;font-weight:600;">${lang==='zh'?'入群申请':'Join requests'}</div>
        <div class="settings-trailing">${pendingCount
          ? `<span class="badge" style="background:#f59e0b;color:#fff;">${pendingCount}</span>`
          : `<span class="settings-chevron">›</span>`}</div>`;
      reqRow.addEventListener('click', () => openGroupRequestsModal(g));
      wrap.appendChild(reqRow);
    }

    // Members section header
    const mTitle = document.createElement('div');
    mTitle.className = 'section-title';
    // 人数先按 group 对象里的值垫着,成员列表拉回来之后会按实际名册改写。
    // (之前用的是登录时缓存的 member_count,和列表对不上,会出现「16 人」但只有 2 行)
    mTitle.textContent = lang==='zh'?'群成员（' + (g.member_count||0) + '）':`Members (${g.member_count||0})`;
    wrap.appendChild(mTitle);

    // Members container
    const memberWrap = document.createElement('div');
    memberWrap.className = 'settings-group';
    memberWrap.id = 'group-info-members';
    wrap.appendChild(memberWrap);
    try {
      const r = await api(`/groups/${gid}/members`);
      memberWrap.innerHTML = '';
      // 助手不算群成员 —— 名册里不列它,人数也不含它。
      const roster = (r.members || []).filter(m => !m.is_assistant && !isAssistant(m.username));
      // 标题和头部的人数都按这份名册实时算,保证「写着几个就是几个」。
      mTitle.textContent = lang==='zh'?'群成员（' + roster.length + '）':`Members (${roster.length})`;
      g.member_count = roster.length;
      const giMeta = wrap.querySelector('.gi-meta');
      if (giMeta) giMeta.textContent = memberCountLabel(roster.length);
      for (const m of roster) {
        const row = document.createElement('div'); row.className = 'settings-row';
        const role = m.is_admin ? (lang==='zh'?'群主':'Owner') : (m.role === 1 ? (lang==='zh'?'群管':'Admin') : '');
        const right = [];
        if (m.id === state.user.id) right.push(`<span class="settings-value" style="font-size:12px;color:var(--muted);">${lang==='zh'?'我':'Me'}</span>`);
        if (role) right.push(`<span class="settings-value" style="font-size:12px;color:${m.is_admin?'#34d399':'#3b82f6'};">${role}</span>`);
        // action buttons for owner/admin managing others
        if (canManage && m.id !== state.user.id) {
          right.push(`<span class="settings-action danger" data-act="kick" data-uid="${m.id}">${lang==='zh'?'移除':'Remove'}</span>`);
        }
        row.innerHTML = `<div class="avatar sm" style="${avatarBgOf(m)}" data-user-avatar="${m.id}">${avatarInner(m)}</div>
          <div class="settings-label">${escapeHtml(m.username)}${m.is_admin?` <span class="admin-pill admin-pill-xs"></span>`:''}</div>
          <div class="settings-trailing">${right.join('')}</div>`;
        const kick = row.querySelector('[data-act="kick"]');
        if (kick) kick.addEventListener('click', async (e) => {
          e.stopPropagation();
          const ok = await askConfirm({
            title: t('remove_from_group'),
            message: t('confirm_remove_member', m.username),
            okText: t('remove_verb'),
          });
          if (!ok) return;
          try {
            await api(`/groups/${gid}/members/${m.id}`, { method: 'DELETE' });
            row.remove();
            toast(t('removed_member', m.username));
            refreshGroups();
          } catch (e) { toast(e.message); }
        });
        memberWrap.appendChild(row);
      }
      // "Show more" link
      const more = document.createElement('div');
      more.className = 'settings-row settings-row-link';
      more.innerHTML = `<span class="settings-label" style="color:#3b82f6;">${lang==='zh'?'显示更多成员':'Show more members'}</span>`;
      more.addEventListener('click', () => toast(lang==='zh'?'已显示全部成员':'All members shown'));
      memberWrap.appendChild(more);
    } catch (e) { memberWrap.innerHTML = `<div class="empty-hint"><p>${escapeHtml(e.message)}</p></div>`; }

    // Bottom: dissolve / leave
    const bottom = document.createElement('div');
    bottom.className = 'group-info-bottom';
    if (isAdmin) {
      const dissolve = document.createElement('button');
      dissolve.className = 'settings-danger-btn';
      dissolve.textContent = lang==='zh'?'解散群聊':'Disband group';
      dissolve.addEventListener('click', () => doDisband(gid));
      bottom.appendChild(dissolve);
    }
    const leave = document.createElement('button');
    leave.className = 'settings-leave-btn';
    leave.textContent = lang==='zh'?'退出群聊':'Leave group';
    leave.addEventListener('click', () => doLeaveGroup(gid));
    bottom.appendChild(leave);
    wrap.appendChild(bottom);

    // Wire up pin + recommend
    pinRow.querySelector('#gi-pin')?.addEventListener('change', async (e) => {
      try {
        await api(`/groups/${gid}`, { method: 'PUT', body: { pinned: e.target.checked } });
        g.pinned = e.target.checked;
        toast(lang==='zh'?(e.target.checked?'已置顶':'已取消置顶'):(e.target.checked?'Pinned':'Unpinned'));
      } catch (e) { toast(e.message); e.target.checked = !e.target.checked; }
    });
    if (canManage) {
      wrap.querySelector('#gi-recommend')?.addEventListener('change', async (e) => {
        try {
          await api(`/groups/${gid}`, { method: 'PUT', body: { recommended: e.target.checked } });
          g.recommended = e.target.checked;
          toast(lang==='zh'?(e.target.checked?'已开启推荐':'已关闭推荐'):(e.target.checked?'Recommended':'Not recommended'));
        } catch (e) { toast(e.message); e.target.checked = !e.target.checked; }
      });
    }

    openModal('modal-group-info');
  }

  async function doRenameGroup(g, row) {
    const newName = prompt(lang==='zh'?'新的群名称':'New group name', g.name || '');
    if (!newName || !newName.trim() || newName.trim() === g.name) return;
    try {
      await api(`/groups/${g.id}`, { method: 'PUT', body: { name: newName.trim() } });
      g.name = newName.trim();
      $('#gi-name').textContent = groupDisplayName(g.name, !!g.is_official);
      row.querySelector('#gi-rename-value').textContent = g.name;
      renderChatHeader(); refreshGroups();
      toast(lang==='zh'?'已修改':'Saved');
    } catch (e) { toast(e.message); }
  }
  async function doEditAnnouncement(gid, row) {
    const cur = row.querySelector('#gi-ann-value')?.textContent || '';
    const v = prompt(lang==='zh'?'设置群公告':'Set group notice', cur === '未设置' ? '' : cur);
    if (v === null) return;
    try {
      await api(`/groups/${gid}`, { method: 'PUT', body: { announcement: v.slice(0, 200) } });
      row.querySelector('#gi-ann-value').textContent = v || (lang==='zh'?'未设置':'Not set');
      toast(lang==='zh'?'已设置':'Saved');
    } catch (e) { toast(e.message); }
  }
  // 群没了之后，本地把这个会话从各处清掉
  function dropGroupLocally(gid) {
    const key = convKey('group', gid);
    delete state.messagesByConv[key];
    state.conversations = (state.conversations || []).filter(c => !(c.type === 'group' && Number(c.id) === Number(gid)));
    state.groups = (state.groups || []).filter(g => Number(g.id) !== Number(gid));
    if (state.currentChat && state.currentChat.type === 'group' && Number(state.currentChat.id) === Number(gid)) {
      state.currentChat = null;
      const cw = $('#chat-window'); const ce = $('#chat-empty');
      if (cw) cw.classList.add('hidden');
      if (ce) ce.classList.remove('hidden');
    }
    renderChats(); renderUnread();
  }

  async function doDisband(gid) {
    // 原生 confirm() 在 PWA / 独立窗口里经常不弹，用项目自己的确认框
    const ok = await askConfirm({
      title: lang === 'zh' ? '解散群聊' : 'Disband group',
      message: lang === 'zh'
        ? '确定解散这个群聊？群里的消息会一起清掉，此操作不可撤销。'
        : 'Disband this group? All messages will be removed. This cannot be undone.',
      okText: lang === 'zh' ? '解散' : 'Disband',
    });
    if (!ok) return;
    try {
      const r = await api(`/groups/${gid}/disband`, { method: 'POST' });
      closeModal('modal-group-info');
      dropGroupLocally(gid);
      refreshGroups(); refreshConversations();
      toast(lang === 'zh' ? '已解散' : 'Disbanded');
    } catch (e) { toast(e.message); }
  }
  async function doLeaveGroup(gid) {
    const ok = await askConfirm({
      title: lang === 'zh' ? '退出群聊' : 'Leave group',
      message: lang === 'zh' ? '确定退出这个群聊？' : 'Leave this group?',
      okText: lang === 'zh' ? '退出' : 'Leave',
    });
    if (!ok) return;
    try {
      await api(`/groups/${gid}/leave`, { method: 'POST' });
      closeModal('modal-group-info');
      dropGroupLocally(gid);
      refreshGroups(); refreshConversations();
      toast(lang === 'zh' ? '已退出' : 'Left');
    } catch (e) { toast(e.message); }
  }

  function setReplyTo(msg) {
    if (!msg) return;
    state.pendingReply = { id: msg.id, sender_username: msg.sender_username, content: msg.content, type: msg.type };
    $('#reply-preview-name').textContent = `${t('quote')} ${msg.sender_username}`;
    $('#reply-preview-text').textContent = msg.type === 'image' ? (t('type_image')) : (msg.content || '').slice(0, 80);
    $('#reply-preview').classList.remove('hidden');
    $('#chat-input')?.focus();
  }
  async function openChat(type, id, title, isOfficial) {
    // 离开上一个会话 —— 先把它没写完的话存成草稿。
    saveCurrentDraft();
    // 「日常」浮层和聊天区都占右栏 —— 开着日常点会话会把两层叠在一起。
    closeMoments();
    state.currentChat = {type, id, title, isOfficial};
    state.typingUsers.clear();
    renderTyping();
    state.pendingReply = null; state.pendingImage = null;
    clearMentionTarget();
    hideMentionMenu();
    updateMentionButton();
    // On a phone the list is a drawer over the content — picking a
    // conversation must close it again.
    $('.app-body')?.classList.remove('list-open');
    $('#chat-empty').classList.add('hidden');
    $('#chat-window').classList.remove('hidden');
    $('#reply-preview').classList.add('hidden');
    $('#img-preview').classList.add('hidden');
    renderChatHeader();
    // The @ picker needs the member list — fetch it in the background
    // so the chat itself opens instantly.
    if (type === 'group') loadGroupMembers(id).then(() => { if (state.currentChat && state.currentChat.id === id) renderMessages(); });
    if (window.innerWidth <= 820) {
      $('.app-body')?.classList.add('chat-open');
      $('#chat-back')?.classList.add('mobile-show');
      $('.right-pane')?.classList.add('mobile-show');
    }
    applyDraftToInput();
    await loadMessages();
    renderMessages(); scrollBottom();
    const {type:t, id:i} = state.currentChat;
    const arr = state.messagesByConv[convKey(t,i)] || [];
    if (arr.length) sendReadReceipt(arr[arr.length-1]);
    refreshConversations();
  }
  function convKey(type, id) { return `${type}:${id}`; }

  // 官方群的名字存在库里是中文 —— 英文模式下要显示英文。
  // 只翻译「默认名」;Jack 改过名字就照原样显示。
  function groupDisplayName(name, isOfficial) {
    if (isOfficial && name === 'VVeChat 官方群') return t('official_group_name');
    return name;
  }
  // 系统账号:Jacky Bot / 文件传输助手。
  // 名字在英文界面要有对应说法(否则英文界面里夹着中文名),
  // 简介也不该顶掉「好友」那一行。
  function isSystemAccount(name) {
    const n = String(name || '').trim().toLowerCase();
    return n === 'jacky bot' || n === 'qwen' || n === '文件传输助手';
  }
  function displayName(name, special) {
    if (special === 'self') return t('me');
    if (name === '文件传输助手') return t('file_assistant_name');
    return name;
  }

  function renderChatHeader() {
    if (!state.currentChat) return;
    const { type, id, title, isOfficial } = state.currentChat;
    const titleEl = $('#chat-title');
    const curConv = state.conversations.find(c => c.type === type && String(c.id) === String(id));
    const dispTitle = type === 'user'
      ? displayName(title, curConv && curConv.special)
      : groupDisplayName(title, isOfficial);
    // Official group: shield sits between the brand and the group type,
    // e.g. "VVeChat 🛡 官方群", rendered as a small inline badge.
    if (isOfficial) {
      const m = /^(.*?)(官方群|群|Official Group)$/.exec(dispTitle);
      const head = m ? m[1].trim() : dispTitle;
      const tail = m ? m[2] : '';
      titleEl.innerHTML = tail
        ? `${escapeHtml(head)}<span class="title-shield">🛡</span>${escapeHtml(tail)}`
        : escapeHtml(dispTitle);
    } else {
      titleEl.textContent = dispTitle;
    }
    titleEl.dataset.tOrig = title;
    titleEl.dataset.tState = 'zh';
    const sub = $('#chat-sub'); const avatar = $('#chat-avatar');
    if (type === 'user') {
      // 好友表和会话列表任一有数据就行 —— 头部头像要和列表里的长得一样。
      const f = state.friends.find(x => String(x.id) === String(id)) ||
                state.conversations.find(c => c.type === 'user' && String(c.id) === String(id));
      // 「我」这条会话的 username 是「我」两个字 —— 用它渲染头像会得到一个「我」字，
      // 和列表里的本人头像对不上。这里换成真正的本人。
      const who = (curConv && curConv.special === 'self') ? state.user : f;
      const online = isOnline(id);
      const bio = f && !isSystemAccount(f.username) ? f.bio : '';
      // 助手不是「好友」—— 它是 AI 助手。写错了会让人以为能加它为好友。
      const role = (who && isAssistant(who.username)) ? t('ai_assistant_role') : t('friend');
      sub.innerHTML = online ? `<span style="color:var(--online);">● ${t('online')}</span>` : escapeHtml(bio || role);
      const bg = avatarBgOf(who);
      avatar.style.cssText = `cursor:pointer;${bg}`;
      avatar.className = `avatar sm ${online?'online':''}`;
      avatar.style.display = 'flex';
      // 助手用发光圆环、文件传输助手用 📁、照片直接铺满 —— 跟列表一模一样。
      avatar.innerHTML = avatarInner(who);
      // The header avatar opens the same action menu as every other
      // avatar in the app (查看资料 / 添加好友 / 发消息).
      avatar.setAttribute('data-user-avatar', String(id));
      avatar.onclick = null;
    } else {
      sub.textContent = '';   // no subtitle — the group name is enough
      avatar.className = 'avatar sm group';
      // Set only the properties we need — assigning cssText would wipe the
      // class-driven width/height/font-size, which is what blew the single
      // character up into a giant emoji.
      const curGroup = state.groups.find(g => Number(g.id) === Number(id));
      const gEmoji = (curGroup && curGroup.icon_emoji) || (state.currentChat && state.currentChat.icon_emoji) || '';
      avatar.style.background = isOfficial
        ? 'linear-gradient(135deg, #fde68a, #fb923c)'
        : (gEmoji ? 'rgba(255,255,255,0.42)' : '');
      avatar.style.display = 'flex';
      avatar.innerHTML = groupAvatarInner({ name: title, is_official: isOfficial, icon_emoji: gEmoji });
      avatar.removeAttribute('data-user-avatar');
      avatar.onclick = null;
    }
    // No admin badge in the chat header — the shield under the group name
    // was visual noise. (The topbar pill and the in-message badge stay.)
    // Jack can wipe any group's messages — show button when Jack and in a group
    const wipeBtn = $('#chat-admin-wipe');
    if (wipeBtn) {
      if (isJack() && type === 'group') wipeBtn.classList.remove('hidden');
      else wipeBtn.classList.add('hidden');
    }
  }

  // ============================================================
  // 本地聊天缓存（服务器为主，浏览器为辅）
  // ------------------------------------------------------------
  // 服务器上的那份永远是准的。本地只留「最近打开过的会话」、
  // 每个会话最后 50 条 —— 用途只有两个：秒开、断网时还能看。
  // ============================================================
  const CACHE_KEY = 'vve:chat-cache';
  const CACHE_MAX_CONVS = 20;
  const CACHE_MAX_MSGS = 50;

  function cacheOn() {
    try { return localStorage.getItem('vve:cache-chat') !== '0'; } catch (_) { return true; }
  }
  function cacheRead() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function cacheWrite(obj) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch (_) {}
  }
  function cachePut(key, msgs) {
    if (!cacheOn() || !key) return;
    const all = cacheRead();
    all[key] = { ts: Date.now(), msgs: (msgs || []).slice(-CACHE_MAX_MSGS) };
    const keys = Object.keys(all).sort((a, b) => (all[b].ts || 0) - (all[a].ts || 0));
    for (const k of keys.slice(CACHE_MAX_CONVS)) delete all[k];
    cacheWrite(all);
  }
  function cacheGet(key) {
    try { const c = cacheRead()[key]; return (c && c.msgs) || null; } catch (_) { return null; }
  }

  // 本地占用盘点 —— 给设置页的「内存管理」看。
  // 偏好（语言、主题）和登录 token 不能删；聊天缓存和草稿是可以
  // 随时清掉的冗余。
  function localFootprint() {
    const rows = [];
    let total = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k.indexOf('vve:') !== 0) continue;
        const v = localStorage.getItem(k) || '';
        const bytes = (k.length + v.length) * 2;   // UTF-16，粗算
        total += bytes;
        rows.push({ key: k, bytes: bytes, clearable: k === CACHE_KEY || /draft/i.test(k) });
      }
    } catch (_) {}
    rows.sort((a, b) => b.bytes - a.bytes);
    return { rows: rows, total: total };
  }
  function clearLocalJunk() {
    let freed = 0;
    for (const r of localFootprint().rows) {
      if (!r.clearable) continue;
      try { localStorage.removeItem(r.key); freed += r.bytes; } catch (_) {}
    }
    return freed;
  }
  function fmtBytes(n) {
    if (!n) return '0 KB';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }
  function paintMemoryPanel() {
    const el = $('#pref-memory-usage');
    if (!el) return;
    const fp = localFootprint();
    const cache = fp.rows.find(r => r.key === CACHE_KEY);
    const cb = cache ? cache.bytes : 0;
    el.textContent = fmtBytes(fp.total) + '（聊天缓存 ' + fmtBytes(cb) + '，其它 ' + fmtBytes(fp.total - cb) + '）';
  }

  async function loadMessages() {
    const {type,id} = state.currentChat;
    const key = convKey(type, id);
    const wrap = $('#chat-messages');
    const existing = state.messagesByConv[key] || [];
    const showHint = (html) => { if (wrap) wrap.innerHTML = html; };
    if (existing.length === 0) showHint(`<div class="msg-system" style="opacity:0.7;">${t('loading')}…</div>`);
    // 8 秒还没回来就换成一个能点的重试 —— 别让人对着「加载中」一直等。
    const slow = setTimeout(() => {
      if (!state.currentChat || convKey(state.currentChat.type, state.currentChat.id) !== key) return;
      if ((state.messagesByConv[key] || []).length) return;
      showHint(`<div class="msg-system" style="cursor:pointer;" id="retry-load">${escapeHtml(t('loading_retry'))}</div>`);
      $('#retry-load')?.addEventListener('click', () => loadMessages());
    }, 8000);
    try {
      const data = await api(`/messages?conv_type=${type}&conv_id=${id}&limit=100`);
      clearTimeout(slow);
      const fresh = data.messages || [];
      const maxFreshId = fresh.reduce((m, x) => Math.max(m, x.id || 0), 0);
      const newerFromCache = existing.filter(x => (x.id||0) > maxFreshId);
      state.messagesByConv[key] = [...fresh, ...newerFromCache];
      cachePut(key, state.messagesByConv[key]);
    } catch (e) {
      clearTimeout(slow);
      if (existing.length === 0) {
        // 服务器拿不到 —— 翻本地缓存。服务器是准的，本地只是兜底。
        const cached = cacheGet(key);
        if (cached && cached.length) {
          state.messagesByConv[key] = cached;
          renderMessages();
          return;
        }
        state.messagesByConv[key] = [];
        wrap.innerHTML = `<div class="msg-system" style="background:rgba(255,59,48,0.10);color:#b91c1c;">${escapeHtml(e.message)}</div>
          <div class="msg-system" style="cursor:pointer;" id="retry-load">${t('btn_retry')}</div>`;
        $('#retry-load')?.addEventListener('click', () => loadMessages());
      }
    }
  }
  // ============================================================
  // @ mentions — group chats
  // ============================================================
  // Usernames are UNIQUE in the database, so a plain "@name" inside the
  // message text identifies exactly one person. The text IS the mention:
  // no extra column, no server change.
  const MENTION_TOKEN = /@([^\s@,.;:!?，。；：！？、"'（）()\[\]]{1,32})/g;

  function mentionTokens(text) {
    const out = [];
    if (!text) return out;
    MENTION_TOKEN.lastIndex = 0;
    let m;
    while ((m = MENTION_TOKEN.exec(text))) out.push(m[1]);
    return out;
  }

  // Does this text call ME out? The token has to equal my username
  // exactly — "@jacky" must never light up Jack's flag.
  function mentionsMe(text) {
    const me = state.user && state.user.username;
    if (!me) return false;
    return mentionTokens(text).some(n => n === me);
  }

  function currentGroupMembers() {
    const c = state.currentChat;
    if (!c || c.type !== 'group') return [];
    return state.groupMembers[c.id] || [];
  }

  async function loadGroupMembers(gid) {
    if (!gid) return [];
    try {
      const r = await api(`/groups/${gid}/members`);
      const list = r.members || [];
      state.groupMembers[gid] = list;
      return list;
    } catch (e) { console.warn('[VVeChat] group members failed', e); return []; }
  }

  // Render message text, turning "@name" into a highlighted chip when
  // that name really is a member of this group. Everything else is
  // escaped, so the text can never inject markup.
  function renderMentionText(text) {
    const members = currentGroupMembers();
    if (!members.length) return escapeHtml(text);
    const byName = new Map();
    for (const m of members) byName.set(String(m.username), m.id);
    let out = '', last = 0, m;
    MENTION_TOKEN.lastIndex = 0;
    while ((m = MENTION_TOKEN.exec(text))) {
      const uid = byName.get(m[1]);
      if (uid === undefined) continue;   // not a member — leave it as plain text
      out += escapeHtml(text.slice(last, m.index));
      out += `<span class="mention" data-uid="${uid}">@${escapeHtml(m[1])}</span>`;
      last = m.index + m[0].length;
    }
    out += escapeHtml(text.slice(last));
    return out;
  }

  // ---- the "@" picker ----
  const mentionState = { open: false, items: [], index: 0, start: -1, end: -1 };

  function detectMentionQuery() {
    const input = $('#chat-input');
    if (!input || !state.currentChat || state.currentChat.type !== 'group') return null;
    const caret = input.selectionStart;
    const upto = input.value.slice(0, caret);
    const m = /@([^\s@]*)$/.exec(upto);
    if (!m) return null;
    return { query: m[1], start: caret - m[0].length, end: caret };
  }

  function hideMentionMenu() {
    mentionState.open = false;
    mentionState.items = [];
    mentionState.index = 0;
    const menu = $('#mention-menu');
    if (menu) { menu.classList.add('hidden'); menu.innerHTML = ''; }
  }

  function showMentionMenu(q) {
    const menu = $('#mention-menu');
    if (!menu) return;
    const members = currentGroupMembers();
    if (!members.length) { hideMentionMenu(); return; }
    const needle = String(q.query || '').toLowerCase();
    const items = members.filter(m => !needle || String(m.username).toLowerCase().includes(needle));
    if (!items.length) { hideMentionMenu(); return; }
    mentionState.open = true;
    mentionState.items = items;
    mentionState.index = 0;
    mentionState.start = q.start;
    mentionState.end = q.end;
    // A hint line at the top of the picker: the "@" button is a new way
    // in, so say what the list is for.
    const head = `<div class="mention-hint">${t('mention_pick_hint')}</div>`;
    menu.innerHTML = head + items.map((m, i) => {
      const who = m.id === state.user.id ? `<div class="tag">${t('me_tag')}</div>` : '';
      // The assistant is a person here, but a special one — mark it, so
      // it does not get lost among the ordinary members.
      const bot = isAssistant(m.username) ? '<div class="tag tag-bot">Jacky Bot</div>' : '';
      return `<div class="mention-item${i === 0 ? ' active' : ''}" data-i="${i}">
        <div class="avatar sm" style="${avatarBgOf(m)}" data-user-avatar="${m.id}">${avatarInner(m)}</div>
        <div class="name">${escapeHtml(m.username)}</div>${who}${bot}
      </div>`;
    }).join('');
    menu.classList.remove('hidden');
    menu.onmousedown = (e) => {
      // The avatar opens the shared action menu (查看资料 / 添加好友);
      // the rest of the row still inserts the @mention.
      if (e.target.closest('[data-user-avatar]')) return;
      const it = e.target.closest('.mention-item');
      if (!it) return;
      e.preventDefault();   // don't let the input lose focus before we patch it
      applyMention(mentionState.items[Number(it.dataset.i)]);
    };
  }

  function moveMentionSelection(delta) {
    const menu = $('#mention-menu');
    if (!menu || !mentionState.items.length) return;
    mentionState.index = (mentionState.index + delta + mentionState.items.length) % mentionState.items.length;
    $$('.mention-item', menu).forEach((el, i) => el.classList.toggle('active', i === mentionState.index));
    const cur = menu.querySelector('.mention-item.active');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }

  function applyMention(member) {
    const input = $('#chat-input');
    if (!input || !member) return;
    const q = detectMentionQuery();
    const start = q ? q.start : input.selectionStart;
    const end = q ? q.end : input.selectionStart;
    const ins = '@' + member.username + ' ';
    input.value = input.value.slice(0, start) + ins + input.value.slice(end);
    const pos = start + ins.length;
    input.setSelectionRange(pos, pos);
    input.focus();
    state.mentionTarget = member;
    updateMentionPreview();
    hideMentionMenu();
  }

  function updateMentionPreview() {
    const box = $('#mention-preview');
    if (!box) return;
    const t = state.mentionTarget;
    if (!t) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    const nameEl = $('#mention-preview-name');
    const textEl = $('#mention-preview-text');
    if (nameEl) nameEl.textContent = '@ ' + t.username;
    if (textEl) textEl.textContent = t('mention_preview_text');
  }

  function clearMentionTarget() {
    state.mentionTarget = null;
    updateMentionPreview();
  }

  // Pull the "@name" back out of the input box when the strip is cancelled.
  function removeMentionFromInput() {
    const input = $('#chat-input');
    const t = state.mentionTarget;
    if (input && t) {
      const token = '@' + t.username;
      const i = input.value.indexOf(token);
      if (i >= 0) {
        input.value = input.value.slice(0, i) + input.value.slice(i + token.length).replace(/^\s+/, '');
        input.setSelectionRange(i, i);
      }
    }
    clearMentionTarget();
  }

  function inputHasMention(username) {
    const input = $('#chat-input');
    if (!input) return false;
    return mentionTokens(input.value).includes(username);
  }

  // The @ button only makes sense in a group — dim it in a one-to-one
  // chat so nobody wonders why the list is empty.
  // ---------- personalisation ----------
  // 账号能改的只有两件：界面密度和字号。时间一律 24 小时制
  // （设置里的 12/24 开关已经删掉）。
  // ai_in_groups 恒为 true：助手在群里始终应答（设置里的开关已移除）。
  const prefs = { density: 'normal', font_scale: 1, clock24: true, ai_in_groups: true };

  function applyPrefs() {
    const b = document.body;
    if (!b) return;
    b.classList.remove('density-compact', 'density-normal', 'density-roomy');
    b.classList.add('density-' + (prefs.density || 'normal'));
    b.style.setProperty('--font-scale', String(prefs.font_scale || 1));
    b.classList.toggle('clock-12', !prefs.clock24);
  }

  function loadPrefs(user) {
    if (!user) return;
    if (user.density) prefs.density = user.density;
    if (user.font_scale) prefs.font_scale = Number(user.font_scale) || 1;
    prefs.clock24 = true;        // 统一 24 小时制
    prefs.ai_in_groups = true;   // 恒定开启，忽略服务器上的旧值
    applyPrefs();
  }

  function savePrefs(patch) {
    Object.assign(prefs, patch);
    applyPrefs();
    try { api('/me', { method: 'PUT', body: patch }).catch(() => {}); } catch (_) {}
  }

  // Paint the personalisation panel from the current values.
  function renderPrefPanel() {
    const sw = $('#toggle-boot-550c');
    if (sw) sw.checked = boot550cOn();
    const mark = (sel, val) => {
      $$(sel + ' button').forEach((b) => b.classList.toggle('on', String(b.dataset.v) === String(val)));
    };
    mark('#pref-density', prefs.density);
    mark('#pref-font', prefs.font_scale);
    mark('#pref-lang', lang);
    // 版本号：顶栏那个 OS 1（Beta）胶囊现在指向这里。
    const vd = $('#pref-version-desc');
    if (vd) {
      const v = (window.__VV_ASSET_V || '').replace(/^\D+/, '');
      vd.textContent = v ? ('VVeChat OS1（Beta）· ' + v) : 'VVeChat OS1（Beta）';
    }
  }

  function updateMentionButton() {
    const b = $('#mention-btn');
    if (!b) return;
    const c = state.currentChat;
    const on = !!(c && c.type === 'group');
    // 私聊里 @ 根本没用 —— 直接藏掉,不是灰着。
    b.classList.toggle('hidden', !on);
    b.classList.toggle('disabled', !on);
    b.title = on ? t('mention_members_title') : t('mention_only_group');
    // The hint that says the assistant can be called by name.
    const hint = $('#qwen-hint');
    if (hint) hint.classList.toggle('hidden', !on);
  }

  function renderMessages() {
    if (!state.currentChat) return;
    const {type,id} = state.currentChat;
    const key = convKey(type, id);
    const arr = state.messagesByConv[key] || [];
    const wrap = $('#chat-messages'); wrap.innerHTML = '';
    let lastDate = '';
    for (const m of arr) {
      const d = new Date(m.created_at);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      if (dateStr !== lastDate) {
        const sep = document.createElement('div'); sep.className='msg-system'; sep.textContent=dateStr; wrap.appendChild(sep); lastDate=dateStr;
      }
      // 历史消息整页重建 —— 不播入场动画(否则每次刷新全屏跳一遍)。
      wrap.appendChild(renderMessageRow(m, false));
    }
  }

  // 增量追加一条消息:新到的消息才播「从下到上」的入场动画,
  // 历史消息保持原样 —— 整页重建会把动画重播一遍,也会让滚动位置乱跳。
  function appendMessageRow(m, animate) {
    const wrap = $('#chat-messages');
    if (!wrap) return null;
    const d = new Date(m.created_at);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const seps = wrap.querySelectorAll('.msg-system');
    const lastDate = seps.length ? seps[seps.length - 1].textContent : '';
    if (dateStr !== lastDate) {
      const sep = document.createElement('div');
      sep.className = 'msg-system';
      sep.textContent = dateStr;
      wrap.appendChild(sep);
    }
    const row = renderMessageRow(m, !!animate);
    wrap.appendChild(row);
    return row;
  }

  // 后台静默同步:重新拉一次当前对话的消息,把缺的补上。
  // 只追加、不重建,所以用户看不到「刷新」的任何痕迹 ——
  // 没有白屏、没有滚动跳动、没有历史的动画重播。
  let _syncTimer = null;
  function softSyncMessages() {
    if (!state.currentChat) return;
    const { type, id } = state.currentChat;
    if (_syncTimer) clearTimeout(_syncTimer);
    _syncTimer = setTimeout(async () => {
      _syncTimer = null;
      if (!state.currentChat || state.currentChat.type !== type || String(state.currentChat.id) !== String(id)) return;
      try {
        const key = convKey(type, id);
        const r = await api(`/messages?conv_type=${type}&conv_id=${encodeURIComponent(id)}&limit=60`);
        const list = (r && r.messages) || [];
        if (!list.length) return;
        const known = new Set((state.messagesByConv[key] || []).map(x => x.id));
        const fresh = list.filter(m => !known.has(m.id));
        // 先补齐数据,再上屏 —— 顺序对了,动画才从下往上依次弹。
        state.messagesByConv[key] = list.concat((state.messagesByConv[key] || []).filter(m => !known.has(m.id)));
        for (const m of fresh) appendMessageRow(m, true);
        if (fresh.length) scrollBottom();
      } catch (_) { /* 同步失败就静默跳过,下次再来 */ }
    }, 260);
  }
  function renderMessageRow(m, animate) {
    const row = document.createElement('div');
    const mine = m.sender_id === state.user.id;
    const ctype = state.currentChat.type;
    // WeChat style: my messages on the right, others' on the left.
    // The receiver sees my message on THEIR left (mirror view).
    row.className = `msg-row ${mine ? 'me' : ''}`;
    // 只有「刚到的新消息」才播入场动画。
    if (animate) row.classList.add('msg-enter');
    row.dataset.msgId = m.id;
    // avatar — always show. Jack's avatar (sent OR received) gets the gold glow.
    const u = mine ? state.user : userInfo(m.sender_id, m);
    const bgStyle = avatarBgOf(u);
    const isJackAvatar = u.username === 'Jack';
    const glowCls = isJackAvatar ? ' avatar-jack-glow' : '';
    // Task: tap a group member's avatar to open their profile and add them.
    // 照片 / 表情 / 首字母 —— 跟列表里那个一模一样。
    const avatarHtml = `<div class="msg-avatar avatar sm${glowCls}" style="${bgStyle}" data-uid="${m.sender_id}" data-user-avatar="${m.sender_id}" role="button" title="${t('view_profile')}">${avatarInner(u)}</div>`;
    // sender name — show for group chats when message is from someone else
    const senderName = ctype === 'group' && !mine
      ? `<div class="msg-meta"><span class="sender">${escapeHtml(m.sender_username)}</span></div>`
      : '';
    const quoteHtml = m.reply_to ? renderQuote(m.reply_to) : '';
    let bubbleContent = '';
    if (m.is_deleted) bubbleContent = `<div class="msg-bubble deleted">${t('msg_deleted')}</div>`;
    else if (m.type === 'image') bubbleContent = `<div class="msg-bubble image-bubble"><img class="chat-img" src="${escapeHtml(m.content)}" alt="${t('img_alt')}" data-img="${escapeHtml(m.content)}" loading="lazy" /></div>`;
    else if (m.type === 'file') {
      const fm = m.meta || {};
      const fname = fm.name || t('file_name');
      bubbleContent = `<div class="msg-bubble file-bubble"><a class="file-card" href="#" data-file-id="${escapeHtml(m.content)}" data-file-name="${escapeHtml(fname)}" title="${escapeHtml(fname)}">
        <span class="file-icon">📎</span>
        <span class="file-meta"><span class="file-name">${escapeHtml(fname)}</span><span class="file-size">${escapeHtml(fmtFileSize(fm.size))}</span></span>
        <span class="file-dl">⬇</span></a></div>`;
    }
    else bubbleContent = `<div class="msg-bubble">${renderMentionText(m.content)}</div>`;
    // "Someone called you out" — a flag above the bubble.
    const mentionFlag = (ctype === 'group' && !mine && !m.is_deleted && mentionsMe(m.content))
      ? `<div class="mention-flag">@ ${t('me_tag')}</div>` : '';
    const time = new Date(m.created_at).toTimeString().slice(0,5);
    let receipt = '';
    if (mine && ctype === 'user' && !m.is_deleted) {
      const read = m.read_by && m.read_by.length > 0;
      receipt = `<span class="receipt ${read?'read':''}" title="${read?t('read'):t('sent')}">${read
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12l5 5L17 6"/><path d="M8 12l5 5L23 7" opacity="0.6"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12l5 5L17 6"/></svg>`}</span>`;
    }
    const metaHtml = `<div class="msg-meta"><span>${time}</span>${receipt}</div>`;
    // Touch affordance: an explicit "..." button under the timestamp. On
    // desktop the right-click menu still works, but a touch device has no
    // right-click — without this the reply/forward/delete actions are
    // unreachable on iPad/iPhone.
    // The three dots are laid out HORIZONTALLY and live inside .msg-content
    // so they sit directly beneath the time, aligned with it.
    // A deleted message has nothing to act on, so it gets no dots at all
    // (a visible button that does nothing is worse than no button).
    const dotsHtml = m.is_deleted ? '' : `<button class="msg-dots" type="button" aria-label="${t('more_actions')}" title="${t('more_actions')}">
      <svg viewBox="0 0 34 6" width="34" height="6" fill="currentColor">
        <circle cx="4" cy="3" r="2.2"/><circle cx="17" cy="3" r="2.2"/><circle cx="30" cy="3" r="2.2"/>
      </svg>
    </button>`;
    // Layout order inside the column:
    //   sender name → bubble → quoted reply → timestamp → dots
    // The quoted reply sits BELOW the message it answers and ABOVE the
    // timestamp, as requested.
    row.innerHTML = `${avatarHtml}<div class="msg-content">${senderName}${mentionFlag}${bubbleContent}${quoteHtml}${metaHtml}${dotsHtml}</div>`;
    // The message action bar opens ONLY from the "..." button. Tapping the
    // bubble and right-clicking used to open it too, which made it easy to
    // trigger by accident and left two different menus for the same action.
    if (!m.is_deleted) {
      const dotsEl = row.querySelector('.msg-dots');
      if (dotsEl) {
        dotsEl.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          showMsgActionBar(row, m, e);
        });
      }
    }
    row.querySelectorAll('.chat-img').forEach(img => img.addEventListener('click', () => openLightbox(img.dataset.img)));
    row.querySelectorAll('.file-card').forEach(a => a.addEventListener('click', (e) => {
      e.preventDefault();
      downloadFile(a.dataset.fileId, a.dataset.fileName);
    }));
    // Tapping an avatar opens the shared action menu (查看资料 / 添加好友 /
    // 发消息) — see the delegated listener in ensureAvatarBound().  It
    // works for non-friends too, which is how you discover people inside
    // a group.
    return row;
  }

  // Floating action bar shown when ANY user short-taps a message
  // (forward / copy / delete / cancel). Delete is gated: Jack can delete
  // any message; regular users can only delete their own messages within 2 min.
  function showMsgActionBar(rowEl, m, evt) {
    document.querySelectorAll('.msg-action-bar').forEach(el => el.remove());
    // NOTE: use isJack() (username-aware) not state.user.is_admin, and compare
    // against m.sender_id — messages carry sender_id, never user_id.
    // NOTE: this used to read `const isJack = isJack();` — the local const
    // shadowed the outer `function isJack()` and, being in its temporal
    // dead zone at that point, threw
    //   ReferenceError: Cannot access 'isJack' before initialization
    // on EVERY call. The action bar was therefore never created, so tapping
    // the "..." button (or the bubble) did nothing at all.
    // Use a different local name.
    const jack = isJack();
    const isMine = !!(state.user && m.sender_id === state.user.id);
    const ageMs = Date.now() - new Date(m.created_at).getTime();
    const canDelete = jack || (isMine && ageMs < 2 * 60 * 1000);
    const canReply = !m.is_deleted;
    const bar = document.createElement('div');
    bar.className = 'msg-action-bar';
    // Each action button has a Chinese tooltip explaining what it does.
    // Tooltips are shown both via native title (hover) and a visible label
    // above each icon so they're always readable on touch devices.
    // A row of quick-reply emojis at the TOP of the bar. Tapping one sends
    // that emoji as a brand new message in the current conversation — the
    // whole point is a one-tap reply, so it must not require the composer.
    const QUICK_EMOJIS = ['👍','❤️','😂','🎉','😮','😢','🙏','🔥'];
    const quickRow = `<div class="msg-action-quick">${QUICK_EMOJIS.map(em =>
      `<button class="msg-quick-emoji" data-quick-emoji="${em}" title="${t('send_emoji', em)}" aria-label="${t('send_emoji', em)}">${em}</button>`
    ).join('')}</div>`;
    bar.innerHTML = `${quickRow}
      <button class="msg-action-btn msg-action-forward" data-tip="${t('forward')}" title="${t('forward_hint')}" aria-label="${t('forward')}">
        <span class="msg-action-label">${t('forward')}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>
        </svg>
      </button>
      <button class="msg-action-btn msg-action-reply ${canReply ? '' : 'msg-action-disabled'}" data-tip="${t('quote')}" title="${t('quote_hint')}" aria-label="${t('quote')}" ${canReply ? '' : 'disabled'}>
        <span class="msg-action-label">${t('quote')}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>
        </svg>
      </button>
      <button class="msg-action-btn msg-action-copy" data-tip="${t('copy')}" title="${t('copy_hint')}" aria-label="${t('copy')}">
        <span class="msg-action-label">${t('copy')}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      </button>
      <button class="msg-action-btn msg-action-delete ${canDelete ? '' : 'msg-action-disabled'}" data-tip="${jack ? t('clear_msg') : t('recall_msg')}" title="${jack ? t('clear_msg_hint') : t('recall_msg_hint')}" aria-label="${jack ? t('clear_msg') : t('recall_msg')}" ${canDelete ? '' : 'disabled'}>
        <span class="msg-action-label">${jack ? t('clear_msg') : t('recall_msg')}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
      <button class="msg-action-btn msg-action-cancel" data-tip="${t('cancel')}" title="${t('cancel_hint')}" aria-label="${t('cancel')}">
        <span class="msg-action-label">${t('cancel')}</span>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>`;
    document.body.appendChild(bar);
    // 消息操作条也是一块玻璃 —— 球被拉成它这个扁扁的宽条。
    const rect = rowEl.getBoundingClientRect();
    const barWidth = bar.offsetWidth || 320;
    const left = rect.left + rect.width / 2 - barWidth / 2;
    const top = rect.top - 6;
    bar.style.left = Math.max(8, Math.min(window.innerWidth - barWidth - 8, left)) + 'px';
    bar.style.top = Math.max(8, top - bar.offsetHeight - 8) + 'px';
    bar.querySelector('.msg-action-delete').addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (!canDelete) {
        toast(lang === 'zh' ? (jack ? '该消息不能清除' : '该消息不能撤回') : (jack ? 'Cannot clear this message' : 'Cannot recall this message'));
        bar.remove();
        return;
      }
      const confirmText = jack
        ? (lang === 'zh' ? '确定要清除这条消息？（永久删除）' : 'Clear this message permanently?')
        : (lang === 'zh' ? '确定要撤回这条消息？' : 'Recall this message?');
      if (!confirm(confirmText)) { bar.remove(); return; }
      try {
        if (jack) {
          await jackDeleteMessage(m.id);
        } else {
          await api(`/api/messages/${m.id}`, { method: 'DELETE' });
          s.emit('message:deleted', { id: m.id, scope: 'self' });
        }
        bar.remove();
        toast(jack ? (lang === 'zh' ? '已清除' : 'Cleared') : (lang === 'zh' ? '已撤回' : 'Recalled'));
      } catch (e) { toast(e.message); bar.remove(); }
    });
    bar.querySelector('.msg-action-forward').addEventListener('click', (ev) => {
      ev.stopPropagation();
      bar.remove();
      openForwardModal(m);
    });
    bar.querySelector('.msg-action-reply').addEventListener('click', (ev) => {
      ev.stopPropagation();
      bar.remove();
      setReplyTo(m);
    });
    bar.querySelector('.msg-action-copy').addEventListener('click', async (ev) => {
      ev.stopPropagation();
      try { await navigator.clipboard.writeText(m.content || ''); toast(t('copied') || '已复制'); } catch (_) { toast(t('copy_failed') || '复制失败'); }
      bar.remove();
    });
    bar.querySelector('.msg-action-cancel').addEventListener('click', (ev) => { ev.stopPropagation(); bar.remove(); });
    // Quick emoji → send it right away as a new message.
    bar.querySelectorAll('[data-quick-emoji]').forEach((btn) => {
      btn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        const em = btn.dataset.quickEmoji;
        bar.remove();
        if (!em || !state.currentChat) return;
        try {
          await sendMessage(em);
        } catch (e) {
          console.error('[VVeChat] quick emoji failed:', e);
          toast(e.message || t('send_failed'));
        }
      });
    });
    // Dismiss on the NEXT tap elsewhere. On touch devices the click that
    // opened this bar is delivered ~50-300ms later, so a 50ms timeout made
    // the bar delete itself the instant it appeared. Wait for a full touch
    // cycle and ignore the event that is still bubbling from the opener.
    let armed = false;
    const armTimer = setTimeout(() => { armed = true; }, 400);
    const dismiss = (e) => {
      if (!armed) return;                       // still the opening tap
      if (bar.contains(e.target)) return;      // tapped inside the bar
      bar.remove();
      cleanup();
    };
    const cleanup = () => {
      clearTimeout(armTimer);
      document.removeEventListener('click', dismiss, true);
      document.removeEventListener('touchstart', dismiss, true);
    };
    document.addEventListener('click', dismiss, true);
    document.addEventListener('touchstart', dismiss, true);
  }

  // Forward message to another chat (friend or group)
  function openForwardModal(m) {
    // Tear down any existing forward modal first (idempotent)
    document.getElementById('modal-forward')?.remove();
    // Build a proper modal with mask + card so it overlays the whole app
    const html = `<div class="modal-mask" data-close="modal-forward"></div>
      <div class="modal-card" role="dialog" aria-label="${t('forward_to')}">
        <div class="modal-head">
          <h3>${t('forward_to')}</h3>
          <button class="icon-btn icon-btn-sm modal-close" data-close="modal-forward" aria-label="${t('cancel')}">×</button>
        </div>
        <div class="modal-body" style="max-height:50vh;overflow-y:auto;padding:0 4px;">
          <div class="section-title">${t('contacts')}</div>
          <div id="forward-friends"></div>
          <div class="section-title">${t('groups')}</div>
          <div id="forward-groups"></div>
        </div>
      </div>`;
    const modal = document.createElement('div');
    modal.id = 'modal-forward';
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.innerHTML = html;
    document.body.appendChild(modal);
    // Populate target lists
    const friendsHtml = (state.friends || []).map(f => {
      const bg = avatarBgOf(f);
      return `<div class="req-item" data-fid="${f.id}">
        <div class="avatar sm" data-user-avatar="${f.id}"${bg ? ` style="${bg}"` : ''}>${avatarInner(f)}</div>
        <div class="meta"><div class="name">${escapeHtml(f.username)}</div></div>
      </div>`;
    }).join('') || `<div class="empty-hint small"><p>${t('no_friends_yet')}</p></div>`;
    const groupsHtml = (state.groups || []).map(g => `<div class="req-item" data-gid="${g.id}">
      <div class="avatar sm group">${groupAvatarInner({ name: g.name, is_official: g.is_official, icon_emoji: g.icon_emoji })}</div>
      <div class="meta"><div class="name">${escapeHtml(g.name)}</div></div>
    </div>`).join('') || `<div class="empty-hint small"><p>${t('no_groups_yet')}</p></div>`;
    modal.querySelector('#forward-friends').innerHTML = friendsHtml;
    modal.querySelector('#forward-groups').innerHTML = groupsHtml;
    // Click handlers
    modal.addEventListener('click', async (e) => {
      // close on mask click
      if (e.target.matches('[data-close="modal-forward"]')) {
        document.getElementById('modal-forward')?.remove();
        return;
      }
      const friendItem = e.target.closest('[data-fid]');
      const groupItem = e.target.closest('[data-gid]');
      if (friendItem) {
        const fid = friendItem.dataset.fid;
        await forwardToUser(fid, m);
        document.getElementById('modal-forward')?.remove();
      } else if (groupItem) {
        const gid = groupItem.dataset.gid;
        await forwardToGroup(gid, m);
        document.getElementById('modal-forward')?.remove();
      }
    });
  }
  async function forwardToUser(friendId, origMsg) {
    const me = state.user.id;
    const friend = state.friends.find(f => f.id === friendId);
    const prev = state.currentChat;
    state.currentChat = { type: 'user', id: friendId, title: friend?.username || '' };
    try {
      await sendMessage(origMsg.content, { type: origMsg.type || 'text', meta: origMsg.meta || null });
      toast(t('forwarded'));
    } catch (e) { toast(e.message); }
    state.currentChat = prev;
  }
  async function forwardToGroup(gid, origMsg) {
    const prev = state.currentChat;
    const group = state.groups.find(g => g.id === gid);
    state.currentChat = { type: 'group', id: gid, title: group?.name || '' };
    try {
      await sendMessage(origMsg.content, { type: origMsg.type || 'text', meta: origMsg.meta || null });
      toast(t('forwarded'));
    } catch (e) { toast(e.message); }
    state.currentChat = prev;
  }
  function renderQuote(q) {
    const text = q.type === 'image' ? t('type_image') : (q.content || '');
    const trunc = text.length > 40 ? text.slice(0,40) + '…' : text;
    return `<div class="msg-quote" data-reply-id="${q.id}"><span class="qname">${escapeHtml(q.sender_username)}</span><span class="qtext">${escapeHtml(trunc)}</span></div>`;
  }
  function scrollBottom() { const w = $('#chat-messages'); if (w) w.scrollTop = w.scrollHeight; }

  function sendReadReceipt(msg) {
    if (!state.currentChat || !msg || !state.user || msg.sender_id === state.user.id) return;
    const { type, id } = state.currentChat;
    if (state.socket && state.socket.emit) {
      state.socket.emit('message:read', { conv_type: type, conv_id: id, last_read_msg_id: msg.id });
    } else {
      api('/messages/read', { method:'POST', body: { conv_type: type, conv_id: id, last_read_msg_id: msg.id } }).catch(()=>{});
    }
  }

  async function sendMessage(content, opts = {}, inputEl) {
    if (!state.currentChat) { toast(t('pick_conversation_first')); return; }
    const { type, id } = state.currentChat;
    const payload = {
      conv_type: type, conv_id: id, content,
      type: opts.type || 'text',
      meta: opts.meta || null,
      reply_to: state.pendingReply ? state.pendingReply.id : null,
    };
    state.pendingReply = null; state.pendingImage = null;
    clearMentionTarget();
    hideMentionMenu();
    $('#reply-preview').classList.add('hidden');
    $('#img-preview').classList.add('hidden');
    const key = convKey(type, id);
    const acceptMessage = (msg) => {
      if (!msg) return;
      const arr = state.messagesByConv[key] || (state.messagesByConv[key] = []);
      if (!arr.find(x => x.id === msg.id)) arr.push(msg);
      // 自己发的消息也要有「从下往上」的入场动画。
      // socket 可能先到(那时已经画过了),所以先查 DOM 再画,别画两次。
      if (!document.querySelector(`#chat-messages .msg-row[data-msg-id="${msg.id}"]`)) {
        appendMessageRow(msg, true);
      }
      scrollBottom();
      refreshConversations();
    };

    // Always send over HTTP. The socket path was the source of messages
    // getting stuck on "发送中…" whenever the connection was flaky — the ack
    // simply never arrived and nothing was persisted. HTTP is a single
    // request/response, so it either succeeds or reports a real error.
    const btn = $('#send-btn');
    if (btn) btn.disabled = true;
    try {
      await sendViaHttp(payload, acceptMessage, inputEl);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // POST a message over HTTP. On success the input is cleared; on failure the
  // text is put back so nothing is ever silently lost.
  async function sendViaHttp(payload, acceptMessage, inputEl) {
    try {
      console.log('[VVeChat] sending', payload);
      const data = await api('/messages', { method: 'POST', body: payload });
      if (!data || !data.message) throw new Error(t('server_no_message'));
      if (inputEl) { inputEl.value = ''; inputEl.classList.remove('has-draft'); autoGrowChatInput(); }
      // 发出去了 —— 草稿作废。
      const c = state.currentChat;
      if (c) { delete DRAFTS[convKey(c.type, c.id)]; persistDrafts(); }
      acceptMessage(data.message);
      console.log('[VVeChat] sent ok');
    } catch (e) {
      const msg = (e && e.message) || t('send_failed');
      // Keep the text in the box so the user can retry, and say why.
      toast(t('send_failed_reason', msg));
      console.error('[VVeChat] send failed:', e);
    }
  }

  // NOTE: openContextMenu() / closeContextMenu() / reactTo() were removed.
  // The right-click menu was a SECOND way to reach the message actions, and
  // the user asked for the "..." button to be the only entry point — having
  // two different menus for the same action was confusing on touch screens.

  async function deleteMessage(id) {
    if (state.socket && state.socket.emit) state.socket.emit('message:delete', { id }, ack => { if (!ack.ok) toast(ack.error || t('err_action')); });
    else try { await api(`/messages/${id}`, { method: 'DELETE' }); } catch (e) { toast(e.message); }
  }
  function openLightbox(src) {
    const lb = $('#lightbox');
    lb.innerHTML = `<img src="${escapeHtml(src)}" alt="" />`;
    lb.classList.remove('hidden');
    lb.onclick = () => lb.classList.add('hidden');
  }

  // ---------- 草稿 ----------
  // 没写完的话按会话留着：离开这个会话不丢，回来还在（红字标着【草稿】）。
  const DRAFT_KEY = 'vve:drafts';
  let DRAFTS = {};
  try { DRAFTS = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') || {}; } catch (_) { DRAFTS = {}; }
  function persistDrafts() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(DRAFTS)); } catch (_) {} }
  function stripDraftPrefix(v) {
    const p = t('draft_prefix');
    const s = String(v || '');
    return s.startsWith(p) ? s.slice(p.length) : s;
  }
  function saveCurrentDraft() {
    const input = $('#chat-input');
    const c = state.currentChat;
    if (!input || !c) return;
    const k = convKey(c.type, c.id);
    const raw = stripDraftPrefix(input.value).trim();
    if (raw) DRAFTS[k] = raw; else delete DRAFTS[k];
    persistDrafts();
  }
  // 输入框跟着内容长高 —— 换成 textarea 之后高度得自己算。
  function autoGrowChatInput() {
    const el = $('#chat-input');
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }
  function applyDraftToInput() {
    const input = $('#chat-input');
    if (!input) return;
    const c = state.currentChat;
    const raw = (c && DRAFTS[convKey(c.type, c.id)]) || '';
    if (raw) {
      input.value = t('draft_prefix') + raw;
      input.classList.add('has-draft');
    } else {
      input.value = '';
      input.classList.remove('has-draft');
    }
    autoGrowChatInput();
  }

  // ---------- search ----------
  let searchT = null, searchIndex = -1, searchResults = [], searchGroups = [];
  function initSearch() {
    const input = $('#search-input');
    if (!input) return;
    let dropdown = $('#search-suggestions');
    if (!dropdown) {
      const s = input.closest('.search');
      dropdown = document.createElement('div');
      dropdown.id = 'search-suggestions';
      dropdown.className = 'search-suggestions hidden';
      s.appendChild(dropdown);
    }
    input.addEventListener('input', (e) => {
      const q = e.target.value.trim();
      clearTimeout(searchT);
      if (!q) { hideSuggestions(); return; }
      searchT = setTimeout(() => doSmartSearch(q), 200);
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) hideSuggestions(); });
  }
  function hideSuggestions() {
    const d = $('#search-suggestions');
    if (d) d.classList.add('hidden');
    searchIndex = -1;
  }
  async function doSmartSearch(q) {
    const dropdown = $('#search-suggestions');
    dropdown.innerHTML = `<div class="suggestion-hint">${t('loading')}…</div>`;
    dropdown.classList.remove('hidden');
    try {
      const r = await api(`/users/search?q=${encodeURIComponent(q)}`);
      searchResults = r.users || [];
      searchGroups = r.groups || [];
      showSuggestions(searchResults, searchGroups);
    } catch(e) {
      dropdown.innerHTML = `<div class="suggestion-hint">${escapeHtml(e.message)}</div>`;
    }
  }
  function showSuggestions(users, groups) {
    const dropdown = $('#search-suggestions');
    groups = groups || [];
    if (!users.length && !groups.length) { dropdown.innerHTML = `<div class="suggestion-hint">${t('empty')}</div>`; return; }
    dropdown.innerHTML = '';
    // 群聊排前面 —— 搜「群聊」的时候第一个就该是它。
    for (const g of groups) {
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      const emoji = g.icon_emoji || '💬';
      item.innerHTML = `<div class="avatar sm group">${escapeHtml(emoji)}</div>
        <div class="meta"><div class="name">${escapeHtml(g.name)}</div>
        <div class="sub">${g.member_count || 0} ${t('member_unit')}</div></div>
        <div class="action-tag friend">${t('btn_msg')}</div>`;
      item.addEventListener('click', () => {
        hideSuggestions(); $('#search-input').value = '';
        openChat('group', g.id, g.name, g.is_official ? 1 : 0);
      });
      dropdown.appendChild(item);
    }
    for (const u of users) {
      const isFriend = state.friends.some(f=>f.id===u.id);
      const bg = avatarBgOf(u);
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.innerHTML = `<div class="avatar sm" data-user-avatar="${u.id}"${bg ? ` style="${bg}"` : ''}>${avatarInner(u)}</div>
        <div class="meta"><div class="name">${escapeHtml(u.username)}</div></div>
        <div class="action-tag ${isFriend?'friend':''}">${isFriend?t('btn_msg'):t('new_msg')}</div>`;
      item.addEventListener('click', () => {
        hideSuggestions(); $('#search-input').value = '';
        if (isFriend) openChat('user', u.id, u.username, 0);
        else { $('#add-friend-username').value = u.username; openModal('modal-add-friend'); setTimeout(()=>$('#add-friend-username').focus(),80); }
      });
      dropdown.appendChild(item);
    }
  }

  // ---------- profile ----------
  // 好友列表里已经用过的词条 —— 给个人页当候选。
  // 个人名片里的词条候选：15 个预设（跟着界面语言走）＋ 已经用过的自定义词。
  const TAG_PRESETS = {
    zh: ['好友', '兄弟', '搭子', '闺蜜', '家人', '哥们', '伙伴', '队友', '同学', '同事', '老板', '搭档', '对手', '邻居', '球友'],
    en: ['friend', 'bro', 'buddy', 'bestie', 'fam', 'homie', 'pal', 'teammate', 'classmate', 'colleague', 'boss', 'partner', 'rival', 'neighbor', 'crew']
  };
  function allFriendTags() {
    const out = [];
    for (const f of state.friends || []) {
      if (f.tag && out.indexOf(f.tag) < 0) out.push(f.tag);
    }
    return out;
  }
  // 15 个预设词 + 已经用过的词 + 「用户/系统」这两个自动分类值（去重）。
  function friendTagChoices() {
    const out = [];
    const push = (x) => { if (x && out.indexOf(x) < 0) out.push(x); };
    for (const x of (TAG_PRESETS[lang] || TAG_PRESETS.zh)) push(x);
    for (const x of allFriendTags()) push(x);
    push('用户'); push('系统');
    return out;
  }
  function openProfileModal(user, opts = {}) {
    const allowAdd = !!opts.allowAdd;
    const isMe = user.id === state.user.id;
    // Already a friend? then the primary action is "message", not "add".
    const friendRow = state.friends.find(f => Number(f.id) === Number(user.id)) || null;
    const isFriend = !!friendRow;
    // 系统级账号（Jacky Bot / 文件传输助手 / 别人眼中的 Jack）是只读名片：
    // 不给私聊、不给删除、不给改词条 —— 它们固定待在「系统」组里。
    const isSystemContact = !!(friendRow && friendRow.is_system);
    $('#profile-title').textContent = isMe ? t('profile_title') : user.username;
    const online = isOnline(user.id);
    // 词条（分类）：好友之间可以自己定，选完之后同类的好友在列表里自动归到一块。
    const curTag = friendRow ? friendRow.tag : null;
    const tagBlock = (isFriend && !isSystemContact) ? `
      <div class="profile-tags">
        <div class="profile-tags-label">${t('tag_pick')}</div>
        <div class="profile-tags-row" id="profile-tag-row">
          ${friendTagChoices().map(tg =>
            `<button type="button" class="tag-pick${curTag === tg ? ' on' : ''}" data-tag="${escapeHtml(tg)}">${escapeHtml(tagLabel(tg))}</button>`).join('')}
          <button type="button" class="tag-pick tag-clear${!curTag ? ' on' : ''}" data-tag="">${t('tag_auto')}</button>
          <input id="profile-tag-input" class="tag-input" type="text" maxlength="12" placeholder="${t('tag_custom_ph')}" />
        </div>
      </div>` : '';
    $('#profile-body').innerHTML = `<div class="profile-head">
      <div class="avatar lg" style="${avatarBgOf(user)}">${avatarInner(user, 64)}</div>
      <div class="name">${escapeHtml(user.username)} ${online ? `<span style="font-size:11px;color:#15803d;background:rgba(52,199,89,0.14);padding:2px 7px;border-radius:6px;border:1px solid rgba(52,199,89,0.30);font-weight:600;">${t('online')}</span>` : ''}</div>
      <div class="bio">${escapeHtml(user.bio || t('profile_bio_empty'))}</div>
      <div class="profile-actions">
        ${isMe ? `<button class="btn btn-primary btn-sm" id="btn-edit-profile">${t('btn_edit')}</button>
                 <button class="btn btn-danger btn-sm" id="btn-profile-logout">${t('btn_logout')}</button>`
                : (allowAdd && !isFriend
                    ? `<button class="btn btn-primary btn-sm" id="btn-add-friend">+ ${t('add_friend')}</button>`
                    : (isSystemContact ? '' : `<button class="btn btn-primary btn-sm" id="btn-msg-friend">${t('btn_msg')}</button>`))}
        ${(isFriend && !isSystemContact) ? `<button class="btn btn-danger btn-sm" id="btn-remove-friend">${t('remove_friend')}</button>` : ''}
      </div>
      ${tagBlock}</div>`;
    if (isMe) {
      $('#btn-edit-profile')?.addEventListener('click', openProfileEdit);
      $('#btn-profile-logout')?.addEventListener('click', () => {
        if (confirm(t('confirm_logout'))) { closeModal('modal-profile'); logout(); }
      });
    }
    else {
      $('#btn-msg-friend')?.addEventListener('click', () => { closeModal('modal-profile'); openChat('user', user.id, user.username, 0); });
      const addBtn = $('#btn-add-friend');
      if (addBtn) addBtn.addEventListener('click', async () => {
        const r = await doAddFriend(user.id, user.username, addBtn);
        if (!r) return;                       // doAddFriend already reported the error
        addBtn.textContent = r.autoAccepted ? t('now_friends') : t('request_sent_check');
        addBtn.disabled = true;
        if (r.autoAccepted) setTimeout(() => closeModal('modal-profile'), 900);
      });
      // 词条按钮：点一下就存，同类好友在列表里自动并到同一块。
      const saveTag = async (tag) => {
        try {
          const r = await api('/friends/' + user.id + '/tag', { method: 'PUT', body: { tag } });
          const saved = r.tag || '';
          const f = state.friends.find(x => Number(x.id) === Number(user.id));
          if (f) f.tag = saved;
          else state.friends.push({ id: user.id, username: user.username, tag: saved });
          // 选中的那个要马上变色 —— 不然点了跟没点一样。
          $$('#profile-tag-row .tag-pick').forEach(b => {
            b.classList.toggle('on', b.dataset.tag === saved);
          });
          renderChats();
          toast(t('tag_saved'));
        } catch (e) {
          toast(e.message || 'failed');
        }
      };
      $('#profile-tag-row')?.addEventListener('click', (e) => {
        const b = e.target.closest('.tag-pick');
        if (!b) return;
        saveTag(b.dataset.tag || '');
      });
      const tagInput = $('#profile-tag-input');
      if (tagInput) {
        tagInput.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          const v = tagInput.value.trim();
          if (!v) return;
          tagInput.value = '';
          saveTag(v);
        });
      }
      const rmBtn = $('#btn-remove-friend');
      if (rmBtn) rmBtn.addEventListener('click', async () => {
        const ok = await askConfirm({
          title: t('remove_friend'),
          message: t('confirm_remove_friend', user.username),
          okText: t('remove_friend'),
        });
        if (!ok) return;
        rmBtn.disabled = true;
        try {
          await api('/friends/' + user.id, { method: 'DELETE' });
          closeModal('modal-profile');
          state.friends = state.friends.filter(f => Number(f.id) !== Number(user.id));
          state.conversations = state.conversations.filter(
            c => !(c.type === 'user' && (Number(c.id) === Number(user.id) || Number(c.id) === Number(state.user.id)))
          );
          if (state.currentChat && state.currentChat.type === 'user' && Number(state.currentChat.id) === Number(user.id)) {
            state.currentChat = null;
            delete state.messagesByConv[convKey('user', user.id)];
          }
          renderAll();
          toast(t('friend_removed', user.username));
        } catch (e) {
          rmBtn.disabled = false;
          toast(e.message || t('delete_failed'));
        }
      });
    }
    openModal('modal-profile');
  }
  // Resolve a user id into a user object. Works for people who are not
  // friends yet (e.g. another member of a group): friends first, then
  // the people in the current conversation, then the API.
  async function resolveUser(uid) {
    uid = Number(uid);
    let u = state.friends.find(f => Number(f.id) === uid)
         || state.groups.find(g => Number(g.id) === uid);
    // Also try to resolve from the currently loaded message list.
    if (!u) {
      const key = state.currentChat && convKey(state.currentChat.type, state.currentChat.id);
      const arr = (key && state.messagesByConv[key]) || [];
      for (const m of arr) {
        if (Number(m.sender_id) === uid) {
          u = { id: uid, username: m.sender_username, avatar_color: null };
          break;
        }
      }
    }
    if (!u) {
      // Last resort: hit the API.
      try {
        const r = await api('/users/by-id/' + uid);
        u = r.user;
      } catch (_) {}
    }
    return u || null;
  }
  // Open someone's profile by id — works for people who are not friends yet
  // (e.g. another member of a group). Shows a "加好友" button when appropriate.
  async function openUserProfileById(uid) {
    const u = await resolveUser(uid);
    if (!u) { toast(t('user_not_found')); return; }
    openProfileModal(u, { allowAdd: true });
  }

  // ============================================================
  // Avatar action menu (头像二级菜单)
  // ------------------------------------------------------------
  // ONE menu, opened from EVERY user avatar in the app: the
  // conversation list, the search dropdown, the group member list,
  // the group join-request inbox, the chat header and every message
  // bubble.  "加好友" is therefore reachable from wherever you can
  // see a face — no need to hunt for the magnifying glass first.
  // ============================================================
  let _userMenuEl = null;
  function closeUserMenu() {
    if (_userMenuEl) { _userMenuEl.remove(); _userMenuEl = null; }
    document.removeEventListener('click', _userMenuOutside, true);
    document.removeEventListener('keydown', _userMenuEsc, true);
    window.removeEventListener('resize', closeUserMenu);
  }
  function _userMenuOutside(e) {
    if (_userMenuEl && !_userMenuEl.contains(e.target)) closeUserMenu();
  }
  function _userMenuEsc(e) { if (e.key === 'Escape') closeUserMenu(); }

  // Keep the menu on screen — flip it above the avatar when there is
  // not enough room below, and clamp it to the viewport both ways.
  function positionUserMenu(menu, anchor) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const M = 10;
    // A avatar that sits near the bottom of a scrollable modal would
    // push the menu off-screen, so bring it into view first.
    try { anchor.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
    const r = anchor.getBoundingClientRect();
    const mw = menu.offsetWidth || 190;
    const mh = menu.offsetHeight || 155;
    let top = r.bottom + M;
    if (top + mh > vh - M) {
      const above = r.top - mh - M;
      // No room above either -> pin it to the bottom of the viewport.
      top = above >= M ? above : Math.max(M, vh - mh - M);
    }
    let left = r.left + r.width / 2 - mw / 2;
    left = Math.max(M, Math.min(left, vw - mw - M));
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  }

  // Send the friend request. Shared by the menu and the profile modal.
  async function doAddFriend(uid, name, btn) {
    if (btn) { btn.disabled = true; }
    const orig = btn ? btn.textContent : '';
    if (btn) btn.textContent = t('sending');
    try {
      const r = await api('/friend/request/' + uid, { method: 'POST', body: {} });
      if (btn) btn.textContent = '✓';
      // Close the menu and confirm RIGHT AWAY. The list refresh below
      // can take a beat (it re-runs the conversation query), and a menu
      // that stays open for a second after the request went through
      // reads as "nothing happened".
      closeUserMenu();
      toast(r.autoAccepted
        ? t('added_name', name)
        : t('friend_request_sent_to', name));
      // Refresh the lists in the background — a failure here must not
      // turn a successful request into an error message.
      try {
        await refreshFriends();
        await refreshConversations();
        renderAll();
      } catch (e) { console.warn('[VVeChat] refresh after add friend failed:', e); }
      return r;
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = orig; }
      toast(e.message || t('add_failed'));
      return null;
    }
  }

  async function openUserActionMenu(uid, anchor) {
    uid = Number(uid);
    if (!Number.isFinite(uid) || !state.user) return;
    if (uid === Number(state.user.id)) return;   // your own face needs no menu
    closeUserMenu();
    const u = await resolveUser(uid);
    if (!u) { toast(t('user_not_found')); return; }
    const isFriend = state.friends.some(f => Number(f.id) === uid);
    const online = isOnline(uid);
    const bg = avatarBgOf(u);
    const menu = document.createElement('div');
    menu.id = 'user-action-menu';
    menu.className = 'user-menu';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <div class="user-menu-head">
        <div class="avatar sm"${bg ? ` style="${bg}"` : ''}>${avatarInner(u)}</div>
        <div class="um-meta">
          <div class="um-name">${escapeHtml(u.username)}</div>
          <div class="um-sub">${online
            ? (lang === 'en' ? 'Online' : '在线')
            : (lang === 'en' ? 'Offline' : '离线')}</div>
        </div>
      </div>
      <div class="user-menu-items">
        <button type="button" class="user-menu-item" data-act="profile">${lang === 'en' ? 'View profile' : '查看资料'}</button>
        ${isFriend
          ? `<button type="button" class="user-menu-item" data-act="msg">${lang === 'en' ? 'Send message' : '发消息'}</button>`
          : `<button type="button" class="user-menu-item user-menu-primary" data-act="add">${lang === 'en' ? '+ Add friend' : '＋ 添加好友'}</button>`}
        ${isFriend
          ? `<button type="button" class="user-menu-item user-menu-danger" data-act="remove">${lang === 'en' ? 'Remove friend' : '删除好友'}</button>`
          : ''}
      </div>`;
    document.body.appendChild(menu);
    _userMenuEl = menu;
    positionUserMenu(menu, anchor);
    menu.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === 'profile') { closeUserMenu(); openProfileModal(u, { allowAdd: true }); }
      else if (act === 'add') { await doAddFriend(uid, u.username, btn); }
      else if (act === 'msg') { closeUserMenu(); openChat('user', uid, u.username, 0); }
      else if (act === 'remove') {
        closeUserMenu();
        openProfileModal(u, { allowAdd: true });
      }
    });
    // Dismiss on outside click / Escape / resize. Registered on the next
    // tick so the click that opened the menu does not close it again.
    setTimeout(() => {
      document.addEventListener('click', _userMenuOutside, true);
      document.addEventListener('keydown', _userMenuEsc, true);
      window.addEventListener('resize', closeUserMenu);
    }, 0);
  }

  // ---- Add member to a group (owner / Jack) ----
  // The owner's inbox: people who asked to join this group.
  async function openGroupRequestsModal(g) {
    const gid = g.id;
    const mask = document.createElement('div');
    mask.className = 'modal';
    mask.innerHTML = `
      <div class="modal-mask"></div>
      <div class="modal-card">
        <div class="modal-head">
          <h3>${t('join_requests')} · ${escapeHtml(g.name || '')}</h3>
          <button class="icon-btn icon-btn-sm" data-x="0">×</button>
        </div>
        <div class="modal-body">
          <div id="gr-list" style="max-height:320px;overflow-y:auto;">
            <div class="empty-hint"><p>${t('loading')}</p></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(mask);
    const close = () => mask.remove();
    mask.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]') || e.target.classList.contains('modal-mask')) close();
    });
    const list = mask.querySelector('#gr-list');
    const load = async () => {
      try {
        const r = await api(`/groups/${gid}/requests`);
        const reqs = r.requests || [];
        if (!reqs.length) {
          list.innerHTML = `<div class="empty-hint"><p>${t('no_requests_yet')}</p></div>`;
          return;
        }
        list.innerHTML = '';
        for (const q of reqs) {
          const row = document.createElement('div');
          row.className = 'settings-row';
          row.innerHTML = `<div class="avatar sm" style="${avatarBgOf(q)}" data-user-avatar="${q.user_id}">${avatarInner(q)}</div>
            <div class="settings-label">${escapeHtml(q.username)}${q.message ? `<div style="font-size:11px;color:var(--muted);font-weight:400;margin-top:2px;">${escapeHtml(q.message)}</div>` : ''}</div>
            <div class="settings-trailing">
              <span class="settings-action" data-ok="${q.id}" style="color:#10b981;">${lang === 'en' ? 'Accept' : '同意'}</span>
              <span class="settings-action" data-no="${q.id}" style="color:#ef4444;margin-left:10px;">${lang === 'en' ? 'Decline' : '拒绝'}</span>
            </div>`;
          const decide = async (id, accept) => {
            try {
              await api(`/groups/${gid}/requests/${id}`, { method: 'POST', body: { accept } });
              toast(accept ? (lang === 'en' ? 'Added' : '已加入群聊') : (lang === 'en' ? 'Declined' : '已拒绝'));
              if (state.pendingGroupRequests) delete state.pendingGroupRequests[gid];
              renderGroupRequestBadge();
              load();
              refreshGroups();
            } catch (e) { toast(e.message); }
          };
          row.querySelector('[data-ok]').addEventListener('click', () => decide(q.id, true));
          row.querySelector('[data-no]').addEventListener('click', () => decide(q.id, false));
          list.appendChild(row);
        }
      } catch (e) {
        list.innerHTML = `<div class="empty-hint"><p>${escapeHtml(e.message || '')}</p></div>`;
      }
    };
    load();
  }

  async function openAddMemberModal(g) {
    const gid = g.id;
    const mask = document.createElement('div');
    mask.className = 'modal';
    mask.innerHTML = `
      <div class="modal-mask"></div>
      <div class="modal-card">
        <div class="modal-head">
          <h3>${t('add_member_to', escapeHtml(g.name || ''))}</h3>
          <button class="icon-btn icon-btn-sm" data-x="0">×</button>
        </div>
        <div class="modal-body">
          <input id="am-q" class="input" type="text" placeholder="${t('search_username_ph')}" autocomplete="off" />
          <div id="am-results" style="margin-top:12px;max-height:300px;overflow-y:auto;">
            <div class="empty-hint"><p>${t('loading')}</p></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(mask);
    const close = () => mask.remove();
    mask.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]') || e.target.classList.contains('modal-mask')) close();
    });

    const results = mask.querySelector('#am-results');
    const load = async (q) => {
      try {
        const r = await api(`/groups/${gid}/candidates` + (q ? `?q=${encodeURIComponent(q)}` : ''));
        const list = r.candidates || [];
        if (!list.length) {
          results.innerHTML = `<div class="empty-hint"><p>${q ? t('no_matching_user') : t('all_users_in_group')}</p></div>`;
          return;
        }
        results.innerHTML = '';
        for (const u of list) {
          const row = document.createElement('div');
          row.className = 'settings-row';
          row.innerHTML = `<div class="avatar sm" style="${avatarBgOf(u)}" data-user-avatar="${u.id}">${avatarInner(u, 18)}</div>
            <div class="settings-label">${escapeHtml(u.username)}</div>
            <div class="settings-trailing"><span class="settings-action" data-add="${u.id}">${t('add_member_verb')}</span></div>`;
          const btn = row.querySelector('[data-add]');
          btn.addEventListener('click', async () => {
            btn.disabled = true;
            btn.textContent = '…';
            try {
              await api(`/groups/${gid}/members`, { method: 'POST', body: { memberId: u.id } });
              btn.textContent = t('added_check');
              btn.style.color = '#10b981';
              toast(t('added_name', u.username));
              refreshGroups();
              setTimeout(close, 700);
            } catch (e) {
              btn.disabled = false;
              btn.textContent = t('add_member_verb');
              toast(e.message || t('add_failed'));
            }
          });
          results.appendChild(row);
        }
      } catch (e) {
        results.innerHTML = `<div class="empty-hint"><p>${escapeHtml(e.message || t('load_failed'))}</p></div>`;
      }
    };
    load('');
    let t = null;
    mask.querySelector('#am-q').addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => load(e.target.value.trim()), 220);
    });
  }

  function openProfileEdit() {
    const current = state.user.avatar_color || '#5eead4';
    const initial = state.user.username.charAt(0).toUpperCase();
    // Avatar color is set at registration and is not user-editable.
    const previewStyle = `background:linear-gradient(135deg, ${current}, ${shade(current, -25)});`;
    const curEmoji = state.user.avatar_emoji || '';
    const previewInner = curEmoji
      ? `<span class="avatar-emoji">${escapeHtml(curEmoji)}</span>`
      : escapeHtml(initials(state.user.username));
    $('#profile-body').innerHTML = `<form id="form-edit-profile">
      <div class="profile-head">
        <div class="avatar lg" id="edit-avatar-preview" style="${previewStyle}">${previewInner}</div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-edit-avatar" data-i18n="btn_change_avatar">${lang === 'zh' ? '更换头像' : 'Change avatar'}</button>
      </div>

      <label class="field"><span class="field-label" data-i18n="profile_username">${t('profile_username')}</span><input id="edit-username" type="text" value="${escapeHtml(state.user.username)}" maxlength="24" /></label>
      <label class="field"><span class="field-label" data-i18n="profile_bio">${t('profile_bio')}</span><textarea id="edit-bio" rows="3" maxlength="200" placeholder="${t('profile_bio_ph')}" data-i18n-ph="profile_bio_ph">${escapeHtml(state.user.bio || '')}</textarea></label>
      <div class="modal-msg" id="edit-profile-msg"></div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-close="modal-profile" data-i18n="cancel">${t('cancel')}</button>
        <button type="submit" class="btn btn-primary" data-i18n="btn_save">${t('btn_save')}</button>
      </div></form>`;

    // 头像:表情或照片,都用统一的选择器。
    let pickedEmoji = curEmoji;
    let pickedImg = state.user.avatar || '';
    const preview = $('#edit-avatar-preview');
    const paint = () => {
      if (!preview) return;
      preview.style.background = pickedImg ? 'transparent' : previewStyle;
      preview.innerHTML = pickedImg
        ? `<img class="avatar-img" src="${escapeHtml(pickedImg)}" alt=""/>`
        : (pickedEmoji
          ? `<span class="avatar-emoji">${escapeHtml(pickedEmoji)}</span>`
          : escapeHtml(initials(state.user.username)));
    };
    const btnAv = $('#btn-edit-avatar');
    if (btnAv) btnAv.addEventListener('click', () => openAvatarPicker(
      { emoji: pickedEmoji, img: pickedImg },
      (v) => { pickedEmoji = v.emoji; pickedImg = v.img; paint(); }
    ));

    $('#form-edit-profile').addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#edit-profile-msg'); msg.classList.remove('ok'); msg.textContent = '';
      const username = $('#edit-username').value.trim();
      const bio = $('#edit-bio').value.trim();
      try {
        const r = await api('/me', { method: 'PUT', body: {
          username, bio,
          avatar_emoji: pickedEmoji || null,
          avatar: pickedImg || null,
        } });
        Object.assign(state.user, r.user);
        localStorage.setItem('vve:user', JSON.stringify(state.user));
        renderTopbarAvatar();
        renderSideMe();
        // The emoji shows up in every message row and in the friend list,
        // so those need repainting too.
        renderChats();
        renderMessages();
        msg.classList.add('ok'); msg.textContent = t('profile_saved');
        setTimeout(() => { closeModal('modal-profile'); openProfileModal(state.user); }, 600);
      } catch (err) { msg.textContent = err.message; }
    });
  }

  // NOTE: openCreateGroup() / openJoinGroup() used to live here. They were
  // dead code after the user-created-group feature was removed — the modals
  // they opened (modal-create-group, modal-join-group) no longer exist in
  // the HTML, so calling either one would have thrown on a null element.
  // Both are now deleted.
  // NOTE: searchGroups() / renderJoinGroupResults() were dead code after
  // the user-created-group feature was removed. They wrote into
  // #join-group-results and called /groups/search + /groups/:id/join —
  // none of which exist any more.

  // ============================================================
  // 朋友圈(日常)—— 微信那套:封面 + 一条条动态,能赞能评论。
  // ============================================================
  const MOMENT = { items: [], imgs: [], editingId: null, skipDraftAsk: false };

  // ------------------------------------------------------------
  // 朋友圈封面
  // ------------------------------------------------------------
  // 两种来源:官方配色图(assets/covers/cov-0X.jpg) 或 用户自己上传的照片。
  // 官方图是静态资源,直接给 URL;照片存在服务端,给的是 data URL。
  // color = 封面的主色，用来给整个日常页面上一层同色的雾。
  // 官方图是固定的，主色直接写死；用户自己传的那张要现采样（见 extractCoverColor）。
  const COVER_PRESETS = [
    { id: 'cov-01', url: '/assets/covers/cover-01-midnight.jpg', color: '#19386e' },
    { id: 'cov-02', url: '/assets/covers/cover-02-sunset.jpg', color: '#75395a' },
    { id: 'cov-03', url: '/assets/covers/cover-03-mint.jpg', color: '#226866' },
    { id: 'cov-04', url: '/assets/covers/cover-04-graphite.jpg', color: '#454c5a' },
    { id: 'cov-05', url: '/assets/covers/cover-05-aurora.jpg', color: '#503a76' },
    { id: 'cov-06', url: '/assets/covers/cover-06-sky.jpg', color: '#486484' },
  ];
  const COVER = { cover_id: '', photo: '', picked: '', color: '' };

  // 用户没选过封面 ⇒ 从官方图里替他挑一张当默认,别留一块灰渐变。
  // 用 user id 当种子:同一个人每次进来都是同一张(不会一刷新就换),
  // 不同的人又各不相同。
  function defaultCoverId() {
    const uid = String((state.user && state.user.id) || '');
    let h = 0;
    for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0;
    return COVER_PRESETS[h % COVER_PRESETS.length].id;
  }

  // 从图片里取主色 —— 缩成 16x16 采样，取出现最多的那一档的均值。
  // 不取「平均色」是因为那样会被大片高光/暗角带偏。
  function extractCoverColor(src, cb) {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      try {
        const N = 16;
        const c = document.createElement('canvas');
        c.width = N; c.height = N;
        const ctx = c.getContext('2d');
        ctx.drawImage(im, 0, 0, N, N);
        const d = ctx.getImageData(0, 0, N, N).data;
        const buckets = {};
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const k = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
          (buckets[k] = buckets[k] || []).push([r, g, b]);
        }
        let best = null, bestN = 0;
        for (const k in buckets) if (buckets[k].length > bestN) { bestN = buckets[k].length; best = buckets[k]; }
        if (!best || !best.length) return cb('');
        let r = 0, g = 0, b = 0;
        for (const p of best) { r += p[0]; g += p[1]; b += p[2]; }
        r = Math.round(r / best.length); g = Math.round(g / best.length); b = Math.round(b / best.length);
        const hex = (n) => ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2);
        cb('#' + hex(r) + hex(g) + hex(b));
      } catch (_) { cb(''); }
    };
    im.onerror = () => cb('');
    im.src = src;
  }

  // 把封面主色铺到整个日常页面：玻璃层染上同色，糊一层薄雾。
  // 颜色很淡 —— 要的是「页面跟着封面走」，不是「页面被封面染色」。
  // rgba 在 JS 里算好再写进 CSS 变量（不用 color-mix，旧 Safari 不认）。
  function applyCoverTint(color) {
    const view = $('#moment-view');
    if (!view) return;
    COVER.color = color || '';
    if (!color) {
      view.classList.remove('tinted');
      return;
    }
    const m = /^#?([0-9a-f]{6})$/i.exec(color);
    if (!m) { view.classList.remove('tinted'); return; }
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const rgba = (a) => 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
    view.style.setProperty('--cover-tint', color);
    view.style.setProperty('--cover-tint-a', rgba(0.22));  // 页面底
    view.style.setProperty('--cover-tint-b', rgba(0.07));  // 动态卡片
    view.style.setProperty('--cover-tint-c', rgba(0.13));  // 选中态
    view.style.setProperty('--cover-tint-d', rgba(0.20));  // 描边
    view.classList.add('tinted');
  }

  function applyCover() {
    const img = $('#moment-cover-img');
    if (!img) return;
    let src = '';
    let preset = null;
    if (COVER.photo) src = COVER.photo;
    else if (COVER.cover_id) {
      preset = COVER_PRESETS.find(x => x.id === COVER.cover_id);
      if (preset) src = preset.url;
    }
    if (!src) { img.classList.add('hidden'); applyCoverTint(''); return; }
    // 同一个 src 不重复赋值 —— 重新赋一次会让浏览器把整张图再解码一遍，
    // 自传封面（几 MB 的 data URL）特别明显。
    if (img.dataset.src !== src) { img.dataset.src = src; img.src = src; }
    img.classList.remove('hidden');
    // 官方图主色写死；用户自己传的那张要现采样。
    if (preset) {
      applyCoverTint(preset.color);
    } else if (COVER.photo) {
      const key = 'color:' + COVER.photo.length + ':' + COVER.photo.slice(-24);
      if (COVER.tintKey === key && COVER.color) return;
      COVER.tintKey = key;
      extractCoverColor(COVER.photo, (c) => applyCoverTint(c));
    }
  }

  async function loadCover() {
    try {
      const r = await api('/me/cover');
      COVER.cover_id = r.cover_id || '';
      COVER.photo = r.photo || '';
    } catch (_) { /* 没封面就用默认渐变 */ }
    // 没选过 ⇒ 随机(按 user id 定种子)给一张官方封面。只是显示,没落库,
    // 用户一旦自己挑了,存的就是他挑的那张。
    if (!COVER.cover_id && !COVER.photo) COVER.cover_id = defaultCoverId();
    applyCover();
  }

  function renderCoverGrid() {
    const grid = $('#cover-grid');
    if (!grid) return;
    grid.innerHTML = COVER_PRESETS.map(p => `
      <button type="button" class="cover-item${(COVER.picked || COVER.cover_id) === p.id ? ' on' : ''}" data-id="${p.id}">
        <img src="${escapeHtml(p.url)}" alt="" loading="lazy" />
        <span class="cover-item-tag">${escapeHtml(p.id.replace('cov-', '#'))}</span>
      </button>`).join('');
  }

  function openCoverPicker() {
    COVER.picked = COVER.cover_id;
    renderCoverGrid();
    openModal('modal-cover-picker');
  }

  async function saveCover(coverId, photo, opts) {
    opts = opts || {};
    try {
      await api('/me/cover', { method: 'PUT', body: { cover_id: coverId || '', photo: photo || '' } });
      COVER.cover_id = coverId || '';
      COVER.photo = photo || '';
      applyCover();
      if (!opts.silent) closeModal('modal-cover-picker');
      toast(t('cover_saved'));
    } catch (e) {
      toast(e.message || t('op_failed'));
    }
  }

  function bindCover() {
    const btn = $('#btn-cover-pick');
    if (btn) btn.addEventListener('click', openCoverPicker);
    const grid = $('#cover-grid');
    if (grid) grid.addEventListener('click', (e) => {
      const item = e.target.closest('.cover-item');
      if (!item) return;
      const pick = item.dataset.id;
      COVER.picked = pick;
      // 先本地换上 —— 点一下就该立刻看到新封面，不该等一次网络往返。
      COVER.cover_id = pick;
      COVER.photo = '';
      applyCover();
      renderCoverGrid();
      saveCover(pick, '', { silent: true });
    });
    // 预载 6 张官方图 —— 点的时候就不用现解码了。
    COVER_PRESETS.forEach(p => { const im = new Image(); im.src = p.url; });
    const file = $('#cover-file');
    if (file) file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      // 封面是横的,压成 1600 宽的横图,免得 base64 太大。
      shrinkToCover(f, (url) => {
        if (!url) return;
        saveCover('', url);
      });
    });
  }

  // 封面照片:按 16:9 裁一下,再压到 1600 宽。
  function shrinkToCover(file, cb) {
    if (!file.type.startsWith('image/')) { toast(t('toast_img_only')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const W = 1600, H = 900;
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const ctx = c.getContext('2d');
        // cover 裁法:铺满,超出的部分切掉。
        const scale = Math.max(W / img.width, H / img.height);
        const dw = img.width * scale, dh = img.height * scale;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        try { cb(c.toDataURL('image/jpeg', 0.82)); } catch (_) { cb(reader.result); }
      };
      img.onerror = () => cb(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // 发布进度条
  function momentProgress(on) {
    const box = $('#moment-progress');
    if (!box) return;
    box.classList.toggle('hidden', !on);
    box.classList.remove('err');
    if (on) momentProgressSet(0);
  }
  function momentProgressSet(p) {
    const fill = $('#moment-progress-fill');
    const txt = $('#moment-progress-text');
    if (fill) fill.style.width = p + '%';
    if (txt) txt.textContent = p >= 100 ? t('moment_publish_done') : t('moment_publishing') + ' ' + p + '%';
  }
  function momentDirty() {
    const text = (($('#moment-text') || {}).value || '').trim();
    return !!(text || MOMENT.imgs.length);
  }
  // 「删除后自动保存为草稿」弹窗:第一行黑体大字,第二行灰色小字,底下「要 / 不必了」。
  function askMomentDraft() {
    return new Promise((resolve) => {
      const mask = document.createElement('div');
      mask.className = 'ask-confirm';
      mask.innerHTML = `
        <div class="ask-confirm-mask"></div>
        <div class="modal-card ask-confirm-card moment-draft-card">
          <div class="moment-draft-body">
            <div class="moment-draft-title">${escapeHtml(t('moment_draft_title'))}</div>
            <div class="moment-draft-sub">${escapeHtml(t('moment_draft_sub'))}</div>
          </div>
          <div class="modal-actions moment-draft-actions">
            <button class="btn btn-primary" data-x="yes" style="flex:1">${escapeHtml(t('moment_draft_yes'))}</button>
            <button class="btn btn-ghost" data-x="no" style="flex:1">${escapeHtml(t('moment_draft_no'))}</button>
          </div>
        </div>`;
      document.body.appendChild(mask);
      let closed = false;
      const done = (v) => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey);
        mask.remove();
        resolve(v);
      };
      const onKey = (e) => { if (e.key === 'Escape') done(null); };
      document.addEventListener('keydown', onKey);
      mask.addEventListener('click', (e) => {
        const b = e.target.closest('[data-x]');
        if (b) return done(b.dataset.x === 'yes' ? 'yes' : 'no');
        if (e.target.classList.contains('ask-confirm-mask')) done(null);
      });
    });
  }
  // 存成草稿:只有自己看得到,下次打开还能接着改。
  async function saveMomentDraft() {
    const text = ($('#moment-text') || {}).value || '';
    momentProgress(true);
    try {
      const body = { content: text, images: MOMENT.imgs, status: 'draft' };
      if (MOMENT.editingId) await apiWithProgress('/moments/' + MOMENT.editingId, { method: 'PATCH', body }, momentProgressSet);
      else await apiWithProgress('/moments', { method: 'POST', body }, momentProgressSet);
      await loadMoments();
    } catch (e) {
      toast(e.message);
    } finally { momentProgress(false); }
  }

  function openMoments() {
    const mv = $('#moment-view');
    if (!mv) return;
    // AI 面板和聊天区先让位,朋友圈占右边这块主显示区。
    $('#ai-view')?.classList.remove('open');
    $('#ai-view')?.classList.add('hidden');
    $('#chat-window')?.classList.add('hidden');
    $('#chat-empty')?.classList.add('hidden');
    mv.classList.remove('hidden');
    if (state.user) {
      const nameEl = $('#moment-cover-name');
      if (nameEl) nameEl.textContent = state.user.username;
      const av = $('#moment-cover-avatar');
      if (av) { av.innerHTML = avatarInner(state.user, 64); av.style.background = avatarBgOf(state.user); }
    }
    loadMoments();
    loadCover();
  }
  // ============================================================
  // WebHub —— 大家分享的网站
  // ------------------------------------------------------------
  // 这一块不用三栏式布局：左边那栏列表收起来，
  // 侧边栏（rail）+ 主显示区。卡片是 1:1 的大圆角方块，一行四个。
  // 官方那几条的头像位直接写「VVeChat官方」，不画头像。
  // ============================================================
  // 发布时选的图（data URL），第一张是封面。
  let _webhubShots = [];
  let _webhubSel = 0;            // 现在选中的那张（待定封面）
  const WEBHUB_MAX_SHOTS = 9;

  async function loadWebHub() {
    // 本地先开：缓存里有什么先显示什么 —— 服务器才是权威，缓存只管秒开。
    if (!WEBHUB.items.length) {
      const cached = await whAll('items');
      if (cached.length) { WEBHUB.items = cached; renderWebHub(); }
    }
    try {
      const r = await api('/webhub');
      WEBHUB.items = r.items || [];
      renderWebHub();
      whCacheItems(WEBHUB.items);   // 后台存一份到本地（服务器清库也不怕）
    } catch (e) {
      console.error('[VVeChat] webhub failed:', e && e.message);
    }
  }

  // 发布者后面自动跟的红色小字「制作」。
  function webHubMade() {
    return '<span class="webhub-made">' + escapeHtml(t('webhub_made')) + '</span>';
  }

  // 官方徽标 —— GitHub 那种低调的小标签（浅灰底 + 描边）。
  function webHubBadge(item) {
    if (item.official || (item.user && item.user.username === 'Jack')) {
      return '<span class="webhub-official">' + escapeHtml(t('webhub_official')) + '</span>';
    }
    return '';
  }

  // 发布者：头像 + 名字，后面跟着红色小字「制作」。
  function webHubAuthor(item) {
    const u = item.user || {};
    return '<span class="webhub-author"><span class="avatar sm">' + avatarInner(u, 20) +
      '</span>' + escapeHtml(u.username || '') + '</span>' + webHubMade();
  }

  // 一条条目的图集 —— 没有 shots 就退回到封面那一张。
  function webHubShotsOf(item) {
    const s = item && Array.isArray(item.shots) ? item.shots : [];
    return s.length ? s : (item && item.cover ? [item.cover] : []);
  }

  // 能不能改这条的图集 —— 只有作者自己（管理员也行）。
  // 这是权限的边界：别人只能看。
  function webHubCanEdit(item) {
    if (!item || !item.user) return false;
    if (Number(item.user.id) === Number(state.user && state.user.id)) return true;
    return isJack();
  }

  // 日期：GitHub 那种灰色小字。
  function webHubDay(ts) {
    if (!ts) return '';
    const d = new Date(Number(ts));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // JackyBot 的头像 —— 翻译条上那个小人。
  function jbAvatarHtml() {
    const bot = (state.friends || []).find(u => u && u.username === 'Jacky Bot') ||
      { username: 'Jacky Bot', avatar_emoji: '🤖', avatar_color: '#4fd1c5' };
    return '<span class="avatar sm">' + avatarInner(bot, 20) + '</span>';
  }

  // 英文界面下，公开内容下面挂一条「Translate by JackyBot」。
  // 灰色荧光笔标注的字条 + JackyBot 头像 —— 点一下，服务端就翻。
  // 原文有中文才挂；中文界面下不挂（原文本来就是中文）。
  function attachTranslateBar(el, text, onTranslated) {
    if (!el) return;
    const src = String(text || '').trim();
    if (lang !== 'en' || !src || !/[\u4e00-\u9fa5]/.test(src)) return;
    if (el.parentNode && el.parentNode.querySelector('.jb-translate')) return;
    const bar = document.createElement('div');
    bar.className = 'jb-translate';
    bar.innerHTML = jbAvatarHtml() +
      '<span class="jb-translate-label">' + escapeHtml(t('translate_by_jackybot')) + '</span>';
    let original = null;
    bar.addEventListener('click', async (e) => {
      // 翻译条是在列表行里面的 —— 不拦住冒泡的话，
      // 点一下翻译条会连带把条目点开、详情层弹出来。
      e.stopPropagation();
      e.preventDefault();
      const label = bar.querySelector('.jb-translate-label');
      if (bar.dataset.done === '1') {
        // 再点一下 —— 换回原文。
        if (original !== null && onTranslated) onTranslated(original);
        bar.dataset.done = '0';
        label.textContent = t('translate_by_jackybot');
        return;
      }
      if (bar.dataset.busy === '1') return;
      bar.dataset.busy = '1';
      label.textContent = t('translate_working');
      try {
        // 服务端先翻（一次翻译全员复用）。
        const res = await fetch(API_BASE + '/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + state.token },
          body: JSON.stringify({ text: src })
        });
        const j = await res.json().catch(() => null);
        let en = (res.ok && j && j.text) ? j.text : '';
        // 服务端的公共翻译源被限流（额度按出口 IP 算，机房 IP 常年撞墙）——
        // 改用用户自己的网络去问，跟 Jacky Bot 聊天是同一条路。
        if (!en && j && j.client_candidates) {
          en = await translateViaClient(j.client_candidates);
        }
        if (en) {
          original = el.innerHTML;
          if (onTranslated) onTranslated(en);
          else el.textContent = en;
          bar.dataset.done = '1';
          label.textContent = t('translate_show_en');
        } else {
          label.textContent = t('translate_failed');
        }
      } catch (_) {
        label.textContent = t('translate_failed');
      }
      bar.dataset.busy = '0';
    });
    el.parentNode.insertBefore(bar, el.nextSibling);
  }

  // 用用户自己的网络去问免密钥源 —— 跟 Jacky Bot 聊天走的是同一条路。
  // 服务端的公共翻译源被限流时，这是唯一还能翻的路。
  async function translateViaClient(candidates) {
    for (const c of candidates || []) {
      try {
        const out = await aiRelayFetch(c);
        const txt = String(out.text || '').trim()
          .replace(/^(翻译|译文|translation)\s*[:：]\s*/i, '')
          .replace(/^["'「『]|["'」』]$/g, '')
          .trim();
        if (txt && /[A-Za-z]/.test(txt)) return txt;
      } catch (_) {}
    }
    return '';
  }

  // 列表：方块网格 —— 桌面一行四个，手机一行三个。
  function renderWebHub() {
    const grid = $('#webhub-grid');
    if (!grid) return;
    if (!WEBHUB.items.length) {
      grid.innerHTML = '<div class="webhub-empty">' + escapeHtml(t('webhub_empty')) + '</div>';
      return;
    }
    grid.innerHTML = WEBHUB.items.map((it, i) => {
      const cover = it.cover
        ? '<img class="webhub-tile-img" src="' + escapeHtml(it.cover) + '" data-src="' + escapeHtml(it.cover) + '" alt="" loading="lazy" />'
        : '';
      // 整个方块是个链接 —— 点它是进详情层，右上角那个 ↗ 才真的跳去网站。
      return '<a class="webhub-tile" href="' + escapeHtml(it.url) + '" target="_blank" rel="noopener noreferrer" data-webhub-idx="' + i + '">' +
        '<span class="webhub-tile-cover">' + cover +
          '<span class="webhub-tile-badge">' + webHubBadge(it) + '</span>' +
          '<span class="webhub-tile-open" data-open="1" title="' + escapeHtml(t('webhub_open_site')) + '">↗</span>' +
        '</span>' +
        '<span class="webhub-tile-title">' + escapeHtml(it.title || it.url) + '</span>' +
        '<span class="webhub-tile-desc">' + escapeHtml(it.desc || '') + '</span>' +
        '<span class="webhub-tile-by">' + webHubAuthor(it) + '</span>' +
        '</a>';
    }).join('');
    // 英文界面下每条挂一条翻译条（标题 + 说明一起翻）。
    $$('.webhub-tile', grid).forEach((tile) => {
      const it = WEBHUB.items[Number(tile.dataset.webhubIdx)];
      if (!it) return;
      const titleEl = tile.querySelector('.webhub-tile-title');
      const descEl = tile.querySelector('.webhub-tile-desc');
      if (!titleEl || !descEl) return;
      attachTranslateBar(descEl, (it.title || '') + '\n' + (it.desc || ''), (en) => {
        // 译文整段放进说明里，标题保留产品名。
        titleEl.textContent = it.title || it.url;
        descEl.textContent = en;
      });
    });
    whPaintCovers(grid);
  }

  // 点方块 → 整屏展开（FLIP：从方块那个位置长出来）。
  function openWebHubDetail(item, fromRect) {
    const box = $('#webhub-detail');
    if (!box || !item) return;
    WEBHUB.detail = { item: item, idx: 0, rect: fromRect || null };
    const titleEl = $('#webhub-detail-title');
    if (titleEl) titleEl.textContent = item.title || item.url;
    const descEl = $('#webhub-detail-desc');
    if (descEl) descEl.textContent = item.desc || '';
    const more = $('#webhub-detail-more');
    if (more) {
      more.innerHTML = '';
      if (item.detail) {
        const p = document.createElement('p');
        p.textContent = item.detail;
        more.appendChild(p);
      }
    }
    const authorEl = $('#webhub-detail-author');
    if (authorEl) authorEl.innerHTML = webHubAuthor(item) + webHubBadge(item);
    const open = $('#webhub-detail-open');
    if (open) { open.href = item.url; open.textContent = t('webhub_open_site'); }
    paintWebHubGallery();
    paintWebHubComments();
    const cin = $('#webhub-comment-input');
    if (cin) cin.value = '';
    box.hidden = false;
    // FLIP：先把面板缩回方块那个位置，下一帧再放开 —— 看着就是从方块里长出来的。
    const panel = $('#webhub-detail-panel');
    if (panel && fromRect) {
      const pr = panel.getBoundingClientRect();
      const sc = pr.width ? fromRect.width / pr.width : 1;
      panel.style.transition = 'none';
      panel.style.transformOrigin = 'top left';
      panel.style.transform = 'translate(' + (fromRect.left - pr.left) + 'px,' + (fromRect.top - pr.top) + 'px) scale(' + sc + ')';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        panel.style.transition = '';
        panel.style.transform = '';
      }));
    }
    // 下一帧再上 .open —— 展开的动画要真的跑起来才有味道。
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('open')));
    if (more) attachTranslateBar(more, item.detail || '', (en) => { more.textContent = en; });
  }

  // 详情层里的图集：主图 + 左右箭头 + 缩略图条。
  function paintWebHubGallery() {
    const d = WEBHUB.detail;
    if (!d) return;
    const shots = webHubShotsOf(d.item);
    const media = $('#webhub-detail-media');
    const img = $('#webhub-detail-img');
    if (!shots.length) {
      if (media) media.classList.add('hidden');
    } else {
      if (media) media.classList.remove('hidden');
      if (img) { img.src = shots[d.idx]; img.alt = d.item.title || ''; }
    }
    const multi = shots.length > 1;
    const prev = $('#webhub-gallery-prev');
    const next = $('#webhub-gallery-next');
    if (prev) prev.classList.toggle('hidden', !multi);
    if (next) next.classList.toggle('hidden', !multi);
    const strip = $('#webhub-gallery-strip');
    if (strip) {
      const mine = webHubCanEdit(d.item);
      strip.innerHTML = shots.map((s, i) =>
        '<div class="webhub-shot' + (i === d.idx ? ' is-on' : '') + '" data-i="' + i + '">' +
          '<img src="' + escapeHtml(s) + '" alt="" />' +
          (mine
            ? '<button type="button" class="webhub-shot-x" data-del="' + i + '" aria-label="' + escapeHtml(t('webhub_del_shot')) + '">×</button>'
            : '') +
        '</div>').join('');
      strip.classList.toggle('hidden', shots.length < 2);
    }
    // 加图只有作者看得到 —— 别人只能看。
    const tools = $('#webhub-detail-tools');
    if (tools) tools.hidden = !webHubCanEdit(d.item);
  }

  // 左右翻图。
  function webHubGalleryGo(step) {
    const d = WEBHUB.detail;
    if (!d) return;
    const shots = webHubShotsOf(d.item);
    if (shots.length < 2) return;
    d.idx = (d.idx + step + shots.length) % shots.length;
    paintWebHubGallery();
  }

  // 改完图集之后，把详情里那条换成最新的。
  async function webHubRefreshDetail() {
    const d = WEBHUB.detail;
    if (!d) return;
    const id = d.item.id;
    await loadWebHub();
    const fresh = WEBHUB.items.find(x => Number(x.id) === Number(id));
    if (fresh) d.item = fresh;
    if (d.idx > webHubShotsOf(d.item).length - 1) d.idx = Math.max(0, webHubShotsOf(d.item).length - 1);
    paintWebHubGallery();
  }

  // 删一张图 —— 只有作者（或管理员）能删。
  async function webHubDeleteShot(idx) {
    const d = WEBHUB.detail;
    if (!d || !webHubCanEdit(d.item)) return;
    try {
      await api('/webhub/' + d.item.id + '/shots/' + idx, { method: 'DELETE' });
      await webHubRefreshDetail();
    } catch (e) {
      toast(e.message || t('webhub_failed'));
    }
  }

  // 补一张图 —— 只有作者（或管理员）能加。
  function webHubAddShot(file) {
    const d = WEBHUB.detail;
    if (!d || !file || !webHubCanEdit(d.item)) return;
    shrinkShot(file, async (dataUrl) => {
      try {
        await api('/webhub/' + d.item.id + '/shots', { method: 'POST', body: { image: dataUrl } });
        await webHubRefreshDetail();
      } catch (e) {
        toast(e.message || t('webhub_failed'));
      }
    }, 1280);
  }

  function closeWebHubDetail() {
    const box = $('#webhub-detail');
    if (!box || box.hidden) return;
    const d = WEBHUB.detail;
    const panel = $('#webhub-detail-panel');
    // 收回方块的位置（方块还在就缩回去，不在就淡出）。
    if (panel && d && d.rect) {
      const pr = panel.getBoundingClientRect();
      const sc = pr.width ? d.rect.width / pr.width : 1;
      panel.style.transition = 'none';
      panel.style.transformOrigin = 'top left';
      panel.style.transform = 'translate(' + (d.rect.left - pr.left) + 'px,' + (d.rect.top - pr.top) + 'px) scale(' + sc + ')';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        panel.style.transition = '';
        panel.style.transform = '';
      }));
    }
    box.classList.remove('open');
    setTimeout(() => {
      box.hidden = true;
      if (panel) { panel.style.transition = ''; panel.style.transform = ''; }
    }, 380);
  }

  // ---- 评论区 ----
  // 读：跟 WebHub 一样要登录。发：要登录。删：只有本人（或管理员）。
  async function paintWebHubComments() {
    const d = WEBHUB.detail;
    const list = $('#webhub-comments-list');
    if (!d || !list || !d.item.id) return;
    const id = d.item.id;
    let cs = [];
    try {
      const r = await api('/webhub/' + id + '/comments');
      cs = r.comments || [];
    } catch (e) { cs = []; }
    // 等的过程中可能已经关掉了或者切到别的条目 —— 那就别画了。
    if (!WEBHUB.detail || WEBHUB.detail.item.id !== id) return;
    if (!cs.length) {
      list.innerHTML = '<div class="webhub-comments-empty">' + escapeHtml(t('webhub_comment_empty')) + '</div>';
      return;
    }
    const me = state.user ? Number(state.user.id) : 0;
    list.innerHTML = cs.map((c) => {
      const own = Number(c.user_id) === me;
      const del = (own || isJack())
        ? '<button type="button" class="webhub-comment-del" data-cid="' + c.id + '" aria-label="' + escapeHtml(t('webhub_comment_del')) + '">×</button>'
        : '';
      return '<div class="webhub-comment">' +
        '<span class="avatar sm">' + avatarInner({ username: c.username }, 22) + '</span>' +
        '<span class="webhub-comment-main">' +
          '<span class="webhub-comment-head"><b>' + escapeHtml(c.username || '') + '</b>' +
            '<span class="webhub-comment-time">' + webHubDay(c.created_at) + '</span>' + del +
          '</span>' +
          '<span class="webhub-comment-body">' + escapeHtml(c.body) + '</span>' +
        '</span>' +
      '</div>';
    }).join('');
  }

  // ---- 本地备份 ----
  // 服务器才是权威；这里只管两件事：打开时秒开（不用等服务器），
  // 以及线上没持久磁盘、服务器清库以后，条目和封面图还在这台机器上。
  const WH_IDB = 'vve-webhub';
  let _whDb = null;
  function whDb() {
    if (_whDb !== null) return _whDb;
    _whDb = new Promise((res) => {
      try {
        const rq = indexedDB.open(WH_IDB, 1);
        rq.onupgradeneeded = () => {
          const db = rq.result;
          if (!db.objectStoreNames.contains('items')) db.createObjectStore('items', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('covers')) db.createObjectStore('covers', { keyPath: 'url' });
        };
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch (_) { res(null); }
    });
    return _whDb;
  }
  async function whPut(store, val) {
    const db = await whDb();
    if (!db) return false;
    return new Promise((res) => {
      try {
        const tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(val);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
      } catch (_) { res(false); }
    });
  }
  async function whAll(store) {
    const db = await whDb();
    if (!db) return [];
    return new Promise((res) => {
      try {
        const tx = db.transaction(store, 'readonly');
        const rq = tx.objectStore(store).getAll();
        rq.onsuccess = () => res(rq.result || []);
        rq.onerror = () => res([]);
      } catch (_) { res([]); }
    });
  }
  async function whGet(store, key) {
    const db = await whDb();
    if (!db) return null;
    return new Promise((res) => {
      try {
        const tx = db.transaction(store, 'readonly');
        const rq = tx.objectStore(store).get(key);
        rq.onsuccess = () => res(rq.result || null);
        rq.onerror = () => res(null);
      } catch (_) { res(null); }
    });
  }
  // 封面图存一份 —— 官方图在仓库里（跟着代码走），用户传的要自己留一份。
  async function whCacheCover(url) {
    if (!url || url.indexOf('/api/files/') !== 0) return;
    const have = await whGet('covers', url);
    if (have && have.blob) return;
    try {
      const headers = state.token ? { Authorization: 'Bearer ' + state.token } : {};
      const r = await fetch(API_BASE + url, { headers: headers });
      if (!r.ok) return;
      await whPut('covers', { url: url, blob: await r.blob() });
    } catch (_) {}
  }
  async function whCacheItems(items) {
    for (const it of items || []) {
      await whPut('items', it);
      whCacheCover(it.cover);
    }
  }
  // 封面优先用本地那份 —— 线上那张没了也不怕。
  async function whPaintCovers(grid) {
    for (const img of $$('.webhub-tile-img', grid)) {
      const url = img.getAttribute('data-src') || '';
      if (!url) continue;
      const c = await whGet('covers', url);
      if (c && c.blob) { img.src = URL.createObjectURL(c.blob); continue; }
      img.addEventListener('error', async () => {
        const cc = await whGet('covers', url);
        if (cc && cc.blob) img.src = URL.createObjectURL(cc.blob);
      }, { once: true });
    }
  }
  function whBlobToDataURL(blob) {
    return new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result || ''));
      fr.onerror = () => res('');
      fr.readAsDataURL(blob);
    });
  }
  // 导出一份 JSON：条目 + 封面图（图转成 data URL，跟着文件一起走）。
  async function webHubExport() {
    const items = WEBHUB.items || [];
    const covers = {};
    for (const it of items) {
      const url = it.cover;
      if (!url) continue;
      let c = await whGet('covers', url);
      if (!c || !c.blob) { await whCacheCover(url); c = await whGet('covers', url); }
      if (c && c.blob) covers[url] = await whBlobToDataURL(c.blob);
    }
    const blob = new Blob([JSON.stringify({ v: 1, at: Date.now(), items: items, covers: covers })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vvechat-webhub-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(t('webhub_backup_done'));
  }
  // 恢复：只恢复本地缓存 —— 服务器上的东西一个字都不动。
  async function webHubImport(file) {
    try {
      const data = JSON.parse(await file.text());
      const items = Array.isArray(data.items) ? data.items : [];
      if (!items.length) throw new Error('empty');
      for (const it of items) await whPut('items', it);
      for (const url of Object.keys(data.covers || {})) {
        try {
          const blob = await (await fetch(data.covers[url])).blob();
          await whPut('covers', { url: url, blob: blob });
        } catch (_) {}
      }
      WEBHUB.items = items;
      renderWebHub();
      toast(t('webhub_backup_restored'));
    } catch (e) {
      toast(t('webhub_backup_bad'));
    }
  }

  function openWebHub() {
    const v = $('#webhub-view');
    if (!v) return;
    v.classList.remove('hidden');
    $('#chat-window')?.classList.add('hidden');
    $('#chat-empty')?.classList.add('hidden');
    loadWebHub();
  }

  function closeWebHub() {
    const v = $('#webhub-view');
    if (!v || v.classList.contains('hidden')) return;
    v.classList.add('hidden');
    // 把聊天区还回来。
    if (state.currentChat) {
      $('#chat-window')?.classList.remove('hidden');
      $('#chat-empty')?.classList.add('hidden');
    } else {
      $('#chat-window')?.classList.add('hidden');
      $('#chat-empty')?.classList.remove('hidden');
    }
  }

  // 发布弹窗里的图 —— 最多 9 张，第一张是封面。
  function webHubPaintPreview() {
    const box = $('#webhub-preview');
    if (box) {
      box.innerHTML = _webhubShots.map((s, i) =>
        '<div class="webhub-pick' + (i === _webhubSel ? ' is-sel' : '') + '" data-i="' + i + '">' +
          '<img src="' + escapeHtml(s) + '" alt="" />' +
          (i === 0 ? '<span class="webhub-cover-tag">' + escapeHtml(t('webhub_cover_tag')) + '</span>' : '') +
          '<button type="button" class="webhub-pick-x" data-x="' + i + '" aria-label="remove">×</button>' +
        '</div>').join('');
      box.classList.toggle('hidden', !_webhubShots.length);
    }
    // 「设为封面」只在选中的不是封面时才有用。
    const setc = $('#webhub-set-cover');
    if (setc) setc.disabled = !_webhubShots.length || _webhubSel === 0;
  }

  // 把选中的那张挪到最前面 —— 它就是封面。
  function webHubSetCover() {
    if (_webhubSel <= 0 || _webhubSel >= _webhubShots.length) return;
    _webhubShots.unshift(_webhubShots.splice(_webhubSel, 1)[0]);
    _webhubSel = 0;
    webHubPaintPreview();
  }

  function openWebHubPublish() {
    const url = $('#webhub-url');
    const desc = $('#webhub-desc');
    if (url) url.value = '';
    if (desc) desc.value = '';
    _webhubShots = [];
    _webhubSel = 0;
    webHubPaintPreview();
    const file = $('#webhub-file');
    if (file) file.value = '';
    const msg = $('#webhub-msg');
    if (msg) msg.textContent = '';
    openModal('modal-webhub');
  }

  // ============================================================
  // 各页面第一次打开时的说明清单
  // ------------------------------------------------------------
  // 聊天 / AI / 日常 / 发现 / 设置 —— 每个页面第一次打开都弹一次，
  // 把这一页的按钮和功能挨个讲一遍。没有关闭按钮、没有遮罩退出、
  // ESC 也不认 —— 只能一页页看完。看完过一次就记住（localStorage），
  // 以后不再打扰。
  // ============================================================
  const GUIDE_KEYS = {
    chats: 'vve:guide-chats',
    ai: 'vve:guide-ai',
    moment: 'vve:moment-guide-done',
    discover: 'vve:guide-discover',
    more: 'vve:guide-more',
    webhub: 'vve:guide-webhub'
  };
  // 图标全是 24×24 的线稿，取的是界面里按钮本来的那套画法。
  const GUIDE_ICONS = {
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
    sparkle: '<path d="M12 3l1.7 4.8 4.8 1.7-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7z"/><path d="M18.6 15.4l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    star: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.6 8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6 1.65 1.65 0 0 0 10 3.09V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    emoji: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="9.5" r="1"/><circle cx="15" cy="9.5" r="1"/>',
    clip: '<path d="M21.4 11.05 12.25 20.2a5.5 5.5 0 0 1-7.78-7.78l9.19-9.19a3.67 3.67 0 0 1 5.19 5.19l-9.2 9.19a1.83 1.83 0 0 1-2.59-2.59l8.49-8.48"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    list: '<rect x="3" y="4" width="18" height="16" rx="3"/><line x1="9" y1="4" x2="9" y2="20"/>',
    send: '<line x1="12" y1="20" x2="12" y2="5"/><polyline points="5.5 11.5 12 5 18.5 11.5"/>',
    cover: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 4"/><circle cx="8" cy="8.5" r="1.4"/>',
    pen: '<path d="M17 3a2.83 2.83 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.2 5.3-5.3 2.2 2.2-5.3z"/>',
    userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="3.4"/><path d="M17.5 11.5h5"/><path d="M20 9v5"/>',
    sliders: '<line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2.2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2.2"/>',
    text: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
  };
  const GUIDES = {
    chats: [
      {
        i: 'chat',
        zh: { t: '这里是你的聊天', b: '左边是会话列表，右边是聊天窗口；手机上变成上下两层，点一条会话就进去聊。',
          li: ['会话列表：群聊都排在最前，好友按你自己写的标签分组', '未读消息单独一块，点开就没了', '搜索框：搜好友、群聊、用户', '点列表里的一条 = 打开会话，并顺手标记已读'] },
        en: { t: 'This is your chat', b: 'The conversation list sits on the left, the conversation itself on the right. On a phone they stack: pick a chat to open it.',
          li: ['Conversation list: group chats first, friends grouped by your own labels', 'Unread messages get their own block and vanish once read', 'Search box: find friends, groups and people', 'Tapping a row opens the chat and marks it read'] }
      },
      {
        i: 'sun',
        zh: { t: '顶栏上这几个按钮', b: '桌面上直接摆在顶栏；手机上它们收进左上角那个折叠菜单里。',
          li: ['左上角的折叠按钮：手机上点它，菜单就拉下来', '菜单里有 WebHub、设置，还有下面这几个按钮', '头像：我的资料（昵称、头像、签名）', 'EN：中英文切换', '铃铛：好友申请、入群申请，还有管理员发的「全体通报」', '放大镜：搜索、加好友、建群都在这里', '主题：跟随系统 / 浅色 / 深色', '箭头：退出登录'] },
        en: { t: 'The buttons up top', b: 'On a desktop they sit in the top bar; on a phone they move into the fold-out menu at the top left.',
          li: ['The fold button at the top left pulls that menu down on a phone', 'The menu holds WebHub, Settings and the buttons below', 'Avatar: your profile (name, picture, bio)', 'EN: switch between Chinese and English', 'Bell: friend requests, join requests, and any official notice from the admin', 'Magnifier: search, add a friend, create a group', 'Theme: follow the system, light or dark', 'Arrow: sign out'] }
      },
      {
        i: 'gear',
        zh: { t: '聊天窗口的头部', b: '打开一个会话后，右上角这几个按钮管的就是这个会话本身。',
          li: ['左上角返回：手机上退回会话列表', '列表开关：收起 / 展开左边的列表', '刷新：重新拉一遍消息', '群聊设置：群名、群头像、成员、公告', '清空官方群：只有管理员看得到'] },
        en: { t: 'The header of a chat', b: 'Once a conversation is open, these buttons act on that conversation.',
          li: ['Back arrow: back to the list on a phone', 'List toggle: collapse or expand the sidebar', 'Refresh: pull the messages again', 'Group settings: name, avatar, members, announcement', 'Wipe the official group: admins only'] }
      },
      {
        i: 'emoji',
        zh: { t: '点一下消息，能做很多事', b: '点（或长按）任意一条消息，就弹出一条操作栏。',
          li: ['一排快捷表情：点一下直接发出去', '转发：把这条消息转到别的会话', '引用回复：带着原文再说话', '复制：把文字拿走', '撤回：自己发的两分钟内能撤回，管理员可以清除任何消息'] },
        en: { t: 'Tap a message, get a whole toolbar', b: 'Tap (or long-press) any message and an action bar pops up.',
          li: ['A row of quick emojis: send one straight away', 'Forward: move the message to another chat', 'Quote: answer while showing the original', 'Copy: take the text with you', 'Recall: your own messages for two minutes; admins can clear any message'] }
      },
      {
        i: 'clip',
        zh: { t: '下面这一排是发消息用的', b: '输入框左边四个按钮，右边是发送。',
          li: ['表情：挑一个插进输入框', '图片：发图，也能直接粘贴图片', '@ 成员：群里点名某人，被 @ 到会有提示', '文件：发文件', '回车发送；换行按 Shift+回车 —— 中英文混排的信件就是这么写的，换行会原样显示在气泡里', '没发出去的字会存成草稿，下次进来还在'] },
        en: { t: 'The row that sends', b: 'Four buttons on the left of the input, send on the right.',
          li: ['Emoji: drop one into the input', 'Picture: send an image, or paste one', '@ Member: call someone in a group; you get a notice', 'File: attach a file', 'Enter sends; Shift+Enter starts a new line — that is how you write a note with both Chinese and English, and the line break shows up as-is in the bubble', 'Unsent words are kept as a draft and come back next time'] }
      }
    ],
    ai: [
      {
        i: 'sparkle',
        zh: { t: '这是 Jacky Bot', b: 'VVeChat 里的 AI 助手，这一整块都是它。',
          li: ['它带着这段对话的上下文，能接着往下聊', '底下用哪个模型由服务端决定，你只管问', '它答不上来时会直说「没有收到回复」，不会瞎编'] },
        en: { t: 'This is Jacky Bot', b: 'The AI assistant that lives in VVeChat. This whole panel belongs to it.',
          li: ['It keeps the context of the conversation, so you can keep going', 'Which model answers is the server\'s business, not yours', 'When it cannot answer it says so instead of making things up'] }
      },
      {
        i: 'list',
        zh: { t: '左边是聊过的话题', b: '每个话题单独存一段，按天分堆。',
          li: ['新对话：开一段新的', '按天分组：今天 / 更早', '手机上点顶栏的菜单按钮才看得到这个列表', '左下角的头像：我的资料'] },
        en: { t: 'Your topics on the left', b: 'Every topic is stored on its own and grouped by day.',
          li: ['New chat: start a fresh one', 'Grouped by day: today and earlier', 'On a phone, open it from the menu in the top bar', 'Avatar at the bottom left: your profile'] }
      },
      {
        i: 'sparkle',
        zh: { t: '回答之前，先给你看思考过程', b: '现在这些免费模型没有独立的思考通道，服务端让模型自己把推理写在正文前面，再拆开给你看。',
          li: ['「思考过程」卡片里是模型的推理草稿', '下面那条气泡才是给用户的正式回答', '思考档位决定这段草稿写多长'] },
        en: { t: 'You see the thinking first', b: 'The free models have no separate reasoning channel, so the server asks them to write the reasoning in front of the answer and then splits the two apart.',
          li: ['The "thinking" card holds the model\'s scratch work', 'The bubble below it is the actual answer', 'The thinking level sets how long that scratch work gets'] }
      },
      {
        i: 'send',
        zh: { t: '问它，然后收答案', b: '底下是输入框，左边两个下拉，右边是发送。',
          li: ['Jacky Bot：目前只有这一个助手可选', '思考 · 低/中/高：推理写多少', 'Enter 发送，Shift+Enter 换行', '正在答的时候发送键变成方块，点它就停', '生成的答案和思考过程都会存进这段对话'] },
        en: { t: 'Ask, then wait', b: 'The input sits at the bottom, two dropdowns on the left, send on the right.',
          li: ['Jacky Bot: the only assistant on offer right now', 'Thinking · low/medium/high: how much reasoning to spend', 'Enter sends, Shift+Enter starts a new line', 'While it answers, the send button turns into a square — tap it to stop', 'Both the answer and the thinking are saved with the chat'] }
      }
    ],
    moment: [
      {
        i: 'cover',
        zh: { t: '这里叫「日常」', b: '像朋友圈一样，写点什么、配上图，就发出去了；发完就在下面的列表里。',
          li: ['顶栏的笔：写一条日常', '最多配 6 张图', '自己发的动态可以改，也可以删'] },
        en: { t: 'This is "Moments"', b: 'Like a social feed: write something, add a photo, and post it. Everything you post shows up in the list below.',
          li: ['The pen in the top bar: write a moment', 'Up to six photos', 'Your own posts can be edited or deleted'] }
      },
      {
        i: 'cover',
        zh: { t: '挑一张封面', b: '点右上角「换个封面」，六张官方配色随你选，也可以传自己的照片。',
          li: ['六张官方配色', '传自己的照片，横图自动裁成 16:9', '封面上的头像就是你自己'] },
        en: { t: 'Pick a cover', b: 'Tap "Change cover" at the top right: six official colours, or your own photo.',
          li: ['Six official colours', 'Upload your own photo; landscape shots are cropped to 16:9', 'The avatar on the cover is you'] }
      },
      {
        i: 'list',
        zh: { t: '下面就是动态流', b: '一条条排下来；点任意一条，详情栏就切到那一条。',
          li: ['上下滑动：切换当前在看哪一条', '点一条：直接选中它', '详情栏里是这条的点赞和评论'] },
        en: { t: 'The feed below', b: 'One post after another. Tap any of them and the detail panel switches to that one.',
          li: ['Scroll to move between posts', 'Tap a post to select it', 'The detail panel holds its likes and comments'] }
      },
      {
        i: 'heart',
        zh: { t: '点赞和评论', b: '每条动态下面有两个按钮：小心心是点赞，气泡是评论。',
          li: ['点赞：再点一下就取消', '评论：写一条评论', '自己发过的动态后面是编辑和删除'] },
        en: { t: 'Likes and comments', b: 'Every post has two buttons under it: the heart likes, the bubble comments.',
          li: ['Like it again to undo it', 'Comment: write one', 'Your own posts get edit and delete instead'] }
      },
      {
        i: 'pen',
        zh: { t: '写一条', b: '点顶栏的笔（桌面左栏那个「编写文案」胶囊也一样），写完点「发表」。',
          li: ['写文字，也可以只发图', '「添加图片」最多 6 张', '发表后立刻出现在流里', '没写完就关掉，会问你要不要存草稿'] },
        en: { t: 'Write one', b: 'Tap the pen in the top bar (or the "Write" pill in the sidebar) and post when you are done.',
          li: ['Write some words, or just a photo', 'Up to six photos via "Add image"', 'It shows up in the feed right away', 'Leave it half-written and it asks whether to keep a draft'] }
      },
      {
        i: 'clip',
        zh: { t: '配图二十天后自己消失', b: '照片和文件不留太久 —— 这是设计好的，不是出错。',
          li: ['聊天里发出去的照片和文件，二十天后自动删掉', '日常里的配图也一样，正文、点赞和评论留着', '省空间，也少一份牵挂'] },
        en: { t: 'Photos fade after twenty days', b: 'Pictures and files do not stick around — that is on purpose.',
          li: ['Photos and files you send in chats are deleted after twenty days', 'The same goes for the pictures on a moment; the text, likes and comments stay', 'Less clutter, and one less thing to worry about'] }
      }
    ],
    discover: [
      {
        i: 'compass',
        zh: { t: '发现：别人建的群', b: '这里列的是别人建好的群聊，你申请加入就能一起聊。',
          li: ['找到想去的群，点「加入」', '申请会发给群主，等他点头', '通过之后，群就出现在左边的「会话」里'] },
        en: { t: 'Discover: groups other people made', b: 'These are groups built by others. Apply to join and you can chat in them.',
          li: ['Find a group you like and tap join', 'Your request goes to the owner', 'Once accepted the group shows up under Conversations'] }
      },
      {
        i: 'userplus',
        zh: { t: '自己建一个', b: '最上面那张卡片就是建群入口。',
          li: ['「建个群聊」：起名字、挑头像', '建完再把人拉进来', '跟顶栏放大镜里的建群是同一条路'] },
        en: { t: 'Or make one', b: 'The card at the top is the way in.',
          li: ['"Create a group": name it, pick an icon', 'Pull people in afterwards', 'It is the same path as the group form in the magnifier'] }
      },
      {
        i: 'star',
        zh: { t: '推荐位', b: '有人把群设成推荐，就会排在这里；还没有人推荐时，就显示一句提示。',
          li: ['推荐过的群排在前面', '不想被推荐？建群表单里把那个勾去掉'] },
        en: { t: 'The recommended spot', b: 'Groups whose owners marked them as recommended show up here. Until then you get a short hint.',
          li: ['Recommended groups come first', 'Do not want to be listed? Untick it in the group form'] }
      }
    ],
    more: [
      {
        i: 'sliders',
        zh: { t: '设置里能改什么', b: '外观、语言、版本信息都在这儿。',
          li: ['顶上的「发现」直接跳到发现页', '外观：主题、界面密度、字号', '语言：中文 / English，立刻生效', '版本和关于：当前版本号与致谢'] },
        en: { t: 'What you can change here', b: 'Looks, language and version info live here.',
          li: ['Discover at the top jumps to that page', 'Appearance: theme, density, text size', 'Language: Chinese or English, applied right away', 'Version and about: build number and credits'] }
      },
      {
        i: 'sun',
        zh: { t: '550C 启动动画主题', b: '打开它，下次登录时用 550C 开机动画替代欢迎页，界面也会切成琥珀色终端风格。',
          li: ['开机动画 + 琥珀色终端皮肤', '随时可以关回来', '手机上同样能用'] },
        en: { t: 'The 550C boot theme', b: 'Turn it on and the next sign-in shows the 550C boot animation instead of the welcome screen, in an amber terminal skin.',
          li: ['Boot animation plus an amber terminal look', 'Switch it back whenever you like', 'Works on a phone too'] }
      },
      {
        i: 'text',
        zh: { t: '界面密度和字号', b: '屏幕小或者字看着费劲，就在这儿调。',
          li: ['界面密度：紧凑 / 标准 / 宽松（列表和消息的疏密）', '字号大小：小 / 标准 / 大（整个界面）', '记住你的选择，下次进来还在'] },
        en: { t: 'Density and text size', b: 'Small screen, tired eyes? Tune both here.',
          li: ['Density: compact, normal or roomy — how tight lists and messages sit', 'Text size: small, normal or large, across the whole app', 'Your choice is remembered next time'] }
      },
      {
        i: 'book',
        zh: { t: '功能说明', b: '想再听一遍各个页面的介绍，点这里重置。',
          li: ['「重看一遍各页说明」：清掉看过的记录', '聊天 / AI / 日常 / 发现 / 设置 / WebHub 各有一份', '看完一页就不再打扰'] },
        en: { t: 'The guides', b: 'Want to hear the tour again? Reset it here.',
          li: ['"Replay the page guides" forgets what you have seen', 'One guide each for Chat, AI, Moments, Discover, Settings and WebHub', 'Finish a guide and it stops interrupting'] }
      },
      {
        i: 'gear',
        zh: { t: '内存管理', b: '浏览器里也存了东西 —— 这里能看清楚，也能清掉。',
          li: ['聊天记录本地缓存：服务器上的是准的，本地这份只为秒开和断网时能看', '「浏览器本地占用」写着现在占了多少', '点「清理」把冗余清掉', '不想留本地副本就把那个开关关掉'] },
        en: { t: 'Memory', b: 'This browser keeps a copy of things too — you can see it and clear it.',
          li: ['Local chat cache: the server copy is the real one; the local copy is only there for instant opens and offline reads', '"Used in this browser" shows how much it takes right now', 'Tap "Clear" to throw the clutter away', 'Switch the toggle off if you would rather keep no local copy'] }
      }
    ],
    webhub: [
      {
        i: 'compass',
        zh: { t: 'WebHub：把好网站摆出来', b: '这里收集大家觉得有意思的网站 —— 一行一条，排法跟 GitHub 的仓库列表一样。',
          li: ['左边是缩略图，中间是名字和一句说明，右边是发布者和日期', '点一下：进详情层，看完整介绍和全部截图（手机上占满整屏）', '发布者后面跟着红色小字「制作」'] },
        en: { t: 'WebHub: the good sites, in one place', b: 'Sites people thought were worth sharing — one to a row, laid out like a GitHub repository list.',
          li: ['A thumbnail on the left, the name and one line of text in the middle, the publisher and date on the right', 'Tap one and it opens the full write-up with every screenshot (full screen on a phone)', 'A small red "Made" sits right after the publisher'] }
      },
      {
        i: 'book',
        zh: { t: '进了详情层以后', b: '上面是图集，下面是完整的介绍。',
          li: ['最多 9 张图，第一张是封面；左右箭头翻看，下面有一条缩略图', '图片按原图比例显示，不裁', '「更多描述」是发布者自己写的详细说明', '底下那个按钮直接跳到网站'] },
        en: { t: 'What is inside', b: 'The screenshots sit on top, with the full write-up underneath.',
          li: ['Up to nine pictures, the first one is the cover — flip through them with the arrows, there is a thumbnail strip below', 'Pictures keep their own proportions, uncropped', '"More details" is what the publisher wrote about it', 'The button at the bottom opens the site'] }
      },
      {
        i: 'sparkle',
        zh: { t: '英文界面里的翻译条', b: '内容是中文的时候，下面会浮出一条灰色的字条。',
          li: ['字条上写着「Translate by JackyBot」，左边是 JackyBot 的头像', '点一下，它就把这段内容翻成英文', '再点一下，换回原文'] },
        en: { t: 'The translate strip in English', b: 'When the text is Chinese, a grey strip shows up underneath.',
          li: ['It reads "Translate by JackyBot", with JackyBot\'s face on the left', 'Tap it and JackyBot translates the text', 'Tap again to go back to the original'] }
      },
      {
        i: 'userplus',
        zh: { t: '发一条自己的', b: '点右上角的加号：填网址、写一句说明、选几张截图，就发出去了。',
          li: ['网址要写完整的，https:// 开头', '说明一句话就行 —— 说清楚这个网站是做什么的', '截图可以一次选好几张，最多 9 张', '自己挑最满意的一张当封面 —— 点一下缩略图，再按「设为封面」', '选错图了？点缩略图角上的「×」重来'] },
        en: { t: 'Post one of your own', b: 'Tap the plus at the top right: the URL, a short note and a few screenshots.',
          li: ['The URL needs the full https:// address', 'One line is enough — say what the site does', 'You can pick several screenshots at once, up to nine', 'Choose the best one as the cover — tap it, then press "Set as cover"', 'Wrong picture? Tap the little × and pick again'] }
      }
    ]
  };
  let _guidePage = 'chats';
  let _guideIdx = 0;
  // 手动打开时先停在「挑一页」这一步；自动弹出时直接进那一页。
  let _guidePick = false;
  const GUIDE_TABS = [
    { page: 'chats', zh: '聊天', en: 'Chat' },
    { page: 'ai', zh: '助手', en: 'Assistant' },
    { page: 'moment', zh: '日常', en: 'Moments' },
    { page: 'discover', zh: '发现', en: 'Discover' },
    { page: 'more', zh: '设置', en: 'Settings' },
    { page: 'webhub', zh: 'WebHub', en: 'WebHub' },
  ];
  function guideSeen(page) {
    try { return localStorage.getItem(GUIDE_KEYS[page]) === '1'; } catch (_) { return false; }
  }
  function renderGuide() {
    // 没打开就别画 —— 切语言时会顺手调它一次。
    const modal = $('#modal-guide');
    if (modal && modal.classList.contains('hidden')) return;
    const slides = GUIDES[_guidePage] || [];
    const body = $('#guide-body');
    const tabsEl = $('#guide-tabs');
    if (!body) return;
    if (tabsEl) {
      if (_guidePick) {
        tabsEl.classList.remove('hidden');
        tabsEl.innerHTML = GUIDE_TABS.map(g =>
          '<button type="button" class="guide-tab' + (g.page === _guidePage ? ' on' : '') + '" data-guide-page="' + g.page + '">' +
          escapeHtml(lang === 'en' ? g.en : g.zh) + '</button>').join('');
      } else {
        tabsEl.classList.add('hidden');
        tabsEl.innerHTML = '';
      }
    }
    if (_guidePick) {
      body.innerHTML = '<div class="guide-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        (GUIDE_ICONS.chat) + '</svg></div>' +
        '<h3 class="guide-title">' + escapeHtml(lang === 'en' ? 'Pick a page' : '挑一页') + '</h3>' +
        '<p class="guide-text">' + escapeHtml(lang === 'en' ? 'Which page do you want to read about?' : '想看哪一页的使用说明？') + '</p>';
      const dots = $('#guide-dots');
      if (dots) dots.innerHTML = '';
      const step = $('#guide-step');
      if (step) step.textContent = '';
      const next = $('#guide-next');
      if (next) next.textContent = lang === 'en' ? 'Start reading' : '开始看';
      return;
    }
    const slide = slides[_guideIdx];
    if (!slide) return;
    const txt = lang === 'en' ? slide.en : slide.zh;
    const icon = GUIDE_ICONS[slide.i] || GUIDE_ICONS.chat;
    body.innerHTML =
      '<div class="guide-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg></div>' +
      '<h3 class="guide-title">' + escapeHtml(txt.t) + '</h3>' +
      '<p class="guide-text">' + escapeHtml(txt.b) + '</p>' +
      (txt.li && txt.li.length
        ? '<ul class="guide-list">' + txt.li.map((x) => '<li>' + escapeHtml(x) + '</li>').join('') + '</ul>'
        : '');
    const dots = $('#guide-dots');
    if (dots) dots.innerHTML = slides.map((_, i) =>
      '<span class="guide-dot' + (i === _guideIdx ? ' on' : '') + '"></span>').join('');
    const step = $('#guide-step');
    if (step) step.textContent = (_guideIdx + 1) + ' / ' + slides.length;
    const next = $('#guide-next');
    if (next) next.textContent = (_guideIdx === slides.length - 1)
      ? (lang === 'en' ? 'Start using' : '开始使用')
      : (lang === 'en' ? 'Next' : '下一步');
  }
  // 第一次打开某个页面就弹它那一份说明。
  function maybeShowGuide(page) {
    if (!GUIDES[page] || guideSeen(page)) return;
    _guidePage = page;
    _guideIdx = 0;
    _guidePick = false;
    openModal('modal-guide');
    renderGuide();
  }
  // 手动打开说明 —— 给了页码就直接讲那一页；
  // 没给（设置页入口）就停在「挑一页」让用户选。
  // 不清「看过」的记录：顶栏点一次「?」不该让别的页面的说明重新弹出来。
  function replayGuide(page) {
    _guidePage = page || 'chats';
    _guideIdx = 0;
    _guidePick = !page;
    openModal('modal-guide');
    renderGuide();
  }
  function bindGuide() {
    const next = $('#guide-next');
    if (next) next.addEventListener('click', () => {
      // 在「挑一页」这一步 -> 进入当前选中页的说明
      if (_guidePick) { _guidePick = false; _guideIdx = 0; renderGuide(); return; }
      const slides = GUIDES[_guidePage] || [];
      if (_guideIdx < slides.length - 1) {
        _guideIdx++;
        renderGuide();
        return;
      }
      try { localStorage.setItem(GUIDE_KEYS[_guidePage], '1'); } catch (_) {}
      closeModal('modal-guide');
    });
    // 页签：点哪页讲哪页
    const tabs = $('#guide-tabs');
    if (tabs) tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-guide-page]');
      if (!b) return;
      _guidePage = b.dataset.guidePage;
      _guideIdx = 0;
      _guidePick = false;
      renderGuide();
    });
  }

  function closeMoments() {
    const mv = $('#moment-view');
    if (!mv || mv.classList.contains('hidden')) return;
    mv.classList.add('hidden');
    // 把聊天区还回来。
    if (state.currentChat) {
      $('#chat-window')?.classList.remove('hidden');
      $('#chat-empty')?.classList.add('hidden');
    } else {
      $('#chat-window')?.classList.add('hidden');
      $('#chat-empty')?.classList.remove('hidden');
    }
  }
  async function loadMoments() {
    try {
      const r = await api('/moments');
      MOMENT.items = r.moments || [];
      renderMoments();
    } catch (e) { console.error('[VVeChat] moments failed:', e && e.message); }
  }
  function momentTime(ts) {
    const d = Date.now() - Number(ts || 0);
    if (d < 60 * 1000) return lang === 'en' ? 'just now' : '刚刚';
    if (d < 3600 * 1000) return Math.floor(d / 60000) + (lang === 'en' ? ' min ago' : ' 分钟前');
    if (d < 86400 * 1000) return Math.floor(d / 3600000) + (lang === 'en' ? ' h ago' : ' 小时前');
    if (d < 7 * 86400 * 1000) return Math.floor(d / 86400000) + (lang === 'en' ? ' d ago' : ' 天前');
    return fmtTime(ts);
  }
  function renderMoments() {
    const feed = $('#moment-feed');
    if (!feed) return;
    if (!MOMENT.items.length) {
      feed.innerHTML = `<div class="empty-hint"><p>${t('moment_empty')}</p></div>`;
      return;
    }
    feed.innerHTML = MOMENT.items.map(m => {
      const u = m.user || {};
      const imgsHtml = (m.images || []).map(src => `<img src="${escapeHtml(src)}" alt="" loading="lazy" title="${t('moment_zoom')}">`).join('');
      const imgs = imgsHtml ? `<div class="imgs${(m.images || []).length === 1 ? ' one' : ''}">${imgsHtml}</div>` : '';
      const likes = (m.likes || []).map(l => escapeHtml(l.username || '')).filter(Boolean);
      const comments = (m.comments || []).map(c =>
        `<div class="c"><b>${escapeHtml(c.username || '')}</b>: ${escapeHtml(c.text || '')}</div>`).join('');
      const mine = Number(u.id) === Number(state.user && state.user.id);
      const liked = (m.likes || []).some(l => Number(l.id) === Number(state.user && state.user.id));
      const isDraft = m.status === 'draft';
      const acts = isDraft
        ? `<button type="button" class="moment-act" data-act="edit" title="${t('moment_draft_edit')}">✏️</button>
           <button type="button" class="moment-act" data-act="del" title="${t('moment_delete')}">🗑</button>`
        : `<button type="button" class="moment-act like ${liked ? 'on' : ''}" data-act="like" title="${t('moment_like')}">${liked ? '💗' : '🤍'}</button>
           <button type="button" class="moment-act" data-act="comment" title="${t('moment_comment')}">💬</button>
           ${mine ? `<button type="button" class="moment-act" data-act="del" title="${t('moment_delete')}">🗑</button>` : ''}`;
      return `<div class="moment-post${isDraft ? ' is-draft' : ''}" data-id="${m.id}">
        <div class="avatar sm moment-post-avatar" style="${avatarBgOf(u)}" data-user-avatar="${u.id}">${avatarInner(u)}</div>
        <div class="meta">
          <div class="name">${escapeHtml(u.username || '')}</div>
          ${isDraft ? `<div class="moment-draft-badge">📝 ${t('moment_draft_badge')}</div>` : ''}
          ${m.content ? `<div class="text">${escapeHtml(m.content)}</div>` : ''}
          <div class="foot"><span>${escapeHtml(momentTime(m.created_at))}</span></div>
          ${imgs}
          <div class="moment-acts">${acts}</div>
          ${isDraft ? '' : `<div class="moment-likes">❤️ ${likes.join('，')}</div>`}
          ${isDraft ? '' : `<div class="moment-comments">${comments}</div>`}
        </div>
      </div>`;
    }).join('');
    // 英文界面 —— 每条公开的日常下面挂一条 JackyBot 翻译条。
    $$('.moment-post', feed).forEach((post) => {
      const m = MOMENT.items.find(x => Number(x.id) === Number(post.dataset.id));
      const el = post.querySelector('.text');
      if (m && el) attachTranslateBar(el, m.content || '');
    });
    // 默认第一条是当前这条,然后跟着滚动走。
    if (!MOMENT.items.some(m => Number(m.id) === Number(MOMENT.activeId))) {
      MOMENT.activeId = MOMENT.items.length ? MOMENT.items[0].id : null;
    }
    renderMomentDetail();
    syncActiveMoment();
    // 首屏:第一条就是当前这条,把它框出来。
    document.querySelectorAll('#moment-feed .moment-post').forEach(p => {
      p.classList.toggle('is-active', Number(p.dataset.id) === Number(MOMENT.activeId));
    });
  }
  // 中间那栏:当前这条动态的详情 —— 谁点赞、谁评论、评论了什么。
  function renderMomentDetail() {
    const box = $('#moment-detail');
    if (!box) return;
    const m = MOMENT.items.find(x => Number(x.id) === Number(MOMENT.activeId));
    if (!m) {
      box.innerHTML = `<div class="moment-detail-empty">${t('moment_no_detail')}</div>`;
      return;
    }
    const u = m.user || {};
    const likes = m.likes || [];
    const comments = m.comments || [];
    const imgsHtml = (m.images || []).map(src => `<img src="${escapeHtml(src)}" alt=""/>`).join('');
    const imgs = imgsHtml ? `<div class="moment-detail-imgs${(m.images || []).length === 1 ? ' one' : ''}">${imgsHtml}</div>` : '';
    box.innerHTML = `
      <div class="moment-detail-author">
        <div class="avatar lg" style="${avatarBgOf(u)}">${avatarInner(u, 64)}</div>
        <div>
          <div class="name">${escapeHtml(u.username || '')}</div>
          <div class="time">${escapeHtml(momentTime(m.created_at))}</div>
        </div>
      </div>
      ${m.content ? `<div class="moment-detail-text">${escapeHtml(m.content)}</div>` : ''}
      ${imgs}
      <div class="moment-detail-sec">
        <div class="sec-title">❤️ ${t('moment_likes')} (${likes.length})</div>
        ${likes.length
          ? likes.map(l => `<div class="row"><span class="who">${escapeHtml(l.username || '')}</span></div>`).join('')
          : `<div class="row">${t('moment_no_likes')}</div>`}
      </div>
      <div class="moment-detail-sec">
        <div class="sec-title">💬 ${t('moment_comments')} (${comments.length})</div>
        ${comments.length
          ? comments.map(c => `<div class="row"><span class="who">${escapeHtml(c.username || '')}</span><span class="txt">${escapeHtml(c.text || '')}</span></div>`).join('')
          : `<div class="row">${t('moment_no_comments')}</div>`}
      </div>
      <div class="moment-comment-box">
        <input class="moment-comment-input" id="moment-detail-input" type="text" placeholder="${lang === 'en' ? 'Comment…' : '评论…'}" />
        <button type="button" class="moment-act send" id="moment-detail-send">${lang === 'en' ? 'Send' : '发送'}</button>
      </div>`;
  }

  // 滚到哪条,中间那栏就显示哪条的详情。
  // 不用 IntersectionObserver:它的 rootMargin 是条窄带,最后一条永远挤不到
  // 带子里 —— 滑到底了它也不亮。改成「谁离容器中线最近就算谁」,
  // 最后一条照样能选中,而且一次算完所有条目,不会漏。
  let _momentScrollRaf = 0;
  function syncActiveMoment() {
    const feed = $('#moment-feed');
    const view = $('#moment-view');
    if (!feed || !view) return;
    const mid = view.getBoundingClientRect().top + view.clientHeight / 2;
    let best = null, bestD = Infinity;
    for (const p of feed.children) {
      if (!p.classList || !p.classList.contains('moment-post')) continue;
      const r = p.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = p; }
    }
    if (best) setActiveMoment(Number(best.dataset.id));
  }
  function onMomentScroll() {
    if (_momentScrollRaf) return;
    _momentScrollRaf = requestAnimationFrame(() => {
      _momentScrollRaf = 0;
      syncActiveMoment();
    });
  }
  function setActiveMoment(id) {
    if (Number(MOMENT.activeId) === Number(id)) return;
    MOMENT.activeId = id;
    renderMomentDetail();
    // 划到哪条,哪条就框出来 —— 用户一眼知道中间那块详情说的是哪条。
    document.querySelectorAll('#moment-feed .moment-post').forEach(p => {
      p.classList.toggle('is-active', Number(p.dataset.id) === Number(id));
    });
  }

  function momentImagesChanged() {
    const box = $('#moment-imgs');
    if (!box) return;
    box.innerHTML = MOMENT.imgs.map((src, i) =>
      `<div class="moment-img"><img src="${escapeHtml(src)}" alt=""/><button type="button" data-i="${i}">×</button></div>`).join('');
  }
  function bindMoments() {
    const back = $('#btn-moment-back');
    if (back) back.addEventListener('click', closeMoments);
    // 滚到哪条,中间那栏跟着换。
    const mview = $('#moment-view');
    if (mview) mview.addEventListener('scroll', onMomentScroll, { passive: true });
    // 点任意一条,中间那栏立刻显示这条的详情 —— 跟滑动一样。
    const feedEl = $('#moment-feed');
    if (feedEl) feedEl.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, textarea')) return;   // 点按钮不算选中
      const post = e.target.closest('.moment-post');
      if (!post) return;
      setActiveMoment(Number(post.dataset.id));
    });
    const openCompose = () => {
      MOMENT.editingId = null;
      MOMENT.imgs = [];
      const t = $('#moment-text'); if (t) t.value = '';
      momentImagesChanged();
      openModal('modal-moment');
      setTimeout(() => $('#moment-text')?.focus(), 60);
    };
    const compose = $('#btn-moment-compose');
    if (compose) compose.addEventListener('click', openCompose);
    // 手机上的同一个入口（顶栏那个）。左栏在手机上收着，那个按钮看不到。
    const composeM = $('#btn-moment-compose-m');
    if (composeM) composeM.addEventListener('click', openCompose);
    const addImg = $('#btn-moment-add-img');
    if (addImg) addImg.addEventListener('click', () => { $('#moment-file')?.click(); });
    const file = $('#moment-file');
    if (file) file.addEventListener('change', () => {
      const files = [...(file.files || [])].slice(0, 6 - MOMENT.imgs.length);
      file.value = '';
      if (!files.length) return;
      let left = files.length;
      files.forEach(f => shrinkToAvatar(f, (url) => {
        if (MOMENT.imgs.length < 6) { MOMENT.imgs.push(url); momentImagesChanged(); }
        if (--left === 0) openModal('modal-moment');   // 选完就把发布框打开,照片已经在那儿
      }, 800));   // 动态里的照片比头像大,压到 800px
    });
    const imgs = $('#moment-imgs');
    if (imgs) imgs.addEventListener('click', (e) => {
      const x = e.target.closest('button[data-i]');
      if (!x) return;
      MOMENT.imgs.splice(Number(x.dataset.i), 1);
      momentImagesChanged();
    });
    const pub = $('#moment-publish');
    if (pub) pub.addEventListener('click', async () => {
      const text = ($('#moment-text') || {}).value || '';
      if (!text.trim() && !MOMENT.imgs.length) { toast(lang === 'en' ? 'Say something first' : '说点什么再发表'); return; }
      pub.disabled = true;
      momentProgress(true);
      try {
        const body = { content: text, images: MOMENT.imgs };
        if (MOMENT.editingId) await apiWithProgress('/moments/' + MOMENT.editingId, { method: 'PATCH', body: { ...body, status: 'published' } }, momentProgressSet);
        else await apiWithProgress('/moments', { method: 'POST', body }, momentProgressSet);
        MOMENT.editingId = null;
        // 先把编辑器清空再关,不然关弹窗时会以为还有没发的东西(问要不要存草稿)。
        const ta = $('#moment-text'); if (ta) ta.value = '';
        MOMENT.imgs = [];
        momentImagesChanged();
        closeModal('modal-moment');
        await loadMoments();
      } catch (e) {
        $('#moment-progress')?.classList.add('err');
        const m = $('#moment-msg'); if (m) m.textContent = e.message;
      } finally { pub.disabled = false; setTimeout(() => momentProgress(false), 400); }
    });
    // 详情栏里的评论:回车直接发(Shift+Enter 不发),跟聊天框一个习惯。
    async function sendMomentComment() {
      const input = $('#moment-detail-input');
      const text = ((input && input.value) || '').trim();
      if (!text || !MOMENT.activeId) return;
      const r = await api('/moments/' + MOMENT.activeId + '/comment', { method: 'POST', body: { text } });
      const m = MOMENT.items.find(x => Number(x.id) === Number(MOMENT.activeId));
      if (m) m.comments = r.comments || [];
      renderMomentDetail();
    }
    const detail = $('#moment-detail');
    if (detail) detail.addEventListener('click', async (e) => {
      const img = e.target.closest('.moment-detail-imgs img');
      if (img) { openLightbox(img.src); return; }
      if (e.target.closest('#moment-detail-send')) await sendMomentComment();
    });
    if (detail) detail.addEventListener('keydown', async (e) => {
      if (e.key !== 'Enter' || e.shiftKey) return;
      if (!e.target.closest('#moment-detail-input')) return;
      e.preventDefault();
      await sendMomentComment();
    });
    const feed = $('#moment-feed');
    if (feed) feed.addEventListener('click', async (e) => {
      // 点图片 → 全屏看原图
      const img = e.target.closest('.moment-post .imgs img');
      if (img) { openLightbox(img.src); return; }
      const btn = e.target.closest('.moment-act');
      if (!btn) return;
      const post = btn.closest('.moment-post');
      if (!post) return;
      const id = Number(post.dataset.id);
      const act = btn.dataset.act;
      if (act === 'like') {
        const r = await api('/moments/' + id + '/like', { method: 'POST', body: {} });
        const m = MOMENT.items.find(x => Number(x.id) === id);
        if (m) m.likes = r.likes || [];
        renderMoments();
      } else if (act === 'edit') {
        const m = MOMENT.items.find(x => Number(x.id) === id);
        if (!m) return;
        MOMENT.editingId = id;
        MOMENT.imgs = (m.images || []).slice();
        const ta = $('#moment-text'); if (ta) ta.value = m.content || '';
        momentImagesChanged();
        openModal('modal-moment');
        setTimeout(() => $('#moment-text')?.focus(), 60);
      } else if (act === 'del') {
        const m = MOMENT.items.find(x => Number(x.id) === id);
        if (m && m.status === 'draft') {
          const ok = await askConfirm({
            title: t('moment_del_title'),
            message: t('moment_del_msg'),
            okText: t('moment_del_ok'),
          });
          if (!ok) return;
          await api('/moments/' + id, { method: 'DELETE' });
          await loadMoments();
          return;
        }
        // 已发布的:删掉之前先问「要不要存成草稿」。
        const pick = await askMomentDraft();
        if (pick === 'yes') await api('/moments/' + id, { method: 'PATCH', body: { status: 'draft' } });
        else if (pick === 'no') await api('/moments/' + id, { method: 'DELETE' });
        else return;
        await loadMoments();
      } else if (act === 'comment') {
        // 评论框在中间那栏(当前这条的详情里),点一下就跳过去。
        // 手机上那栏被收起来了 —— 直接问一句，别让人点了没反应。
        if (window.innerWidth <= 820) {
          const txt = (window.prompt(t('moment_comment') + ':') || '').trim();
          if (!txt) return;
          await api('/moments/' + id + '/comment', { method: 'POST', body: { text: txt } });
          await loadMoments();
          toast(t('moment_comment_sent'));
          return;
        }
        setActiveMoment(id);
        const input = $('#moment-detail-input');
        if (input) input.focus();
      }
    });
  }

  // ---------- image handling ----------
  function handleImageFile(file) {
    if (!file.type.startsWith('image/')) { toast(t('toast_img_only')); return; }
    if (file.size > 5 * 1024 * 1024) { toast(t('toast_img_too_big')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      state.pendingImage = reader.result;
      $('#img-preview-img').src = reader.result;
      $('#img-preview').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }

  // ---------- 文件传输 ----------
  // 走 base64 上传:后端把文件写到磁盘,数据库只存元信息。
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(file);
    });
  }
  function fmtFileSize(n) {
    const s = Number(n) || 0;
    if (s < 1024) return s + ' B';
    if (s < 1024 * 1024) return (s / 1024).toFixed(1) + ' KB';
    return (s / 1024 / 1024).toFixed(1) + ' MB';
  }
  async function handleFileFile(file) {
    if (!state.currentChat) { toast(t('pick_conversation_first')); return; }
    if (file.size > 50 * 1024 * 1024) { toast(t('file_too_big')); return; }
    const btn = $('#send-btn');
    if (btn) btn.disabled = true;
    try {
      const data = await fileToBase64(file);
      const { type, id } = state.currentChat;
      const r = await api('/upload', {
        method: 'POST',
        body: { name: file.name, mime: file.type || 'application/octet-stream', data, conv_type: type, conv_id: id }
      });
      await sendMessage(r.file.id, {
        type: 'file',
        meta: { name: r.file.name, size: r.file.size, mime: r.file.mime }
      });
    } catch (e) {
      console.error('[VVeChat] upload failed', e);
      toast(t('file_upload_failed'));
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  async function downloadFile(id, name) {
    try {
      const resp = await fetch(`${API_BASE}/api/files/${encodeURIComponent(id)}`, {
        headers: state.token ? { Authorization: `Bearer ${state.token}` } : {}
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name || 'file';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      console.error('[VVeChat] download failed', e);
      toast(t('file_download_failed'));
    }
  }

  // ---------- socket ----------
  function connectSocket() {
    if (!state.token) return;
    if (IS_MOCK) {
      const s = window.__mockBackend.socketConnect(state.token);
      state.socket = s;
      bindSocketEvents(s);
      return;
    }
    const s = io(API_BASE, { auth:{token: state.token}, transports:['websocket','polling'] });
    state.socket = s;
    bindSocketEvents(s);
  }
  // 在线状态靠心跳:每 25 秒告诉服务端「我还活着」,
  // 服务端 70 秒没收到心跳就把我判成离线。断线重连也会自动续上。
  let _presenceTimer = null;
  function startPresencePing(s) {
    if (_presenceTimer) clearInterval(_presenceTimer);
    _presenceTimer = setInterval(() => {
      try { s.emit('presence:ping'); } catch (_) {}
    }, 25000);
  }

  function bindSocketEvents(s) {
    // socket.io 按 URL 缓存连接 —— 登出再登录拿到的还是同一个 socket。
    // 不先摘掉旧监听器的话，每登录一次事件就多跑一遍（23 个监听器 × N 次），
    // 用久了必然卡。先清空再绑，保证只有一份。
    try { s.removeAllListeners(); } catch (_) {}
    s.on('connect', () => {
      hideOffline();
      if (state.currentChat) loadMessages().then(renderMessages);
      refreshConversations();
      // 重连期间别人上下线的事件可能丢了,连上就重新拉一次。
      refreshOnlineStatus().then(() => { renderChats(); renderChatHeader(); });
      startPresencePing(s);
    });
    s.on('disconnect', () => showOffline());
    s.on('message:new', onSocketMessage);
    s.on('message:deleted', onMessageDeleted);
    s.on('message:read', onMessageRead);
    s.on('typing:start', onTypingStart);
    s.on('typing:stop', onTypingStop);
    s.on('user:presence', onUserPresence);
    // 别人发了新动态 —— 朋友圈开着就刷新。
    s.on('moment:new', () => {
      const v = $('#moment-view');
      if (v && !v.classList.contains('hidden')) loadMoments();
    });
    s.on('user:updated', onUserUpdated);
    s.on('friend:request', onFriendRequest);
    s.on('announcement', (a) => {
      if (!a || !a.id) return;
      state.announcements.unshift({ id: a.id, body: a.body, body_en: a.body_en, created_at: a.created_at, is_read: 0 });
      renderBell();
      toast(t('notice_new'));
    });
    // 后台翻好的英文版到了 —— 换过来，英文界面立刻生效。
    s.on('announcement:en', (p) => {
      if (!p || !p.id) return;
      const a = state.announcements.find(x => x.id === p.id);
      if (a) { a.body_en = p.body_en; renderBell(); }
    });
    // 管理员把通报撤回了 —— 铃铛里那条也要跟着消失。
    s.on('announcement:removed', (p) => {
      if (!p || !p.id) return;
      state.announcements = state.announcements.filter(a => a.id !== p.id);
      renderBell();
    });
    s.on('friend:request:resolved', onRequestResolved);
    s.on('friend:added', onFriendAdded);
    s.on('friend:accepted', onFriendAccepted);
    s.on('group:added', onGroupAdded);
    s.on('group:join-request', onGroupJoinRequest);
    s.on('group:request-resolved', onGroupRequestResolved);
    // Jack wiped every message in a group. The server broadcasts this, but
    // nobody was listening — so the other users' clients kept showing the
    // old messages until they refreshed. Clear the local cache and repaint.
    s.on('group:wiped', ({ group_id } = {}) => {
      const gid = Number(group_id);
      if (!Number.isFinite(gid)) return;
      const key = convKey('group', gid);
      if (state.messagesByConv[key]) state.messagesByConv[key] = [];
      // Any other cached conversation that belonged to that group too.
      for (const k of Object.keys(state.messagesByConv)) {
        if (k.startsWith('group:')) state.messagesByConv[k] = [];
      }
      if (state.currentChat && state.currentChat.type === 'group') {
        renderMessages();
      }
      refreshConversations();
      toast(t('admin_wiped_group'));
    });
    s.on('group:renamed', ({ groupId, name }) => {
      const g = state.groups.find(x => x.id === groupId);
      if (g) g.name = name;
      if (state.currentChat && state.currentChat.type === 'group' && state.currentChat.id === groupId) {
        renderChatHeader();
      }
      refreshGroups(); refreshConversations();
    });
    // 群里有人退出了 —— 成员列表和人数要跟着变
    s.on('group:member-left', ({ group_id, user_id }) => {
      refreshGroups(); refreshConversations();
      if (state.currentChat && state.currentChat.type === 'group' && Number(state.currentChat.id) === Number(group_id)) {
        renderMessages();
      }
    });
    s.on('group:owner-changed', ({ group_id, owner_id }) => {
      const g = state.groups.find(x => Number(x.id) === Number(group_id));
      if (g) g.owner_id = owner_id;
    });
    s.on('ai:relay', (d) => {
      // 私聊里的 Jacky Bot 也走这条路：服务器没源了，让这台设备去问。
      if (d && d.ticket) aiRelayRun(d.ticket, d.candidates);
    });
    // Qwen 给这条对话起好名字了 —— 把列表里那一条改掉
    s.on('ai:chat-title', ({ chat_id, title } = {}) => {
      if (!title) return;
      const c = (_aiChats || []).find(x => String(x.id) === String(chat_id));
      if (c) c.title = title;
      else (_aiChats || ( _aiChats = [])).push({ id: chat_id, title });
      aiRenderChats();
      aiUpdateHeadTitle();
    });
    // 群被解散了 —— 把对话收起来
    s.on('group:disbanded', ({ group_id, name }) => {
      dropGroupLocally(group_id);
      refreshGroups(); refreshConversations();
      toast(lang === 'en' ? `Group “${name}” was disbanded` : `群「${name}」已解散`);
    });
  }
  // 当前打开的对话是不是就是它?
  // 注意:服务端发来的群 conv_id 是字符串,currentChat.id 是数字 ——
  // 用 === 比较永远不相等,结果助手(和群友)的回复都落进了「不在当前对话」
  // 的分支:消息进了数组却没上屏,页面上看不到。
  function isCurrentConv(type, id) {
    const ct = state.currentChat;
    if (!ct || ct.type !== type) return false;
    return String(ct.id) === String(id);
  }

  function onSocketMessage(msg) {
    const isMine = msg.sender_id === state.user.id;
    const peerId = currentPeerId(msg);
    const key = convKey(msg.conv_type, msg.conv_type==='user' ? peerId : msg.conv_id);
    const arr = state.messagesByConv[key] || [];
    const isNew = !arr.find(x => x.id === msg.id);
    if (isNew) arr.push(msg);
    state.messagesByConv[key] = arr;
    const inChat = isCurrentConv(msg.conv_type, msg.conv_type === 'user' ? peerId : msg.conv_id);
    if (!isMine) {
      // They just spoke — clear their typing bubble.
      if (state.typingUsers.has(msg.sender_id)) {
        const t = state.typingUsers.get(msg.sender_id);
        if (t) clearTimeout(t.timer);
        state.typingUsers.delete(msg.sender_id);
        renderTyping();
      }
      if (inChat) {
        // 增量追加 —— 整页重建会把历史的入场动画重播一遍,滚动也会跳。
        if (isNew) appendMessageRow(msg, true);
        scrollBottom(); sendReadReceipt(msg);
        // 助手(Jacky Bot)回完话以后,后台再静默同步一次 ——
        // 万一 socket 漏了某条,这里悄悄补上,用户看不到任何刷新痕迹。
        if (isAssistant(msg.sender_username)) softSyncMessages();
      } else {
        refreshConversations();
        // 这条消息用户还没看到 —— 顶上滑下一条横幅,点一下可以快速回复。
        showMessageBanner(msg, peerId);
      }
    } else {
      // 自己发的:socket 那边可能先到,这里补上(已经有了就不重复画)。
      if (inChat && isNew && !document.querySelector(`#chat-messages .msg-row[data-msg-id="${msg.id}"]`)) {
        appendMessageRow(msg, true);
        scrollBottom();
      }
      refreshConversations();
    }
  }
  // ============================================================
  // 新消息弹窗
  // ------------------------------------------------------------
  // 收到「当前对话之外」的新消息时，屏幕中央弹一个 1:1 的小窗：
  // 背景虚化、可以直接快速回复、5 秒后自动收起。
  // 点小窗本身跳到那个对话；点遮罩收起。
  // ============================================================
  const MSG_POPUP_LIFE = 5000;      // 弹窗停留时间
  let _msgPopupBound = false;
  let _msgPopupTimer = null;
  let _msgPopupTick = null;
  let _msgPopupData = null;

  function closeMessagePopup() {
    const box = $('#msg-popup');
    if (box) box.classList.add('hidden');
    if (_msgPopupTimer) { clearTimeout(_msgPopupTimer); _msgPopupTimer = null; }
    if (_msgPopupTick) { clearInterval(_msgPopupTick); _msgPopupTick = null; }
    _msgPopupData = null;
  }

  // mini 聊天窗口里渲染整段聊天记录。
  // 复用主聊天的 .msg-row / .msg-bubble 样式，所以看起来就是聊天窗口
  // 的缩小版，而不是另做的一套。
  function renderPopupLog(log, msgs) {
    if (!log) return;
    log.innerHTML = '';
    if (!msgs || !msgs.length) {
      const empty = document.createElement('div');
      empty.className = 'msg-popup-empty';
      empty.textContent = t('no_messages_yet');
      log.appendChild(empty);
      return;
    }
    for (const m of msgs) {
      const mine = m.sender_id === state.user.id;
      const row = document.createElement('div');
      row.className = 'msg-row ' + (mine ? 'me' : '');
      const u = mine
        ? state.user
        : { id: m.sender_id, username: m.sender_username, avatar_color: m.sender_avatar_color };
      const av = document.createElement('div');
      av.className = 'msg-avatar avatar sm';
      av.style.cssText = avatarBgOf(u);
      av.innerHTML = avatarInner(u);
      const content = document.createElement('div');
      content.className = 'msg-content';
      const bub = document.createElement('div');
      bub.className = 'msg-bubble' + (m.is_deleted ? ' deleted' : '');
      if (m.type === 'image') {
        bub.classList.add('image-bubble');
        bub.innerHTML = `<img class="chat-img" src="${escapeHtml(m.content)}" alt="${t('img_alt')}" loading="lazy" />`;
      } else {
        bub.textContent = m.is_deleted ? t('msg_deleted') : String(m.content || '');
      }
      content.appendChild(bub);
      row.appendChild(av);
      row.appendChild(content);
      log.appendChild(row);
    }
    // 滚到最后一条
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }

  // 收到的这条消息是谁、在哪个对话 —— 横幅和快速回复窗共用。
  function describeIncoming(msg, peerId) {
    const convType = msg.conv_type;
    const convId = convType === 'user' ? peerId : msg.conv_id;
    const isGroup = convType === 'group';
    // 标题：私聊是对方，群聊是群名
    let title = msg.sender_username || '';
    let avatarHtml = escapeHtml(initials(title));
    let avatarBg = '';
    if (isGroup) {
      const g = (state.groups || []).find(x => Number(x.id) === Number(msg.conv_id));
      title = (g && g.name) || t('a_group');
      avatarHtml = t('group_word');
      avatarBg = g && g.icon_color ? `background:linear-gradient(135deg, ${g.icon_color}, ${shade(g.icon_color, -25)});` : '';
    } else {
      const u = (state.friends || []).find(x => Number(x.id) === Number(peerId));
      if (u) { avatarHtml = avatarInner(u); avatarBg = avatarBgOf(u); }
    }
    return { convType, convId, title, avatarHtml, avatarBg, isGroup };
  }

  // ============================================================
  // 新消息横幅 —— 手机通知那样从顶上滑下来
  // ------------------------------------------------------------
  // 收到「当前对话之外」的新消息时,顶部滑下一条横条:
  // 头像 + 谁发的 + 消息摘要。点一下弹出快速回复窗。
  // 5 秒没人理就自己滑回去。
  // ============================================================
  const MSG_BANNER_LIFE = 5000;
  let _msgBannerTimer = null;
  let _msgBannerMsg = null;

  function closeMessageBanner() {
    const b = $('#msg-banner');
    if (b) {
      b.classList.remove('show');
      setTimeout(() => { if (!b.classList.contains('show')) b.classList.add('hidden'); }, 300);
    }
    if (_msgBannerTimer) { clearTimeout(_msgBannerTimer); _msgBannerTimer = null; }
    _msgBannerMsg = null;
  }

  function showMessageBanner(msg, peerId) {
    const box = $('#msg-banner');
    if (!box) return;
    const d = describeIncoming(msg, peerId);
    _msgBannerMsg = { msg, peerId };
    const av = $('#msg-banner-avatar');
    if (av) { av.innerHTML = d.avatarHtml; av.style.cssText = d.avatarBg; }
    const ti = $('#msg-banner-title');
    if (ti) ti.textContent = d.title;
    const bo = $('#msg-banner-body');
    if (bo) bo.textContent = msg.type === 'image' ? t('type_image') : String(msg.content || '').replace(/\s+/g, ' ').slice(0, 60);
    box.classList.remove('hidden');
    // 下一帧再加 show,才有从顶上滑下来的动画。
    requestAnimationFrame(() => box.classList.add('show'));
    if (_msgBannerTimer) clearTimeout(_msgBannerTimer);
    _msgBannerTimer = setTimeout(closeMessageBanner, MSG_BANNER_LIFE);
  }

  function bindMessageBanner() {
    const box = $('#msg-banner');
    if (!box || box.__bound) return;
    box.__bound = true;
    box.addEventListener('click', (e) => {
      if (e.target.closest('#msg-banner-close')) {
        e.stopPropagation();
        closeMessageBanner();
        return;
      }
      const d = _msgBannerMsg;
      if (!d) return;
      closeMessageBanner();
      // 点横幅 → 弹出快速回复窗(带输入框和最近几条)。
      showMessagePopup(d.msg, d.peerId, true);
    });
  }

  // sticky = 用户自己点开的（展开状态）：不再自动收起，一直显示到用户关掉它。
  // 没点开的那种（对方同意好友申请之类的弹窗）还是 5 秒自己收回去。
  async function showMessagePopup(msg, peerId, sticky) {
    const box = $('#msg-popup');
    if (!box) return;
    const keep = !!sticky;
    const d = describeIncoming(msg, peerId);
    const { convType, convId, title, avatarHtml, avatarBg, isGroup } = d;

    const from = $('#msg-popup-from'); if (from) from.textContent = title;
    const sub = $('#msg-popup-sub');
    if (sub) sub.textContent = isGroup
      ? (lang === 'en' ? 'Group chat' : '群聊')
      : (lang === 'en' ? 'Private chat' : '私聊');
    const av = $('#msg-popup-avatar');
    if (av) { av.innerHTML = avatarHtml; av.style.cssText = avatarBg; }
    const badge = $('#msg-popup-badge');
    if (badge) badge.textContent = lang === 'en' ? 'New message' : '新消息';
    const hint = $('#msg-popup-hint');
    if (hint) hint.textContent = keep
      ? t('popup_hint_open')
      : (lang === 'en' ? 'Tap to open the chat · closes in 5s' : '点击打开对话 · 5 秒后自动关闭');

    _msgPopupData = { convType, convId, title, isGroup };

    // 整段聊天记录 —— 小窗口就是聊天窗口的缩小版
    const log = $('#msg-popup-log');
    if (log) {
      log.innerHTML = '<div class="msg-popup-empty">' + (lang === 'en' ? 'Loading…' : '加载中…') + '</div>';
      try {
        const r = await api('/messages?conv_type=' + encodeURIComponent(convType) + '&conv_id=' + encodeURIComponent(convId) + '&limit=50');
        renderPopupLog(log, r.messages || []);
      } catch (e) {
        // 拉不到历史也别把弹窗搞崩，至少把刚才那条显示出来
        renderPopupLog(log, [msg]);
      }
    }

    // 重新计时：又来新消息就把倒计时重置
    if (_msgPopupTimer) clearTimeout(_msgPopupTimer);
    if (_msgPopupTick) clearInterval(_msgPopupTick);
    box.classList.remove('hidden');
    box.classList.toggle('sticky', keep);
    // 下一帧再加 show，才有进场动画
    requestAnimationFrame(() => box.classList.add('show'));

    if (keep) {
      // 展开了：不再倒计时，也不再自动收起 —— 用户说了算。
      const countEl = $('#msg-popup-count');
      const barEl = $('#msg-popup-bar');
      if (countEl) countEl.textContent = '';
      if (barEl) barEl.style.transform = 'scaleX(0)';
      return;
    }
    const t0 = Date.now();
    const countEl = $('#msg-popup-count');
    const barEl = $('#msg-popup-bar');
    _msgPopupTick = setInterval(() => {
      const left = Math.max(0, MSG_POPUP_LIFE - (Date.now() - t0));
      const sec = Math.ceil(left / 1000);
      if (countEl) countEl.textContent = String(sec);
      if (barEl) barEl.style.transform = 'scaleX(' + (left / MSG_POPUP_LIFE).toFixed(3) + ')';
      if (left <= 0) { clearInterval(_msgPopupTick); _msgPopupTick = null; }
    }, 100);
    _msgPopupTimer = setTimeout(() => closeMessagePopup(), MSG_POPUP_LIFE);
  }

  function openMessagePopupTarget() {
    const d = _msgPopupData;
    if (!d) return;
    closeMessagePopup();
    if (d.isGroup) {
      const g = (state.groups || []).find(x => Number(x.id) === Number(d.convId));
      openChat('group', d.convId, d.title, g && g.is_official ? 1 : 0);
    } else {
      openChat('user', d.convId, d.title, 0);
    }
  }

  function bindMessagePopup() {
    if (_msgPopupBound) return;
    _msgPopupBound = true;
    const card = $('#msg-popup-card');
    if (card) {
      card.addEventListener('click', (e) => {
        // 点输入框/发送按钮不要触发「打开对话」
        if (e.target.closest('.msg-popup-reply')) return;
        e.stopPropagation();
        openMessagePopupTarget();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMessagePopupTarget(); }
      });
    }
    const scrim = $('#msg-popup-scrim');
    if (scrim) scrim.addEventListener('click', () => closeMessagePopup());
    const form = $('#msg-popup-reply');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const input = $('#msg-popup-input');
        const text = (input && input.value || '').trim();
        const d = _msgPopupData;
        if (!text || !d) return;
        if (input) { input.value = ''; input.disabled = true; }
        try {
          await api('/messages', {
            method: 'POST',
            body: { conv_type: d.convType, conv_id: d.convId, content: text }
          });
          toast(t('sent'));
          closeMessagePopup();
        } catch (err) {
          if (input) input.disabled = false;
          toast(err.message || t('send_failed'));
        }
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMessagePopup();
    });
  }

  // Somebody wants into one of my groups. Show it — the owner (and Jack)
  // approve it from the group's settings.
  function onGroupJoinRequest(req) {
    if (!req || !req.group_id) return;
    const who = req.username || t('someone');
    toast(lang === 'en'
      ? `${who} wants to join “${req.group_name}”`
      : `${who} 申请加入「${req.group_name}」`);
    state.pendingGroupRequests = state.pendingGroupRequests || {};
    state.pendingGroupRequests[req.group_id] = (state.pendingGroupRequests[req.group_id] || 0) + 1;
    renderGroupRequestBadge();
    refreshGroups();
  }
  function onGroupRequestResolved(r) {
    if (!r) return;
    toast(r.accepted
      ? (lang === 'en' ? `You joined “${r.group_name}”` : `你加入了「${r.group_name}」`)
      : (lang === 'en' ? `The request for “${r.group_name}” was declined` : `「${r.group_name}」的申请被拒绝`));
    refreshGroups();
    refreshRecommended();
  }
  function renderGroupRequestBadge() {
    const badge = $('#group-request-badge');
    if (!badge) return;
    const n = Object.values(state.pendingGroupRequests || {}).reduce((a, b) => a + b, 0);
    badge.textContent = n > 9 ? '9+' : String(n);
    badge.classList.toggle('hidden', !n);
  }

  function onMessageDeleted({ id, conv_type, conv_id }) {
    const peerId = currentPeerId({conv_id});
    const key = convKey(conv_type, conv_type==='user' ? peerId : conv_id);
    const arr = state.messagesByConv[key] || [];
    const m = arr.find(x => x.id === id);
    if (m) { m.is_deleted = true; m.content = ''; }
    if (state.currentChat && convKey(state.currentChat.type, state.currentChat.id) === key) renderMessages();
    refreshConversations();
  }
  function onMessageRead({ conv_type, conv_id, user_id, last_read_msg_id }) {
    if (user_id === state.user.id) return;
    const peerId = currentPeerId({conv_id});
    const key = convKey(conv_type, conv_type==='user' ? peerId : conv_id);
    const arr = state.messagesByConv[key] || [];
    for (const m of arr) {
      if (m.sender_id === state.user.id && m.id <= last_read_msg_id) {
        if (!m.read_by) m.read_by = [];
        if (!m.read_by.includes(user_id)) m.read_by.push(user_id);
      }
    }
    if (state.currentChat && convKey(state.currentChat.type, state.currentChat.id) === key) renderMessages();
  }
  function onUserPresence({ user_id, online }) {
    if (online) state.online.add(Number(user_id)); else state.online.delete(Number(user_id));
    renderChats();
    // id 一边是字符串一边是数字 —— 直接比永远不相等,头部就永远不刷新。
    if (state.currentChat && state.currentChat.type === 'user'
        && String(state.currentChat.id) === String(user_id)) renderChatHeader();
  }
  function onUserUpdated(u) {
    const f = state.friends.find(f => f.id === u.id);
    if (f) Object.assign(f, u);
    if (state.user && state.user.id === u.id) Object.assign(state.user, u);
    renderChats();
  }
  function onFriendRequest(req) {
    state.requests.unshift({id:req.id, from_id:req.from.id, from_username:req.from.username, from_avatar:req.from.avatar, from_avatar_emoji:req.from.avatar_emoji, from_avatar_color:req.from.avatar_color, created_at:req.created_at});
    state.unreadRequests++; renderBell();
    toast(t('toast_friend_req', req.from.username));
  }
  function onRequestResolved(payload) {
    const r = state.requests.find(x => x.id===payload.id);
    if (r) {
      r.status = payload.accept ? 'accepted' : 'rejected';
      toast(payload.accept ? t('toast_req_accepted') : t('toast_req_rejected'));
      if (payload.accept) refreshFriends().then(refreshConversations);
    }
  }
  function onFriendAdded(u) {
    if (!state.friends.some(f => f.id===u.id)) {
      state.friends.push({id:u.id, username:u.username, avatar:u.avatar, bio:u.bio, avatar_color:u.avatar_color});
      renderChats(); refreshConversations(); toast(t('toast_new_friend', u.username));
    }
  }
  // 对方同意了好友申请 —— 弹一条跟群聊新消息一样的提醒,
  // 里面能直接回消息(他们已经是好友了,会话随时能开)。
  function onFriendAccepted(payload) {
    const by = payload.by || {};
    if (!by.id) return;
    const name = by.username || '';
    const fake = {
      conv_type: 'user',
      conv_id: `u_${Math.min(state.user.id, by.id)}_${Math.max(state.user.id, by.id)}`,
      sender_id: by.id,
      sender_username: name,
      content: t('friend_accepted_msg', name),
      type: 'text',
    };
    showMessagePopup(fake, by.id);
    refreshFriends().then(refreshConversations);
  }
  function onGroupAdded(g) {
    if (!state.groups.some(x => x.id===g.groupId)) {
      state.groups.push({id:g.groupId, name:g.name, is_official:0, owner_id:null});
      renderChats(); refreshConversations(); toast(t('toast_new_group', g.name));
    }
  }
  function onTypingStart({ conv_type, conv_id, user_id, username }) {
    if (user_id === state.user.id) return;
    const peerId = currentPeerId({conv_id});
    const key = convKey(conv_type, conv_type==='user' ? peerId : conv_id);
    if (state.currentChat && convKey(state.currentChat.type, state.currentChat.id) === key) {
      const existing = state.typingUsers.get(user_id);
      if (existing) clearTimeout(existing.timer);
      // 这个定时器只是「对方断线了」的保险 —— 正常情况下服务端答完会发
      // typing:stop。原来只等 8 秒，模型要十几秒才答完，于是「正在输入」
      // 先消失了，消息过好几秒才蹦出来。
      const timer = setTimeout(() => onTypingStop({ conv_type, conv_id, user_id }), 60000);
      state.typingUsers.set(user_id, { username, timer });
      renderTyping();
    }
  }
  function onTypingStop({ conv_type, conv_id, user_id }) {
    const t2 = state.typingUsers.get(user_id);
    if (t2) { clearTimeout(t2.timer); state.typingUsers.delete(user_id); }
    renderTyping();
  }

  // The line that says who is typing. It lives under the messages, so
  // it reads as part of the conversation rather than as a banner.
  function renderTyping() {
    const box = $('#typing-indicator');
    if (!box) return;
    const names = [];
    for (const [uid, v] of state.typingUsers) {
      if (v && v.username) names.push(v.username);
    }
    const hint = $('#qwen-hint');
    if (!names.length) {
      box.classList.add('hidden'); box.innerHTML = '';
      // Let the hint bar decide for itself whether it belongs here —
      // it only shows inside a group.
      updateMentionButton();
      return;
    }
    const who = names.length === 1 ? names[0] : t('someone');
    const verb = t('is_typing');
    box.innerHTML = '<span class="typing-dots"><i></i><i></i><i></i></span><span>' +
      escapeHtml(who + ' ' + verb) + '</span>';
    box.classList.remove('hidden');
    // The hint bar and the typing bubble share one slot.
    if (hint) hint.classList.add('hidden');
  }

  // ---------- refresh ----------
  async function refreshFriends() { try { state.friends = (await api('/friends')).friends || []; } catch { state.friends = []; } }
  async function refreshGroups()  { try { state.groups  = (await api('/groups')).groups   || []; } catch { state.groups  = []; } }
  async function refreshRequests() { try { state.requests = (await api('/friend/requests')).requests || []; } catch { state.requests = []; } }
  async function refreshAnnouncements() { try { state.announcements = (await api('/announcements')).announcements || []; } catch { state.announcements = []; } }
  async function refreshGroupRequests() { try { state.groupRequests = (await api('/groups/requests')).requests || []; } catch { state.groupRequests = []; } }
  // 打开/关闭通知中心 —— 它是整页，不是弹窗。
  function openNoticeCenter() {
    const view = $('#notice-view');
    if (!view) return;
    view.classList.remove('hidden');
    view.closest('.app-shell')?.classList.add('notice-open');
    renderNoticeCenter();
    renderNoticeDetail();
    refreshGroupRequests().then(() => { renderNoticeCenter(); renderNoticeDetail(); });
  }
  function closeNoticeCenter() {
    const v = $('#notice-view');
    if (v) { v.classList.add('hidden'); v.classList.remove('detail-open'); }
    v?.closest('.app-shell')?.classList.remove('notice-open');
    _noticeSel = null;
  }
  // 铃铛只负责「打开」—— 顶栏和文档级委托都会响应同一次点击，
  // 用 toggle 会被开一次关一次，白点。关闭走返回键 / ESC。
  function toggleNoticeCenter() {
    const view = $('#notice-view');
    if (!view) return;
    if (view.classList.contains('hidden')) openNoticeCenter();
  }

  // 打开铃铛就算看过 —— 未读角标只留还没打开过的。
  async function markAnnouncementsRead() {
    const ids = state.announcements.filter(a => !a.is_read).map(a => a.id);
    if (!ids.length) return;
    for (const a of state.announcements) a.is_read = 1;
    renderBell();
    try { await api('/announcements/read', { method: 'POST', body: { ids } }); } catch (e) { /* 角标已清，失败也不回滚 */ }
  }
  async function refreshConversations() {
    try {
      const r = await api('/conversations');
      state.conversations = r.conversations || [];
      renderChats();
    } catch (e) {
      // Surface the failure instead of silently rendering an empty list.
      console.error('[VVeChat] conversations failed:', e && e.message);
      const list = $('#chats-list');
      if (list && !state.conversations.length) {
        list.innerHTML = `<li style="padding:14px;color:var(--danger);font-size:12px;line-height:1.5">
          ${t('conv_load_failed')}<br><span style="opacity:.7;font-size:11px">${escapeHtml(e && e.message || 'unknown')}</span>
        </li>`;
      }
      toast(t('conv_load_failed_reason', e && e.message || ''));
    }
  }
  async function refreshOnlineStatus() {
    // 好友 + 群 + **正在聊的人** —— 少了最后一项,没加好友的聊天对象永远是离线。
    const ids = [...state.friends.map(f => f.id),
                 ...state.groups.map(g => g.id),
                 ...state.conversations.filter(c => c.type === 'user').map(c => c.id),
                 state.user.id];
    if (!ids.length) return;
    try { const r = await api(`/users/status?ids=${ids.join(',')}`); state.online.clear(); for (const [uid, on] of Object.entries(r.status)) if (on) state.online.add(Number(uid)); } catch {}
  }
  async function refreshAll() {
    // Each refresher already swallows its own error, but Promise.all would
    // still reject if one of them throws synchronously — never let that stop
    // renderAll() from running.
    try {
      await Promise.all([
        refreshFriends().catch(e => console.error('friends', e)),
        refreshGroups().catch(e => console.error('groups', e)),
        refreshRequests().catch(e => console.error('requests', e)),
        refreshAnnouncements().catch(e => console.error('announcements', e)),
        refreshGroupRequests().catch(e => console.error('groupRequests', e)),
        refreshConversations().catch(e => console.error('conversations', e)),
      ]);
      await refreshOnlineStatus();
    } catch (e) {
      console.error('[VVeChat] refreshAll failed:', e);
    }
    renderAll();
  }

  // ============================================================
  // Mobile main menu — the FAB morphs into a vertical sheet.
  //
  // The desktop topbar keeps its original DOM and layout. On narrow
  // screens we PHYSICALLY MOVE the topbar buttons into the sheet and
  // move them back on resize, so the desktop markup is never altered.
  //
  // Interaction depth:
  //   1) circular FAB with three lines  (this button)
  //   2) vertical sheet holding the original topbar buttons
  //   3) tapping a sheet item opens the app's existing modal
  //      (profile / friend requests / search / theme) — the "third level"
  // ============================================================
  const MOBILE_BP = 820;           // must match the CSS breakpoint
  const MOBILE_MENU_KEYS = [
    'btn-bell', 'btn-plus', 'btn-lang', 'btn-logout',
    'btn-guide', 'theme-menu-wrap', 'topbar-jack-pill'
  ];
  let _mobileMenuBound = false;
  let _mobileMenuOpen = false;
  let _mobileMenuMoved = false;

  function isMobileLayout() {
    return window.innerWidth <= MOBILE_BP;
  }

  // Labels for the sheet entries. The icons alone (avatar / bell / search /
  // logout / theme) are cryptic on a phone, so each gets a text label that
  // only exists inside the sheet.
  // The sheet labels are i18n keys, resolved at render time — the language
  // can change while the sheet is open.
  const MOBILE_MENU_LABELS = {
    'btn-guide': 'guide_open',
    'btn-bell': 'notice_center',
    'btn-plus': 'search_add',
    'btn-lang': 'lang_switch',
    'btn-logout': 'log_out',
    'theme-menu-wrap': 'toggle_theme',
    // 手机端底栏只留四个，WebHub 和设置从左上角这个折叠菜单进。
    'mm-webhub': 'nav_webhub',
    'mm-settings': 'nav_settings'
  };

  function labelMobileMenuItems(sheet) {
    for (const [id, text] of Object.entries(MOBILE_MENU_LABELS)) {
      const el = document.getElementById(id);
      if (!el) continue;
      const host = (el.classList.contains('theme-toggle')) ? el.parentElement : el;
      let tag = host.querySelector('.mm-label');
      if (!tag) {
        tag = document.createElement('span');
        tag.className = 'mm-label';
        host.appendChild(tag);
      }
      tag.textContent = t(text);
    }
    // The Jack shield pill is decorative — label it too.
    const pill = document.getElementById('topbar-jack-pill');
    if (pill) {
      let tag = pill.querySelector('.mm-label');
      if (!tag) {
        tag = document.createElement('span');
        tag.className = 'mm-label';
        pill.appendChild(tag);
      }
      tag.textContent = t('admin_word');
    }
  }

  // Move the real topbar buttons into the sheet (mobile) or back out (desktop).
  function syncMobileMenuLayout() {
    const sheet = $('#mobile-menu-sheet');
    const right = $('.topbar-right');
    if (!sheet || !right) return;
    const mobile = isMobileLayout();
    if (mobile && !_mobileMenuMoved) {
      // The sheet must live at BODY level, not inside .topbar-right.
      // .topbar carries z-index:5, which creates a stacking context, so a
      // child with z-index:1500 still sits BELOW a body-level scrim at
      // z-index:1400 — the scrim covered the sheet and ate every tap.
      if (sheet.parentElement !== document.body) {
        document.body.appendChild(sheet);
      }
      for (const id of MOBILE_MENU_KEYS) {
        const el = document.getElementById(id);
        if (!el) continue;
        // Remember where it came from so we can restore it exactly.
        if (!el.dataset.mmHome) el.dataset.mmHome = el.parentElement ? el.parentElement.id || '' : '';
        sheet.appendChild(el);
      }
      _mobileMenuMoved = true;
      labelMobileMenuItems(sheet);
      closeMobileMenu(true);
    } else if (!mobile && _mobileMenuMoved) {
      // Put the sheet back where it came from.
      if (sheet.parentElement !== right) right.appendChild(sheet);
      for (const id of MOBILE_MENU_KEYS) {
        const el = document.getElementById(id);
        if (!el) continue;
        // Put it back in .topbar-right, before the FAB so the order matches
        // the original desktop markup.
        right.insertBefore(el, right.firstChild);
      }
      _mobileMenuMoved = false;
      closeMobileMenu(true);
    } else if (mobile && _mobileMenuMoved) {
      // Already in mobile mode — but a button may have been re-created
      // (the Jack pill is rebuilt on every avatar render). Pull any
      // stragglers that are sitting in the bar back into the sheet.
      for (const id of MOBILE_MENU_KEYS) {
        const el = document.getElementById(id);
        if (el && el.parentElement !== sheet) sheet.appendChild(el);
      }
    }
  }

  // A scrim dims the page behind the open menu so the sheet reads as its
  // own layer. Tapping it closes the menu.
  function mobileMenuScrim() {
    let scrim = document.getElementById('mobile-menu-scrim');
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.id = 'mobile-menu-scrim';
      scrim.className = 'mobile-menu-scrim';
      scrim.addEventListener('click', () => closeMobileMenu());
      document.body.appendChild(scrim);
    }
    return scrim;
  }

  function openMobileMenu() {
    if (_mobileMenuOpen) return;
    const sheet = $('#mobile-menu-sheet');
    const fab = $('#btn-mobile-menu');
    if (!sheet || !fab) return;
    _mobileMenuOpen = true;
    sheet.hidden = false;
    // Force a reflow so the transition actually runs.
    void sheet.offsetWidth;
    sheet.classList.add('open');
    fab.classList.add('active');
    fab.setAttribute('aria-expanded', 'true');
    mobileMenuScrim().classList.add('open');
  }

  function closeMobileMenu(instant) {
    const sheet = $('#mobile-menu-sheet');
    const fab = $('#btn-mobile-menu');
    if (!sheet || !fab) return;
    _mobileMenuOpen = false;
    fab.classList.remove('active');
    fab.setAttribute('aria-expanded', 'false');
    document.getElementById('mobile-menu-scrim')?.classList.remove('open');
    if (instant) {
      sheet.classList.remove('open');
      sheet.hidden = true;
    } else {
      sheet.classList.remove('open');
      // Wait out the collapse animation before hiding from the a11y tree.
      setTimeout(() => { if (!_mobileMenuOpen) sheet.hidden = true; }, 260);
    }
  }

  function toggleMobileMenu() {
    if (_mobileMenuOpen) closeMobileMenu();
    else openMobileMenu();
  }

  function ensureMobileMenuBound() {
    if (_mobileMenuBound) return;
    _mobileMenuBound = true;

    document.addEventListener('click', (e) => {
      const fab = e.target.closest('#btn-mobile-menu');
      if (fab) {
        e.preventDefault();
        e.stopPropagation();
        toggleMobileMenu();
        return;
      }
      // Clicking a sheet item = the third level: run the original action and
      // let the sheet collapse behind the modal.
      if (_mobileMenuOpen) {
        const item = e.target.closest('#mobile-menu-sheet .icon-btn, #mobile-menu-sheet .theme-toggle, #mobile-menu-sheet .admin-pill');
        if (item) {
          // Let the button's own handler run first, then collapse the sheet.
          setTimeout(() => closeMobileMenu(), 60);
          return;
        }
        // Tap anywhere else → collapse.
        if (!e.target.closest('#mobile-menu-sheet')) closeMobileMenu();
      }
    }, true);

    // The theme menu is a dropdown inside the sheet; keep it from closing
    // the sheet when the user picks a theme.
    document.addEventListener('click', (e) => {
      if (!_mobileMenuOpen) return;
      if (e.target.closest('#theme-menu')) e.stopPropagation();
    }, true);

    let rzTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(() => {
        syncMobileMenuLayout();
      }, 120);
    });

    syncMobileMenuLayout();
  }

  // The identity card opens the profile modal.
  let _sideMeBound = false;
  function ensureSideMeBound() {
    if (_sideMeBound) return;
    _sideMeBound = true;
    document.addEventListener('click', (e) => {
      const card = e.target.closest('#side-me, #list-me');
      if (!card) return;
      e.preventDefault(); e.stopPropagation();
      if (state.user) openProfileModal(state.user);
    }, true);
  }

  // ============================================================
  // Qwen panel
  // ------------------------------------------------------------
  // The user's message goes to the server relay, the relay streams back
  // the reasoning trace and the answer, and we render them here:
  //   • the reasoning trace is written as it arrives, in its own card
  //   • the answer is typed out, one character every 100ms (as requested)
  // While waiting for the first token we show a "Thinking…" indicator
  // with three breathing dots.
  // ============================================================
  const AI_TYPE_MS = 10;           // 0.01s per character
  let _aiBusy = false;

  // ------------------------------------------------------------
  // Preferences: which model, 深度思考 on/off, 思考档位, 搜索 on/off.
  // They survive a reload — a chat app that forgets your model every
  // time you open it is annoying to use.
  // ------------------------------------------------------------
  const AI_PREF_KEY = 'vve:ai-prefs';
  function aiPrefs() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(AI_PREF_KEY) || '{}') || {}; } catch (_) { p = {}; }
    return {
      model: typeof p.model === 'string' ? p.model : '',
      thinking: p.thinking === true,
      level: ['low', 'medium', 'high'].includes(p.level) ? p.level : 'medium',
      search: p.search === true
    };
  }
  function aiSetPrefs(patch) {
    const next = Object.assign(aiPrefs(), patch || {});
    try { localStorage.setItem(AI_PREF_KEY, JSON.stringify(next)); } catch (_) {}
  }

  // The catalogue the server reports. Each entry carries the model's
  // capabilities, so the UI only offers what the model can really do.
  let _aiModels = [];
  function aiModelById(id) { return _aiModels.find((m) => m.id === id) || null; }
  // The model that is selected right now (the DOM is the source of truth).
  function aiCurrentModel() {
    const sel = $('#ai-model');
    const id = (sel && sel.value) || aiPrefs().model;
    return aiModelById(id);
  }

  function aiLogEl() { return $('#ai-log'); }
  // 模型有时候会在推理前面自己写一行 "Reasoning:" / "思考过程："。
  // 卡片上只剩三个点了，这种标签行只会碍眼 —— 把它去掉。
  // 只看第一行：正文里提到的 reasoning 是内容的一部分，不动。
  const AI_THINK_LABELS = [
    'reasoning', 'reasoning:', 'reasoning trace', 'thinking', 'thinking:',
    'thought', 'thoughts', 'thought process', 'chain of thought',
    '思考', '思考:', '思考过程', '思考过程:', '推理', '推理:', '推理过程',
  ];
  function aiStripThinkLabel(text) {
    if (typeof text !== 'string' || !text) return text;
    const nl = text.indexOf('\n');
    const first = nl >= 0 ? text.slice(0, nl) : text;
    const rest = nl >= 0 ? text.slice(nl + 1) : '';
    const head = first.replace(/^[\s#*_~>\-]+/, '').replace(/[\s#*_~]+$/, '')
      .replace(/[:：]$/, '').trim().toLowerCase();
    if (!head) return text;
    if (AI_THINK_LABELS.includes(head)) return rest.replace(/^\s+/, '');
    return text;
  }


  // ---------- auto-scroll that yields to the reader ----------
  // While the model streams, the transcript grows. Forcing the view to the
  // bottom on every character made it impossible to scroll UP and read an
  // earlier answer while the model was still working — the view yanked
  // itself back down.
  //
  // The rule: follow the output ONLY while the reader is parked at the
  // bottom. The moment they scroll up, stop moving. Content growing does
  // not fire a scroll event (scrollTop does not change), so the flag
  // reliably distinguishes "the reader scrolled up" from "more text
  // arrived".
  let _aiSticky = true;

  function aiInitSticky() {
    const log = aiLogEl();
    if (!log || log.__stickyBound) return;
    log.__stickyBound = true;
    log.addEventListener('scroll', () => {
      const gap = log.scrollHeight - log.scrollTop - log.clientHeight;
      _aiSticky = gap < 60;
    }, { passive: true });
  }

  function aiAutoScroll(force) {
    const log = aiLogEl();
    if (!log) return;
    if (force || _aiSticky) log.scrollTop = log.scrollHeight;
  }

  function aiAppendBlock(kind) {
    const log = aiLogEl();
    if (!log) return null;
    const welcome = log.querySelector('.ai-welcome');
    if (welcome) welcome.remove();
    const row = document.createElement('div');
    row.className = 'ai-row ' + kind;
    if (kind === 'think') {
      row.innerHTML = `<div class="ai-think-head">
          <span class="ai-think-dots"><i></i><i></i><i></i></span>
        </div>
        <div class="ai-think-body"></div>`;
    } else if (kind === 'user') {
      row.innerHTML = `<div class="ai-bubble user"></div>`;
    } else {
      row.innerHTML = `<div class="ai-bubble bot"></div>`;
    }
    log.appendChild(row);
    aiAutoScroll();
    return row;
  }

  // The thinking is over: the title becomes 「思考过程」 and the three
  // dots stop pulsing — they were a "still working" signal, and it is
  // noise once the answer is on screen.
  function aiFinishThinking() {
    const row = $('.ai-row.think');
    if (!row || row.classList.contains('think-done')) return;
    row.classList.add('think-done');
  }

  // Type text into an element one character at a time.
  // The element is CLEARED first: the reasoning card has already been
  // filled with the raw trace while it streamed in, and appending on top
  // of that duplicated the whole paragraph.
  function aiType(el, text, speed) {
    return new Promise((resolve) => {
      if (!el) return resolve();
      el.textContent = '';
      if (!text) return resolve();
      // One text node, appended to — `el.textContent += ch` re-parses the
      // whole element on every character, which is O(n²) and visibly
      // stutters once the answer gets long.
      const node = document.createTextNode('');
      el.appendChild(node);
      const scroll = () => aiAutoScroll();
      let i = 0;
      // The upstream likes to open with a newline or two. Writing them
      // one by one would show a blank first line that grows as the
      // answer types — skip them before the first character lands.
      while (i < text.length && /\s/.test(text.charAt(i)) && text.charAt(i) !== '\n') i++;
      while (i < text.length && text.charAt(i) === '\n') i++;
      const step = () => {
        if (i >= text.length) return resolve();
        node.appendData(text.charAt(i));
        i++;
        // Scrolling on every character forces a reflow each tick; every
        // eighth one is smooth enough to look identical.
        if ((i & 7) === 0) scroll();
        if (i >= text.length) { scroll(); return resolve(); }
        setTimeout(step, speed);
      };
      step();
    });
  }

  function aiSetStatus(text, cls) {
    const el = $('#ai-status');
    if (!el) return;
    el.textContent = text;
    el.className = 'ai-head-sub' + (cls ? ' ' + cls : '');
  }

  // "1 member" / "2 members" — English needs the plural.
  function memberCountLabel(n) {
    const num = Number(n) || 0;
    if (lang === 'zh') return num + ' 人';
    return num + (num === 1 ? ' member' : ' members');
  }

  // The provider label comes from the server, which ships both languages.
  // Pick the one that matches the interface language.
  function aiProviderLabel(m) {
    if (!m) return '';
    return lang === 'en' ? (m.providerLabelEn || m.providerLabel || '') : (m.providerLabel || '');
  }
  // Fill the model dropdown. There is exactly ONE entry — Jacky Bot.
  // The Qwen 型号全部下沉到服务端：用户看到的是「谁在答」，
  // 不是「底下用的哪个引擎」。真正能调的是思考档位。
  function aiFillModels(models, defaultId) {
    const sel = $('#ai-model');
    if (!sel) return;
    const list = models && models.length ? models : [{ id: 'jacky', label: 'Jacky Bot', ready: true }];
    const prefs = aiPrefs();
    const wanted = list.some((m) => m.id === prefs.model)
      ? prefs.model
      : (list.some((m) => m.id === defaultId) ? defaultId : list[0].id);
    sel.innerHTML = '';
    for (const m of list) {
      const o = document.createElement('option');
      o.value = m.id;
      o.textContent = m.label + (m.ready ? '' : t('need_key_suffix'));
      sel.appendChild(o);
    }
    sel.value = wanted;
    if (!sel.value) sel.value = list[0].id;
    aiSetPrefs({ model: sel.value });
  }

  // Match the toolbar to what the selected model can actually do:
  //   深度思考 → on / off / "自带思考，不可关"
  //   思考档位 → only for models that accept a thinking budget
  //   搜索     → on / off
  // The 深度思考 and 搜索 buttons were removed from the toolbar, so the
  // only thing left to sync is the model dropdown itself. The models that
  // can think now always do (the server decides), and search is off unless
  // the model performs it on its own.
  function aiSyncTools() {
    const cur = aiCurrentModel();
    const prefs = aiPrefs();
    const sel = $('#ai-model');
    if (sel && cur && sel.value !== cur.id) sel.value = cur.id;
    // 思考档位:用户选的低/中/高要反映到下拉框上。
    const lvl = $('#ai-level');
    if (lvl && lvl.value !== prefs.level) lvl.value = prefs.level;
    // Keep the stored preferences consistent with the new behaviour so a
    // stale "thinking: off" from an earlier session cannot silence the
    // reasoning trace.
    if (prefs.thinking !== true) {
      prefs.thinking = true;
      try { localStorage.setItem('vve:ai-prefs', JSON.stringify(prefs)); } catch (_) {}
    }
  }

  // ============================================================
  // AI conversation list (the DeepSeek-style sidebar)
  // ============================================================
  let _aiChats = [];
  let _aiChatId = null;
  // 当前对话是不是空的 —— 空对话才显示问候语。
  let _aiChatEmpty = true;

  // 助手打招呼的句子。每次打开助手都随机挑一句，中英文各一套。
  const AI_GREETINGS_ZH = [
    '有什么可以帮你？',
    '在的,说吧。',
    '今天想聊点什么？',
    '需要我做什么？',
    '随时待命,问点什么吧。',
    '我在,尽管开口。',
    '有问题尽管问。',
    '开工吧 —— 想让我干点什么？',
    '来活儿了?我准备好了。',
    '说吧,我听着呢。'
  ];
  const AI_GREETINGS_EN = [
    'What can I help with?',
    "I'm here — what's up?",
    'What are we working on today?',
    'What can I do for you?',
    'Ready when you are. Ask me anything.',
    "Shoot — what's on your mind?",
    'Hit me with a question.',
    "Let's get started. What do you need?",
    'Got a task? I am ready.',
    'Go ahead, I am listening.'
  ];
  // An untitled chat is stored server-side as the literal 「新对话」.
  // Treat that as "no title" so the English UI shows "New chat".
  function aiChatTitle(c) {
    const raw = (c && c.title) || '';
    if (!raw || raw === '新对话') return t('ai_new_chat_title');
    return raw;
  }
  function aiGreeting() {
    const list = lang === 'en' ? AI_GREETINGS_EN : AI_GREETINGS_ZH;
    return list[Math.floor(Math.random() * list.length)];
  }
  function aiWelcomeHtml() {
    return '<div class="ai-welcome"><p class="ai-welcome-title">' + escapeHtml(aiGreeting()) + '</p>' +
      '<p class="ai-welcome-hint">' + escapeHtml(t('ai_free_hint')) + '</p></div>';
  }
  // 手机版的顶栏显示当前对话的名字(照 P1),桌面版还是「Qwen」。
  function aiUpdateHeadTitle() {
    const el = $('#ai-head-title');
    if (!el) return;
    if (window.innerWidth > 820) { el.textContent = 'AI'; return; }
    const c = (_aiChats || []).find(x => String(x.id) === String(_aiChatId));
    el.textContent = (c && c.title && c.title !== '新对话') ? c.title : 'AI';
  }

  function aiRenderWelcome() {
    const log = aiLogEl();
    if (!log) return;
    log.innerHTML = aiWelcomeHtml();
  }

  async function aiLoadChats() {
    try {
      const r = await api('/ai/chats');
      _aiChats = r.chats || [];
    } catch (e) {
      _aiChats = [];
    }
    aiRenderChats();
    aiUpdateHeadTitle();
  }

  // Group the chats the way a chat app does: 今天 / 昨天 / 更早.
  function aiGroupLabel(ts) {
    const d = new Date(ts);
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (ts >= startOfToday) return t('ai_today');
    if (ts >= startOfToday - 86400000) return t('ai_yesterday');
    if (ts >= startOfToday - 7 * 86400000) return t('ai_this_week');
    if (ts >= startOfToday - 30 * 86400000) return t('ai_this_month');
    return t('ai_earlier');
  }

  function aiRenderChats() {
    const list = $('#ai-chat-list');
    if (!list) return;
    list.innerHTML = '';
    if (!_aiChats.length) {
      const empty = document.createElement('div');
      empty.className = 'ai-chat-empty';
      empty.textContent = t('ai_no_chats');
      list.appendChild(empty);
      return;
    }
    let lastGroup = null;
    for (const c of _aiChats) {
      const g = aiGroupLabel(c.updated_at || c.created_at);
      if (g !== lastGroup) {
        lastGroup = g;
        const h = document.createElement('div');
        h.className = 'ai-chat-group';
        h.textContent = g;
        list.appendChild(h);
      }
      const item = document.createElement('div');
      item.className = 'ai-chat-item' + (String(c.id) === String(_aiChatId) ? ' active' : '');
      const title = document.createElement('span');
      title.className = 'ai-chat-title';
      title.textContent = aiChatTitle(c);
      title.title = aiChatTitle(c);
      const del = document.createElement('button');
      del.className = 'ai-chat-del';
      del.type = 'button';
      del.title = t('ai_delete_chat');
      del.setAttribute('aria-label', t('ai_delete_chat'));
      del.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`;
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        await aiDeleteChat(c.id);
      });
      item.appendChild(title);
      item.appendChild(del);
      item.addEventListener('click', () => aiOpenChat(c.id));
      list.appendChild(item);
    }
  }

  async function aiOpenChat(chatId) {
    _aiChatId = chatId;
    aiRenderChats();
    aiUpdateHeadTitle();
    const log = aiLogEl();
    if (log) log.innerHTML = '';
    try {
      const r = await api(`/ai/chats/${chatId}`);
      const msgs = r.messages || [];
      for (const m of msgs) {
        if (m.role === 'user') {
          const row = aiAppendBlock('user');
          const b = row && row.querySelector('.ai-bubble');
          if (b) b.textContent = m.content;
        } else {
          // The assistant's turn: reasoning card first (if any), then answer.
          if (m.reasoning) {
            const row = aiAppendBlock('think');
            const body = row && row.querySelector('.ai-think-body');
            // A trace that is already finished must not look like it is
            // still going: freeze the three dots.
            if (row) row.classList.add('think-done');
            if (body) body.textContent = aiStripThinkLabel(m.reasoning);
          }
          const row = aiAppendBlock('bot');
          const b = row && row.querySelector('.ai-bubble');
          if (b) b.textContent = m.content;
        }
      }
      _aiChatEmpty = !msgs.length;
      if (!msgs.length) {
        const w = document.createElement('div');
        w.className = 'ai-welcome';
        w.innerHTML = '<p class="ai-welcome-title">' + escapeHtml(aiGreeting()) + '</p>' +
          '<p class="ai-welcome-hint">' + escapeHtml(t('ai_free_hint')) + '</p>';
        if (log) { const old = log.querySelector('.ai-welcome'); if (old) old.remove(); log.appendChild(w); }
      }
      if (log) aiAutoScroll(true);
    } catch (e) {
      toast(e.message || t('ai_load_chat_failed'));
    }
  }

  async function aiNewChat() {
    if (_aiBusy) return;
    try {
      const r = await api('/ai/chats', { method: 'POST', body: { model: (aiCurrentModel() || {}).id || '' } });
      _aiChatId = r.chat ? r.chat.id : null;
      await aiLoadChats();
      _aiChatEmpty = true;
      aiRenderWelcome();
      aiUpdateHeadTitle();
    } catch (e) {
      toast(e.message || t('ai_new_chat_failed'));
    }
  }

  async function aiDeleteChat(chatId) {
    try {
      await api(`/ai/chats/${chatId}`, { method: 'DELETE' });
      if (String(chatId) === String(_aiChatId)) {
        _aiChatId = null;
        _aiChatEmpty = true;
        aiRenderWelcome();
      }
      await aiLoadChats();
    } catch (e) {
      toast(e.message || t('delete_failed'));
    }
  }

  // ============================================================
  // 客户端直连 —— 用自己的网络去问免密钥源
  // ------------------------------------------------------------
  // 机房 IP 被公共端点限流，用户自己的设备没有这问题：
  // 让浏览器直接去问（上游都发 CORS 头），再把答案交给服务器存起来。
  // 用户不用注册、不用付费、不用配密钥。
  // ============================================================
  async function aiRelayFetch(c) {
    const r = await fetch(c.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(c.body)
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json().catch(() => null);
    const ch = j && j.choices && j.choices[0];
    const m = ch && (ch.message || ch);
    let text = '';
    if (m) {
      if (typeof m.content === 'string') text = m.content;
      else if (Array.isArray(m.content)) {
        text = m.content.map((x) => (x && (x.text || x.content)) || '').join('');
      } else if (m.text) text = m.text;
    }
    text = String(text || '').trim();
    if (!text) throw new Error('empty answer');
    return {
      text,
      reasoning: String((m && (m.reasoning_content || m.reasoning)) || ''),
      model: c.model || ''
    };
  }

  async function aiRelayPost(ticket, payload) {
    try {
      await fetch(API_BASE + '/api/ai/relay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + state.token },
        body: JSON.stringify(Object.assign({ ticket }, payload || {}))
      });
    } catch (_) {}
  }

  // 挨个试：第一个答上来的就用它，全挂了再告诉服务器。
  async function aiRelayRun(ticket, candidates) {
    let last = 'no answer';
    for (const c of (candidates || [])) {
      try {
        const out = await aiRelayFetch(c);
        await aiRelayPost(ticket, { text: out.text, reasoning: out.reasoning, model: out.model });
        return;
      } catch (e) {
        last = String((e && e.message) || e);
      }
    }
    await aiRelayPost(ticket, { error: last });
  }

  async function aiCheckStatus() {
    try {
      const r = await api('/ai/status');
      const models = r.models || [];
      _aiModels = models;
      state.aiSources = models;
      state.aiModels = models;
      state.aiProviders = r.providers || [];

      aiFillModels(models, r.defaultModel);
      aiSyncTools();

      const cur = aiCurrentModel();
      const readyCount = models.filter((m) => m.ready).length;
      if (cur) {
        aiSetStatus(
          `${cur.label}${cur.ready ? '' : t('no_key_suffix')}`,
          cur.ready ? 'ok' : 'warn'
        );
      } else if (readyCount) {
        aiSetStatus(t('models_available', readyCount), 'ok');
      } else if (r.clientRelay) {
        // 不用配密钥也能聊 —— 走用户自己的网络。
        aiSetStatus(t('ai_free_ready'), 'ok');
      } else {
        aiSetStatus(t('no_qwen_source'), 'warn');
      }

      state.aiReady = readyCount > 0;
    } catch (e) {
      aiSetStatus(t('relay_unavailable'), 'warn');
    }
  }

  async function aiSend(text) {
    if (_aiBusy) return;
    const msg = String(text || '').trim();
    if (!msg) return;
    _aiBusy = true;
    const sendBtn = $('#ai-send');
    // While the model works the send button becomes a STOP button: the same
    // blue disc, with a white rounded square inside it. Tapping it aborts
    // the request.
    if (sendBtn) {
      sendBtn.classList.add('stopping');
      sendBtn.title = t('stop_generating');
      sendBtn.setAttribute('aria-label', t('stop_generating'));
    }

    const prefs = aiPrefs();

    const userRow = aiAppendBlock('user');
    const userBubble = userRow && userRow.querySelector('.ai-bubble');
    if (userBubble) userBubble.textContent = msg;

    // Order on screen:
    //   user message
    //   思考过程 (only if the model actually sends a reasoning trace)
    //   answer bubble  ← created only when the first token arrives
    //
    // The answer bubble is NOT pre-created with a "Thinking…" animation any
    // more: the reasoning trace IS the thinking indicator, so an animation
    // floating above an empty answer box was both redundant and confusing.
    // While we wait for the very first token we only show one quiet line
    // of text — no dots, no bubble.
    const waiting = document.createElement('div');
    waiting.className = 'ai-waiting';
    waiting.textContent = prefs.search ? t('searching_web') : t('thinking_now');
    (aiLogEl() || document.body).appendChild(waiting);

    let answer = '';
    let reasoning = '';
    let reasoningStarted = false;
    let thinkRow = null;
    let thinkBody = null;
    let botRow = null;
    let botBubble = null;
    let answeredBy = '';

    try {
      _aiAbort = new AbortController();
      const resp = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.token}` },
        body: JSON.stringify({
          message: msg,
          history: state.aiHistory || [],
          chat_id: _aiChatId || null,
          model: prefs.model,
          thinking: prefs.thinking,
          level: prefs.level,
          search: prefs.search
        }),
        signal: _aiAbort.signal
      });
      if (!resp.ok) {
        let detail = '';
        try { detail = (await resp.json()).error || ''; } catch (_) {}
        throw new Error(srvErrText(detail || `HTTP ${resp.status}`));
      }
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() || '';
        for (const line of lines) {
          const t = line.trim();
          if (!t) continue;
          let j;
          try { j = JSON.parse(t); } catch (_) { continue; }
          if (j.type === 'source') {
            // The server tells us which model really answered — it may be
            // a different one than the one that was picked.
            // 对外只报 Jacky Bot —— 底下是哪个引擎是内部细节。
            answeredBy = j.label || 'Jacky Bot';
            if (j.fallback) answeredBy += t('switched_suffix');
            aiSetStatus(answeredBy, 'ok');
          } else if (j.type === 'reset') {
            // The server gave up on this model. Drop the dead-end trace so
            // the next model's answer starts on a clean slate.
            const deadThink = $('.ai-row.think');
            if (deadThink) deadThink.remove();
            const deadBot = $('.ai-bubble.bot');
            if (deadBot) {
              const deadRow = deadBot.closest('.ai-row');
              if (deadRow) deadRow.remove();
            }
            if (!waiting.parentElement) {
              waiting.textContent = t('switching_model');
              (aiLogEl() || document.body).appendChild(waiting);
            }
            thinkRow = null;
            thinkBody = null;
            botRow = null;
            botBubble = null;
            reasoning = '';
            reasoningStarted = false;
            answer = '';
          } else if (j.type === 'search') {
            // The server tells us what the search actually produced, so the
            // answer never looks like it came from nowhere.
            // A skipped search (a greeting, say) has nothing to report.
            if (j.skipped) return;
            const note = document.createElement('div');
            note.className = 'ai-search-note';
            note.textContent = j.provider
              ? t('search_on')
              : (j.count > 0 ? t('search_results', j.count) : t('search_no_results'));
            const log = aiLogEl();
            if (log) {
              log.appendChild(note);
              aiAutoScroll();
            }
          } else if (j.type === 'relay') {
            // 服务器的源都被限流了 → 用自己的网络去问，拿到答案服务器再收下。
            aiRelayRun(j.ticket, j.candidates);
          } else if (j.type === 'reasoning') {
            // The upstream likes to open with a newline or two; those would
            // show up as a blank first line inside the reasoning card.
            let t = j.text || '';
            if (!reasoningStarted) {
              t = t.replace(/^\s+/, '');
              if (t) reasoningStarted = true;
            }
            reasoning += t;
            if (!thinkRow) {
              thinkRow = aiAppendBlock('think');
              thinkBody = thinkRow && thinkRow.querySelector('.ai-think-body');
              // The title says 「思考过程」 from the start — and the
              // three dots keep pulsing — until the model starts
              // writing the answer.
              waiting.remove();
            }
            // The trace is written as it arrives. It must NOT be typed out
            // again when the stream ends — that printed the whole trace
            // twice.
            if (thinkBody) thinkBody.textContent = aiStripThinkLabel(reasoning).replace(/\s+$/, '');
            aiAutoScroll();
          } else if (j.type === 'delta') {
            answer += j.text || '';
            if (!botBubble) {
              // First token arrived → now the answer bubble appears.
              waiting.remove();
              aiFinishThinking();
              botRow = aiAppendBlock('bot');
              botBubble = botRow && botRow.querySelector('.ai-bubble');
              // Make sure the answer bubble sits BELOW the reasoning card.
              if (botRow && thinkRow && thinkRow.parentElement === botRow.parentElement) {
                botRow.parentElement.insertBefore(botRow, thinkRow.nextSibling);
              }
            }
          } else if (j.type === 'error') {
            // The server already tried every source. Surface a short,
            // readable message instead of a wall of upstream JSON.
            throw new Error(j.message || t('relay_failed'));
          }
        }
      }
    } catch (e) {
      waiting.remove();
      aiFinishThinking();
      // A user-initiated stop is not an error — the abort surfaces as a
      // DOMException with a message like "BodyStreamBuffer was aborted".
      const aborted = e && (e.name === 'AbortError' ||
        /abort/i.test(String(e.message || '')));
      if (aborted) {
        aiSetStatus(t('stopped'), 'warn');
        aiEndBusy();
        await aiLoadChats();
        return;
      }
      const msgText = String(e.message || t('request_failed'));
      const showErr = (row) => {
        const b = row && row.querySelector('.ai-bubble');
        if (b) b.innerHTML = `<span class="ai-error">${escapeHtml(msgText)}</span>`;
      };
      if (botBubble) {
        showErr(botRow);
      } else if (!thinkRow) {
        // Nothing streamed at all — show the error where the bubble would be.
        showErr(aiAppendBlock('bot'));
      }
      // Keep the header status short too.
      aiSetStatus(msgText.length > 60 ? msgText.slice(0, 60) + '…' : msgText, 'warn');
      aiEndBusy();
      return;
    }

    waiting.remove();
    aiFinishThinking();

    // The reasoning trace was already written while it streamed in, so
    // there is nothing to type out here. The answer is typed out now,
    // one character every 100ms, with the leading blank lines the
    // upstream likes to add stripped off.
    if (!botBubble && answer) {
      botRow = aiAppendBlock('bot');
      botBubble = botRow && botRow.querySelector('.ai-bubble');
      if (botRow && thinkRow && thinkRow.parentElement === botRow.parentElement) {
        botRow.parentElement.insertBefore(botRow, thinkRow.nextSibling);
      }
    }
    const cleanAnswer = answer.replace(/^\s+/, '').replace(/\s+$/, '');
    if (botBubble) {
      botBubble.innerHTML = '';
      await aiType(botBubble, cleanAnswer, AI_TYPE_MS);
    }
    if (!cleanAnswer) {
      if (botBubble) botBubble.innerHTML = `<span class="ai-error">${t('no_reply')}</span>`;
      else {
        const errRow = aiAppendBlock('bot');
        const errBubble = errRow && errRow.querySelector('.ai-bubble');
        if (errBubble) errBubble.innerHTML = `<span class="ai-error">${t('no_reply')}</span>`;
      }
    }

    state.aiHistory = state.aiHistory || [];
    state.aiHistory.push({ role: 'user', content: msg });
    state.aiHistory.push({ role: 'assistant', content: cleanAnswer.slice(0, 2000) });
    if (state.aiHistory.length > 8) state.aiHistory = state.aiHistory.slice(-8);

    aiSetStatus(answeredBy || t('ready'), 'ok');
    aiEndBusy();
  }

  // Put the send button back into its arrow state and release the request
  // handle. Called on every exit path: success, failure and STOP.
  function aiEndBusy() {
    _aiBusy = false;
    _aiAbort = null;
    const btn = $('#ai-send');
    if (btn) {
      btn.classList.remove('stopping');
      btn.title = t('send');
      btn.setAttribute('aria-label', t('send'));
      btn.disabled = false;
    }
  }

  // The user tapped the STOP square: abort the request and keep whatever
  // already arrived on screen.
  function aiStop() {
    if (!_aiBusy) return;
    try { if (_aiAbort) _aiAbort.abort(); } catch (_) {}
    const waiting = document.querySelector('.ai-waiting');
    if (waiting) waiting.remove();
    aiEndBusy();
    aiSetStatus(t('stopped'), 'warn');
    toast(t('stop_generating'));
  }

  // The Qwen panel lives in the SAME big right-hand panel as the chat.
  // Opening it hides the chat view and shows the AI view (and vice versa).
  async function openAiView() {
    const ai = $('#ai-view');
    if (!ai) return;
    ai.classList.remove('hidden');
    ai.classList.add('open');
    $('#chat-window')?.classList.add('hidden');
    $('#chat-empty')?.classList.add('hidden');
    // On mobile the chat pane is an overlay that covers the sidebar.
    // Remember whether a conversation was open so the back arrow can
    // restore exactly what was on screen before.
    state.aiHadChat = !!state.currentChat;
    if (window.innerWidth <= 820) {
      $('.right-pane')?.classList.add('mobile-show');
      // NOT `chat-open` here: that class hides the floating tab bar, and
      // on a phone the tab bar is the only way to leave this view.
      // `ai-active` folds the conversation list away instead.
      $('.app-body')?.classList.add('ai-active');
      $('#chat-back')?.classList.add('mobile-show');
    }
    ensureAiPanelBound();
    aiCheckStatus();
    // 等列表真的加载完再决定要不要新建对话。
    // 之前这里是同步读的 —— 列表还没返回,_aiChats 还是空的,于是每次
    // 打开助手都会走「没有对话 → 新建一条」,哪怕上一次那条还是空的。
    await aiLoadChats();
    if (!_aiChatId) {
      // 自动识别：直接复用上一次那个对话（哪怕它一条消息都没有），
      // 不要凭空再造一条空的出来。
      const last = _aiChats && _aiChats[0];
      if (last) await aiOpenChat(last.id);
      else aiNewChat();
    } else if (_aiChatEmpty) {
      // 是个空对话 → 换一句新的问候语
      aiRenderWelcome();
    }
    // Sidebar user chip at the bottom of the conversation list.
    const sideName = $('#ai-side-name');
    if (sideName && state.user) sideName.textContent = state.user.username;
    const sideAv = $('#ai-side-avatar');
    if (sideAv && state.user) {
      sideAv.innerHTML = avatarInner(state.user);
      sideAv.style.background = avatarBgOf(state.user);
    }
  }

  function closeAiView() {
    const ai = $('#ai-view');
    if (!ai) return;
    ai.classList.remove('open');
    ai.classList.add('hidden');
    // Restore the chat: either the open conversation, or the empty state.
    if (state.currentChat) {
      $('#chat-window')?.classList.remove('hidden');
      $('#chat-empty')?.classList.add('hidden');
    } else {
      $('#chat-window')?.classList.add('hidden');
      $('#chat-empty')?.classList.remove('hidden');
    }
    // On mobile, if no conversation was open when Qwen was entered,
    // the back arrow must return to the SIDEBAR — not to the empty chat
    // screen. Leaving `chat-open` on kept the sidebar hidden and the user
    // landed on "选择一个会话开始聊天" instead of the conversation list.
    if (window.innerWidth <= 820) {
      $('.app-body')?.classList.remove('ai-active');
      $('.app-body')?.classList.remove('list-open');
    }
    if (window.innerWidth <= 820 && !state.aiHadChat) {
      $('.right-pane')?.classList.remove('mobile-show');
      $('.app-body')?.classList.remove('chat-open');
      $('#chat-back')?.classList.remove('mobile-show');
    }
  }

  // Fold the middle list pane away, and bring it back. Both headers
  // carry a switch — the chat header and the AI header — so there is
  // always a way to undo it. The switch lives in the CONTENT pane, never
  // inside the list it hides.
  function toggleListPane() {
    const body = $('.app-body');
    if (!body) return;
    // On a phone the content pane covers the list, so the list slides in
    // as a drawer instead of collapsing to nothing.
    const phone = window.innerWidth <= 820;
    let folded;
    if (phone) {
      const open = body.classList.toggle('list-open');
      folded = !open;
    } else {
      folded = body.classList.toggle('list-collapsed');
    }
    const title = folded ? t('expand_list') : t('collapse_list');
    for (const b of [$('#ai-sidebar-toggle'), $('#list-toggle'), $('#list-toggle-empty')]) {
      if (b) { b.title = title; b.setAttribute('aria-label', title); }
    }
  }

  // The keyboard: while a text field has focus the bottom tab bar would
  // sit right on top of it, so the bar steps aside. Only text fields
  // count — a tapped button takes focus too, and the bar must not slide
  // out from under the finger that just pressed it.
  function isTextField(t) {
    if (!t || t.nodeType !== 1) return false;
    if (t.isContentEditable) return true;
    const tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }
  document.addEventListener('focusin', (e) => {
    if (!isTextField(e.target)) return;
    $('.app-body')?.classList.add('kb-open');
  });
  document.addEventListener('focusout', () => {
    // The next focused element is only known after the browser has moved
    // on, so wait a tick before deciding the keyboard is gone.
    setTimeout(() => {
      if (!isTextField(document.activeElement)) $('.app-body')?.classList.remove('kb-open');
    }, 80);
  });

  // 软键盘到底有多高：iOS 上布局视口不变，键盘会盖住弹窗和输入区。
  // 把键盘高度记成 --kb，弹窗按它让位。Android Chrome 那边布局视口
  // 本来就缩（interactive-widget=resizes-content），这个值是 0。
  (function trackKeyboard() {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      const kb = Math.max(0, Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0)));
      document.documentElement.style.setProperty('--kb', kb + 'px');
    };
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    sync();
  })();

  // Close the phone drawer — used by the scrim and whenever the list
  // stops being the thing the user is looking at.
  function closeListPane() {
    const body = $('.app-body');
    if (!body) return;
    body.classList.remove('list-open');
    for (const b of [$('#ai-sidebar-toggle'), $('#list-toggle'), $('#list-toggle-empty')]) {
      if (b) { b.title = t('expand_list'); b.setAttribute('aria-label', b.title); }
    }
  }

  // Which list is on screen — the rail decides, and the list pane's
  // title and search box follow along.
  function setListMode(mode) {
    const lp = $('#list-pane');
    if (lp) lp.dataset.mode = mode;
    const titleEl = $('#list-title');
    if (titleEl) {
      titleEl.textContent = mode === 'ai'
        ? (lang === 'en' ? 'Assistant' : '助手')
        : mode === 'discover' ? t('nav_discover')
        : mode === 'moment' ? t('nav_moment')
        : mode === 'webhub' ? t('nav_webhub')
        : (mode === 'more' ? t('nav_personal') : t('nav_chats'));
    }
  }

  function ensureAiPanelBound() {
    const form = $('#ai-form');
    const input = $('#ai-input');
    if (!form || !input) return;
    aiInitSticky();
    if (form.__aiBound) {
      aiSyncTools();
      return;
    }
    form.__aiBound = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value;
      input.value = '';
      input.style.height = 'auto';
      aiSend(v);
    });
    // Enter sends, Shift+Enter makes a new line.
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
    // Auto-grow the textarea.
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 140) + 'px';
    });
    aiCheckStatus();

    // --- model picker ---
    const modelSel = $('#ai-model');
    if (modelSel && !modelSel.__bound) {
      modelSel.__bound = true;
      modelSel.addEventListener('change', () => {
        aiSetPrefs({ model: modelSel.value });
        aiSyncTools();
        const cur = aiCurrentModel();
        if (cur) aiSetStatus(`${cur.label}${cur.ready ? '' : t('no_key_suffix')}`, cur.ready ? 'ok' : 'warn');
      });
    }

    // 思考档位:低/中/高 = Jacky Bot 深度思考的强度。
    // 只剩这一个可调项 —— 模型不用挑,深度可以挑。
    const levelSel = $('#ai-level');
    if (levelSel && !levelSel.__bound) {
      levelSel.__bound = true;
      levelSel.addEventListener('change', () => {
        aiSetPrefs({ level: levelSel.value });
        aiSyncTools();
      });
    }

    // NOTE: the 深度思考 / 搜索 controls were removed from the toolbar, so
    // their listeners went with them. The model always reasons (the server
    // side decides), and the panel shows the trace when one arrives.

    // The send button doubles as the STOP button while the model works.
    // It is a submit button, so the click has to be intercepted in the
    // capture phase — otherwise it would submit the form again.
    const sendBtn = $('#ai-send');
    if (sendBtn && !sendBtn.__stopBound) {
      sendBtn.__stopBound = true;
      sendBtn.addEventListener('click', (e) => {
        if (!sendBtn.classList.contains('stopping')) return;   // normal send
        e.preventDefault();
        e.stopPropagation();
        aiStop();
      }, true);
    }

    // New chat + sidebar toggle
    const newBtn = $('#ai-new-chat');
    if (newBtn && !newBtn.__bound) {
      newBtn.__bound = true;
      newBtn.addEventListener('click', () => aiNewChat());
    }
    // 手机版顶栏右上角那个「新对话」(P1 的样子)
    const newBtnTop = $('#ai-new-chat-btn');
    if (newBtnTop && !newBtnTop.__bound) {
      newBtnTop.__bound = true;
      newBtnTop.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        aiNewChat();
      });
    }
    const toggleBtn = $('#ai-sidebar-toggle');
    if (toggleBtn && !toggleBtn.__bound) {
      toggleBtn.__bound = true;
      toggleBtn.addEventListener('click', (e) => {
        // The button lives in the AI header, i.e. inside `.ai-main`,
        // whose click handler closes the mobile drawer.  Without this the
        // drawer would open and close again in the same tap.
        e.stopPropagation();
        toggleListPane();
      });
    }

    const closeBtn = $('#ai-close');
    if (closeBtn && !closeBtn.__bound) {
      closeBtn.__bound = true;
      closeBtn.addEventListener('click', () => {
        $$('.side-nav-item').forEach(b => b.classList.toggle('active', b.dataset.pane === 'chats'));
        $$('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-chats'));
        setListMode('chats');
        closeAiView();
      });
    }
  }

  // ---------- bootstrap ----------
  function enterApp() {
    showApp();
    applyI18n();
    loadPrefs(state.user);
    setLang();
    // ALWAYS hide the splash overlay on enter — it covers everything
    // (z-index 9999) and otherwise swallows all clicks/visibility.
    const _splash = $('#hello-splash');
    if (_splash) {
      _splash.classList.add('hidden');
      _splash.style.display = 'none';
      _splash.style.pointerEvents = 'none';
    }
    splashDismissed = true;
    // Bind each event group defensively — one throw must not prevent the
    // remaining handlers (modal close, composer, logout) from attaching.
    try { bindAppEvents(); } catch (e) { console.error('[VVeChat] bindAppEvents failed:', e); }
    // Safety net: ensure the modal close fallback is always attached, even if
    // bindAppEvents() bailed out part-way through.
    ensureModalCloseBound();
    ensurePlusActionsBound();
    bindMessagePopup();
    bindMessageBanner();
    ensureWipeBound();
    ensureBellBound();
    ensureMobileMenuBound();
    ensureAiPanelBound();
    ensureSideMeBound();
    renderTopbarAvatar();
    renderSideMe();
    connectSocket();
    refreshAll();
    // Always re-fetch the canonical user object from the server so that
    // any fields stale in localStorage (avatar_color, is_admin, etc.)
    // get refreshed without forcing the user to log out + back in.
    fetchMe().then(() => renderTopbarAvatar());
    // 登录后落在「聊天」这一页 —— 第一次进来先把这一页讲清楚。
    maybeShowGuide('chats');
  }
  // Pull the latest /me record and merge it into state.user + localStorage.
  async function fetchMe() {
    const gen = _sessionGen;
    try {
      const r = await api('/me');
      if (gen !== _sessionGen) return;   // 期间换账号了，别覆盖
      if (r && r.user) {
        Object.assign(state.user, r.user);
        try { localStorage.setItem('vve:user', JSON.stringify(state.user)); } catch (_) {}
      }
    } catch (_) { /* not logged in or transient error — ignore */ }
  }
  // Idempotently attach the document-level modal close delegation.
  let _modalCloseBound = false;
  function ensureModalCloseBound() {
    if (_modalCloseBound) return;
    _modalCloseBound = true;
    document.addEventListener('click', (e) => {
      const closeEl = e.target.closest('[data-close]');
      if (closeEl && closeEl.dataset.close) {
        e.preventDefault(); e.stopPropagation();
        closeModal(closeEl.dataset.close);
        return;
      }
      if (e.target && e.target.classList && e.target.classList.contains('modal-mask')) {
        const m = e.target.closest('.modal');
        if (m) closeModal(m.id);
      }
    }, true);
  }

  // Delegated handler for the "搜索 / 添加" panel. Bound once, at the
  // document level, so re-entering the app can never break it.
  //
  // The group cards (创建群聊 / 添加群聊) were removed together with the
  // user-created-group feature; their handlers are gone too, so those
  // branches are no longer referenced here — calling the deleted functions
  // would have thrown.
  let _plusBound = false;
  // ------------------------------------------------------------
  // 建群时的群头像选择器
  // ------------------------------------------------------------
  // 一排 emoji 让用户挑一个;不挑的话服务端会随机分配一个。
  const CG_EMOJI_CHOICES = [
    '🦊','🐼','🐨','🦁','🐯','🐸','🐵','🐧','🐦','🦉',
    '🐶','🐱','🐭','🐹','🐰','🦄','🐝','🦋','🐢','🐙',
    '🌟','✨','🔥','💎','🎯','🚀','☕️','🍀','🌊','🌙',
    '👑','🧠','👾','🤖','👻','🎨','🎧','📷','🧩','🗝'
  ];
  let _cgEmoji = '';
  function renderGroupEmojiPicker() {
    const row = $('#cg-emoji-row');
    if (!row) return;
    row.innerHTML = '';
    const mk = (em, on) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cg-emoji-pick' + (on ? ' on' : '');
      b.textContent = em;
      b.title = em;
      b.setAttribute('aria-label', em);
      b.addEventListener('click', () => {
        _cgEmoji = em;
        $$('.cg-emoji-pick', row).forEach(x => x.classList.toggle('on', x === b));
      });
      return b;
    };
    for (const em of CG_EMOJI_CHOICES) row.appendChild(mk(em, em === _cgEmoji));
    // 「随机」按钮：随机选一个，不是清空。
    const rnd = $('#cg-emoji-random');
    if (rnd && !rnd._bound) {
      rnd._bound = true;
      rnd.addEventListener('click', () => {
        let em = CG_EMOJI_CHOICES[Math.floor(Math.random() * CG_EMOJI_CHOICES.length)];
        if (em === _cgEmoji) em = CG_EMOJI_CHOICES[(CG_EMOJI_CHOICES.indexOf(em) + 1) % CG_EMOJI_CHOICES.length];
        _cgEmoji = em;
        $$('.cg-emoji-pick', row).forEach(x => x.classList.toggle('on', x.textContent === em));
      });
    }
  }

  function ensurePlusActionsBound() {
    if (_plusBound) return;
    _plusBound = true;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.plus-action');
      if (!btn) return;
      e.preventDefault(); e.stopPropagation();
      const act = btn.dataset.action;
      // 「发现」页里的入口 = 顶栏放大镜(搜索 / 添加)的 1:1 复刻:
      // 点它弹出的就是同一个面板,后面每一步都和放大镜完全一样。
      // 发现页自己那条「直达建群表单」的路已经删掉了。
      if (act === 'plus') {
        openModal('modal-plus');
        return;
      }
      closeModal('modal-plus');
      if (act === 'group') {
        // 「搜索 / 添加」里也能直接建群
        const name = $('#cg-name');
        if (name) name.value = '';
        renderGroupEmojiPicker();
        openModal('modal-create-group');
        setTimeout(() => $('#cg-name')?.focus(), 80);
        return;
      }
      if (act === 'friend') {
        const u = $('#add-friend-username');
        if (u) u.value = '';
        const m = $('#add-friend-msg');
        if (m) m.textContent = '';
        openModal('modal-add-friend');
        setTimeout(() => $('#add-friend-username')?.focus(), 80);
      }
    }, true);

    // Inline user search inside the panel. Typing filters the user list;
    // each result can be added as a friend or opened in a private chat.
    const input = $('#plus-search-input');
    const results = $('#plus-results');
    if (input && results) {
      let timer = null;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        const q = input.value.trim();
        if (!q) { results.innerHTML = ''; return; }
        timer = setTimeout(() => renderPlusResults(q), 220);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const first = results.querySelector('[data-uid]');
          if (first) first.click();
        }
      });
      // Clicking a result row: 加好友 or 发消息.
      results.addEventListener('click', async (e) => {
        const actBtn = e.target.closest('button[data-act]');
        if (!actBtn) return;
        e.preventDefault(); e.stopPropagation();
        const uid = Number(actBtn.dataset.uid);
        const name = actBtn.dataset.name || '';
        if (!Number.isFinite(uid)) return;
        if (actBtn.dataset.act === 'add') {
          try {
            await api(`/api/friend/request/${uid}`, { method: 'POST' });
            toast(t('friend_req_sent_to', name));
            actBtn.textContent = t('requested');
            actBtn.disabled = true;
          } catch (err) {
            toast(err.message || t('send_failed'));
          }
        } else if (actBtn.dataset.act === 'chat') {
          closeModal('modal-plus');
          // Open (or create) the 1:1 conversation with that user.
          try {
            await openDirectChat(uid, name);
          } catch (err) {
            toast(err.message || t('cannot_open_chat'));
          }
        }
      });
    }
  }

  // Render the search hits inside the "搜索 / 添加" panel.
  async function renderPlusResults(q) {
    const results = $('#plus-results');
    if (!results) return;
    try {
      const r = await api(`/users/search?q=${encodeURIComponent(q)}`);
      const users = r.users || [];
      if (!users.length) {
        results.innerHTML = `<div class="plus-empty">${t('no_user_found')}</div>`;
        return;
      }
      results.innerHTML = users.map(u => {
        const bg = avatarBgOf(u);
        return `<div class="plus-result">
          <div class="avatar sm"${bg ? ` style="${bg}"` : ''} data-user-avatar="${u.id}">${avatarInner(u)}</div>
          <div class="plus-result-name">${escapeHtml(u.username)}</div>
          <button class="plus-result-btn" data-act="add" data-uid="${u.id}" data-name="${escapeHtml(u.username)}">${t('add_friend')}</button>
          <button class="plus-result-btn" data-act="chat" data-uid="${u.id}" data-name="${escapeHtml(u.username)}">${t('send_message')}</button>
        </div>`;
      }).join('');
    } catch (err) {
      results.innerHTML = `<div class="plus-empty">${t('search_failed', escapeHtml(err.message || ''))}</div>`;
    }
  }

  // Open a 1:1 chat with a user. openChat() already switches the current
  // conversation, expands the chat pane on mobile, loads the messages and
  // refreshes the sidebar — exactly what this needs.
  async function openDirectChat(userId, name) {
    await openChat('user', userId, name || '', false);
  }

  // ---- Wipe every message in the current group (Jack only) ----
  // Bound once at document level. It used to live inside bindAppEvents(),
  // so any earlier throw in that long function left the trash button dead.
  let _wipeBound = false;
  function ensureWipeBound() {
    if (_wipeBound) return;
    _wipeBound = true;
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('#chat-admin-wipe');
      if (!btn) return;
      e.preventDefault(); e.stopPropagation();
      console.log('[VVeChat] wipe clicked');
      if (!state.currentChat || state.currentChat.type !== 'group') {
        toast(t('open_group_first'));
        return;
      }
      if (!isJack()) { toast(t('jack_only')); return; }
      const chatName = state.currentChat.title || t('current_group');
      const ok = await askConfirm({
        title: t('wipe_group_title'),
        message: t('confirm_wipe_group', chatName),
        okText: t('delete_all'),
      });
      if (!ok) return;
      const gid = state.currentChat.id;
      try {
        btn.disabled = true;
        const r = await jackWipeGroup(gid);
        state.messagesByConv[convKey('group', gid)] = [];
        renderMessages();
        refreshConversations();
        toast(t('deleted_messages', r.deleted != null ? r.deleted : (r.matched || 0)));
      } catch (e) {
        toast(e.message || t('delete_failed'));
      } finally {
        btn.disabled = false;
      }
    }, true);
  }

  // ---- Friend request accept / reject (delegated) ----
  let _bellBound = false;
  function ensureBellBound() {
    if (_bellBound) return;
    _bellBound = true;
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('#notice-detail button[data-act]');
      if (!btn) return;
      e.preventDefault(); e.stopPropagation();
      // 详情里的返回键：手机上列表被收起来了，得靠它退回列表。
      if (btn.dataset.act === 'back') {
        _noticeSel = null;
        $('#notice-view')?.classList.remove('detail-open');
        renderNoticeCenter();
        renderNoticeDetail();
        return;
      }
      const id = Number(btn.dataset.id);
      const accept = btn.dataset.act === 'accept';
      const kind = btn.dataset.kind;
      const gid = Number(btn.dataset.gid);
      if (!id) return;
      btn.disabled = true;
      try {
        if (kind === 'group') {
          await api(`/groups/${gid}/requests/${id}`, { method: 'POST', body: { accept } });
          state.groupRequests = (state.groupRequests || []).filter(r => r.id !== id);
          _noticeSel = null;
          renderNoticeCenter();
          renderNoticeDetail();
          toast(accept ? t('notice_joined') : t('rejected'));
        } else {
          await api('/friend/respond', { method: 'POST', body: { requestId: id, accept } });
          state.requests = state.requests.filter(r => r.id !== id);
          _noticeSel = null;
          renderNoticeCenter();
          renderNoticeDetail();
          if (accept) { await refreshFriends(); await refreshConversations(); renderAll(); toast(t('friend_added')); }
          else toast(t('rejected'));
        }
      } catch (err) {
        toast(err.message || t('op_failed'));
        btn.disabled = false;
      }
    }, true);
  }

  // ---- Tap any user avatar -> the shared action menu (二级菜单) ----
  // One delegated listener, bound once at startup, so it works in the
  // sidebar, the search dropdown, the group member list, the group
  // request inbox, the chat header and every message bubble — and it
  // cannot be lost to an unrelated bind error.
  //
  // Every user avatar carries data-user-avatar="<uid>"; the same menu
  // (查看资料 / 添加好友 / 发消息) opens from all of them.
  let _avatarBound = false;
  function ensureAvatarBound() {
    if (_avatarBound) return;
    _avatarBound = true;
    document.addEventListener('click', (e) => {
      const av = e.target.closest('[data-user-avatar]');
      if (!av) return;
      const raw = av.getAttribute('data-user-avatar');
      if (!raw) return;                       // group avatar: nothing to add
      const uid = Number(raw);
      if (!Number.isFinite(uid) || uid === state.user?.id) return;
      // Take the click over: the avatar opens the menu, the row around
      // it keeps whatever it did before (open the chat, pick a member…).
      e.preventDefault(); e.stopPropagation();
      openUserActionMenu(uid, av);
    }, true);
  }

  // 清掉本地存的会话（token + 用户），但不触发整套登出流程
  function clearStoredSession() {
    try { localStorage.removeItem('vve:token'); localStorage.removeItem('vve:user'); } catch (_) {}
    state.token = null;
  }

  function logout() {
    _sessionGen++;
    state.user=null; state.token=null; state.conversations=[]; state.friends=[]; state.groups=[]; state.requests=[];
    state.currentChat=null; state.messagesByConv={}; state.online.clear();
    localStorage.removeItem('vve:token'); localStorage.removeItem('vve:user');
    if (state.socket) { try { state.socket.disconnect(); } catch (_) {} }
    showAuth();
    showSplashAgain();   // bring back the big-Hello splash on logout
    showLangPicker();    // 登录前再过一次语言选择 —— 登录页上没别的语言入口
  }
  // ---------- 会话代号 ----------
  // 登录 / 登出都会把它 +1。
  //
  // tryRestore() 在页面加载时就发出了 api('/me')，那个请求带的是
  // **旧 token**。如果用户在这份响应回来之前登录了别的账号，它就会
  // 把 state.user 和 localStorage 一起改回旧账号 —— 表现就是
  // 「明明登录了自己的号，一进去却是另一个号（测试号）」。
  // 过期响应直接丢弃。
  let _sessionGen = 0;

  function tryRestore() {
    const gen = _sessionGen;
    const t = localStorage.getItem('vve:token');
    const u = localStorage.getItem('vve:user');
    if (t && u) {
      try {
        state.token = t; state.user = JSON.parse(u);
        applyBoot550cFromUser(state.user).catch(() => {});
        enterApp();
        // Pull the account-level flag so the setting follows the user
        // to other devices.  Failure here is harmless — the local
        // value already decided this session's boot animation.
        api('/me').then(r => {
          if (gen !== _sessionGen) return;   // 期间登录/登出过，这份响应作废
          if (r && r.user) {
            applyBoot550cFromUser(r.user).catch(() => {});
            state.user = r.user;
            try { localStorage.setItem('vve:user', JSON.stringify(state.user)); } catch (_) {}
          }
        }).catch((e) => {
          if (gen !== _sessionGen) return;
          // token 已经失效（比如那个号被删了）—— 不能就这么以「幽灵身份」
          // 留在应用里，必须回到登录页。
          const msg = String((e && e.message) || '');
          if (/401|missing token|invalid token|未登录/i.test(msg)) {
            clearStoredSession();
            showAuth();
          }
        });
      } catch (e) { showAuth(); }
    }
    else showAuth();
  }

  // ---------- bind events ----------
  // ---------- idempotent event binding ----------
  // enterApp() can run more than once (sign in → sign out → sign in
  // again), and every plain addEventListener() stacked another copy of
  // the handler onto the same element.  For the composer that was
  // fatal: one press of 发送 ran the submit handler once per stacked
  // copy, so the same message went out two, then four times.
  //
  // `bindOnce()` keeps exactly one handler per (element, type) and replaces
  // the previous one instead of stacking.  Elements that are created
  // later still get bound the next time bindAppEvents() runs, because
  // the bookkeeping is per element — not a global "already bound" flag.
  const _boundHandlers = new WeakMap();
  function bindOnce(el, type, handler, opts, key) {
    if (!el || typeof el.addEventListener !== 'function') return;
    let map = _boundHandlers.get(el);
    if (!map) { map = Object.create(null); _boundHandlers.set(el, map); }
    // `key` separates several unrelated handlers that share one element and
    // one event type — document carries three click delegations that all
    // have to live side by side, each one still bound exactly once.
    const k = key ? type + ':' + key : type;
    const prev = map[k];
    if (prev) {
      try { el.removeEventListener(type, prev.handler, prev.opts); } catch (_) {}
    }
    el.addEventListener(type, handler, opts);
    map[k] = { handler, opts };
  }

  function bindAppEvents() {
    // theme toggle (light / dark / system)
    const tt = $('#btn-theme-toggle');
    if (tt) bindOnce(tt, 'click', () => {
      const current = localStorage.getItem('vve:theme') || 'auto';
      const next = current === 'light' ? 'dark' : current === 'dark' ? 'auto' : 'light';
      applyTheme(next);
      try { localStorage.setItem('vve:theme', next); } catch (_) {}
      if (window.toast) toast(next === 'auto' ? t('toast_theme_auto') : next === 'dark' ? t('toast_theme_dark') : t('toast_theme_light'));
    });

    // language toggle button in main app topbar
    $$('#lang-btn-top').forEach(b => bindOnce(b, 'click', (e) => { e.stopPropagation(); setLang(lang === 'zh' ? 'en' : 'zh'); }));

    // 「更多」面板：550C 启动动画主题开关
    const t550 = $('#toggle-boot-550c');
    if (t550) {
      t550.checked = boot550cOn();
      bindOnce(t550, 'change', async () => {
        const isOn = t550.checked;
        // The theme script is only pre-loaded when the theme was ALREADY
        // on.  Turning it on for the first time on a device has to fetch
        // it first — without this the handler threw a TypeError and the
        // switch did nothing at all.
        await ensureBoot550cLoaded();
        if (window.Boot550C) window.Boot550C.setEnabled(isOn);
        else { try { localStorage.setItem('vve:boot550c', isOn ? '1' : '0'); } catch (_) {} }
        applyTheme(currentThemeMode());
        if (window.toast) toast(isOn ? t('boot550c_on') : t('boot550c_off'));
        saveBoot550cToServer(isOn);
        // Turning it on is a demo — play the boot right here so the
        // user sees what they just turned on.
        if (isOn && window.Boot550C) {
          setTimeout(() => { try { window.Boot550C.play(); } catch (_) {} }, 260);
        }
      });
    }
    // 「在群里呼叫助手」的开关被移除了 —— 助手在群里始终应答。
    // 保留 prefs.ai_in_groups 只是为了兼容服务器上已有的用户字段。
    // 分段选择器：密度 / 字号 / 时钟 / 语言
    const segs = [
      ['#pref-density', (v) => savePrefs({ density: v })],
      ['#pref-font', (v) => savePrefs({ font_scale: Number(v) })],
      ['#pref-lang', (v) => setLang(v)]
    ];
    for (const [sel, fn] of segs) {
      const box = $(sel);
      if (!box) continue;
      $$('button', box).forEach((b) => bindOnce(b, 'click', () => {
        fn(b.dataset.v);
        renderPrefPanel();
      }));
    }
    renderPrefPanel();

    // The rail: 聊天 / Qwen / 更多. It picks the list in the middle
    // pane AND the detail in the content pane.
    $$('.side-nav-item').forEach(btn => bindOnce(btn, 'click', () => {
      $$('.side-nav-item').forEach(b => b.classList.toggle('active', b === btn));
      const target = btn.dataset.pane;
      // 「日常」:左栏切到动态列表,右边主显示区放朋友圈。
      if (target === 'moment') openMoments();
      else closeMoments();
      $$('.pane').forEach(p => p.classList.toggle('active', p.id === `pane-${target}`));
      setListMode(target);
      // Discover is a list of groups other people made — pull it fresh.
      if (target === 'discover') refreshRecommended();
      // Switching blocks means "go back to a list". On a phone the
      // chat view had hidden both the list and the tab bar, so without
      // clearing `chat-open` the user would land on an empty screen
      // with no way out.
      $('.app-body')?.classList.remove('chat-open');
      closeListPane();
      // AI 面板和朋友圈互斥:切到其中一个,另一个必须让位。
      // (closeAiView 会把「选择一个会话」显示回来,压在朋友圈上面。)
      if (target === 'ai') { closeMoments(); closeWebHub(); openAiView(); }
      else if (target === 'moment') { closeAiView(); closeWebHub(); openMoments(); }
      else if (target === 'webhub') { closeMoments(); closeAiView(); openWebHub(); }
      else { closeMoments(); closeAiView(); closeWebHub(); }
      // 每个页面第一次打开都讲一遍自己（看完一次就记住，以后不再打扰）。
      maybeShowGuide(target);
      // 打开设置页时刷新一下本地占用。
      if (target === 'more') paintMemoryPanel();
    }));
    // The Personalisation panel also carries a Discover entry.
    const prefDiscover = $('#pref-discover-row');
    if (prefDiscover) {
      const go = () => {
        $$('.side-nav-item').forEach(b => b.classList.toggle('active', b.dataset.pane === 'discover'));
        $$('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-discover'));
        setListMode('discover');
        $('.app-body')?.classList.remove('chat-open');
        closeListPane();
        refreshRecommended();
        maybeShowGuide('discover');
      };
      bindOnce(prefDiscover, 'click', go);
      bindOnce(prefDiscover, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }

    // 顶栏「?」：随时重看当前这一页的说明。
    const guideBtn = $('#btn-guide');
    if (guideBtn) {
      bindOnce(guideBtn, 'click', () => {
        const cur = $('.side-nav-item.active');
        replayGuide(cur && cur.dataset.pane ? cur.dataset.pane : 'chats');
      });
    }

    // WebHub：发布面板（网址 + 一句说明 + 截图）
    bindOnce($('#webhub-add'), 'click', openWebHubPublish);
    bindOnce($('#webhub-info'), 'click', () => replayGuide('webhub'));
    // 本地备份：导出 / 恢复
    bindOnce($('#webhub-backup-dl'), 'click', webHubExport);
    bindOnce($('#webhub-backup-up'), 'click', () => $('#webhub-backup-file')?.click());
    const whBackupFile = $('#webhub-backup-file');
    if (whBackupFile) bindOnce(whBackupFile, 'change', () => {
      const f = whBackupFile.files && whBackupFile.files[0];
      whBackupFile.value = '';
      if (f) webHubImport(f);
    });

    // 点方块 = 整屏展开详情。右上角那个 ↗ 才真的跳去网站 —— 所以那儿不拦。
    const whGrid = $('#webhub-grid');
    if (whGrid) {
      bindOnce(whGrid, 'click', (e) => {
        const tile = e.target.closest('.webhub-tile');
        if (!tile) return;
        if (e.target.closest('[data-open]')) return;
        e.preventDefault();
        const it = WEBHUB.items[Number(tile.dataset.webhubIdx)];
        if (!it) return;
        const cover = tile.querySelector('.webhub-tile-cover');
        openWebHubDetail(it, (cover || tile).getBoundingClientRect());
      });
    }
    const whDetail = $('#webhub-detail');
    const whClose = $('#webhub-detail-close');
    if (whClose) bindOnce(whClose, 'click', closeWebHubDetail);
    if (whDetail) {
      // 点遮罩空白处也关。
      bindOnce(whDetail, 'click', (e) => { if (e.target === whDetail) closeWebHubDetail(); });
      bindOnce(document, 'keydown', (e) => {
        if (e.key === 'Escape' && !whDetail.hidden) closeWebHubDetail();
      }, null, 'webhub-detail');
    }

    // 详情层里的图集：左右箭头 + 缩略图条（删图只有作者看得到）。
    bindOnce($('#webhub-gallery-prev'), 'click', () => webHubGalleryGo(-1));
    bindOnce($('#webhub-gallery-next'), 'click', () => webHubGalleryGo(1));
    const whStrip = $('#webhub-gallery-strip');
    if (whStrip) bindOnce(whStrip, 'click', (e) => {
      const del = e.target.closest('[data-del]');
      if (del) { e.stopPropagation(); webHubDeleteShot(Number(del.dataset.del)); return; }
      const shot = e.target.closest('.webhub-shot');
      if (!shot) return;
      const d = WEBHUB.detail;
      if (!d) return;
      d.idx = Number(shot.dataset.i);
      paintWebHubGallery();
    });
    bindOnce($('#webhub-addshot'), 'click', () => $('#webhub-shot-file')?.click());
    const whShotFile = $('#webhub-shot-file');
    if (whShotFile) bindOnce(whShotFile, 'change', () => {
      const f = whShotFile.files && whShotFile.files[0];
      whShotFile.value = '';
      if (f) webHubAddShot(f);
    });
    // 评论区：发一条 / 删一条
    const whCForm = $('#webhub-comment-form');
    if (whCForm) bindOnce(whCForm, 'submit', async (e) => {
      e.preventDefault();
      const inp = $('#webhub-comment-input');
      const d = WEBHUB.detail;
      if (!inp || !d || !d.item.id) return;
      const body = inp.value.trim();
      if (!body) return;
      try {
        await api('/webhub/' + d.item.id + '/comments', { method: 'POST', body: { body: body } });
        inp.value = '';
        await paintWebHubComments();
      } catch (err) {
        toast(err.message || t('webhub_comment_failed'));
      }
    });
    const whCList = $('#webhub-comments-list');
    if (whCList) bindOnce(whCList, 'click', async (e) => {
      const del = e.target.closest('.webhub-comment-del');
      if (!del) return;
      const d = WEBHUB.detail;
      if (!d || !d.item.id) return;
      try {
        await api('/webhub/' + d.item.id + '/comments/' + del.dataset.cid, { method: 'DELETE' });
        await paintWebHubComments();
      } catch (err) {
        toast(err.message || t('webhub_comment_failed'));
      }
    });

    // 折叠菜单里的两个入口（手机端）：WebHub 和设置。
    // 底栏上对应的按钮在手机上是隐藏的，但直接点它照样能切页。
    for (const id of ['mm-webhub', 'mm-settings']) {
      const b = document.getElementById(id);
      if (!b) continue;
      bindOnce(b, 'click', () => {
        const pane = b.dataset.mmPane;
        closeMobileMenu();
        const rail = document.querySelector('.side-nav-item[data-pane="' + pane + '"]');
        if (rail) rail.click();
      });
    }

    // 发布：选图（可以多选）→ 缩略图预览 → 自己挑一张当封面。
    bindOnce($('#webhub-pick'), 'click', () => $('#webhub-file')?.click());
    const whFile = $('#webhub-file');
    if (whFile) bindOnce(whFile, 'change', () => {
      const files = [...(whFile.files || [])];
      whFile.value = '';
      if (!files.length) return;
      const room = WEBHUB_MAX_SHOTS - _webhubShots.length;
      const msg = $('#webhub-msg');
      if (files.length > room && msg) msg.textContent = t('webhub_max9');
      let left = Math.min(files.length, Math.max(0, room));
      files.slice(0, Math.max(0, room)).forEach((f) => shrinkShot(f, (dataUrl) => {
        if (_webhubShots.length < WEBHUB_MAX_SHOTS) {
          _webhubShots.push(dataUrl);
          _webhubSel = _webhubShots.length - 1;
          webHubPaintPreview();
        }
        if (--left === 0) webHubPaintPreview();
      }, 1280));
    });
    const whPrev = $('#webhub-preview');
    if (whPrev) bindOnce(whPrev, 'click', (e) => {
      const x = e.target.closest('[data-x]');
      if (x) {
        const i = Number(x.dataset.x);
        _webhubShots.splice(i, 1);
        if (_webhubSel >= _webhubShots.length) _webhubSel = Math.max(0, _webhubShots.length - 1);
        webHubPaintPreview();
        return;
      }
      const p = e.target.closest('.webhub-pick');
      if (p) { _webhubSel = Number(p.dataset.i); webHubPaintPreview(); }
    });
    bindOnce($('#webhub-set-cover'), 'click', webHubSetCover);
    bindOnce($('#webhub-submit'), 'click', async () => {
      const url = ($('#webhub-url')?.value || '').trim();
      const desc = ($('#webhub-desc')?.value || '').trim();
      const msg = $('#webhub-msg');
      const say = (x) => { if (msg) msg.textContent = x; };
      if (!/^https?:\/\//i.test(url)) { say(t('webhub_need_url')); return; }
      if (!desc) { say(t('webhub_need_desc')); return; }
      if (!_webhubShots.length) { say(t('webhub_need_cover')); return; }
      try {
        await api('/webhub', { method: 'POST', body: { url, desc, shots: _webhubShots } });
        closeModal('modal-webhub');
        toast(t('webhub_published'));
        await loadWebHub();
      } catch (e) {
        say(e.message || t('webhub_failed'));
      }
    });

    // 设置里的「内存管理」：看本地占用，也能把缓存清掉。
    const memClear = $('#pref-memory-clear');
    const cacheToggle = $('#toggle-cache-chat');
    if (cacheToggle) {
      cacheToggle.checked = cacheOn();
      bindOnce(cacheToggle, 'change', () => {
        try { localStorage.setItem('vve:cache-chat', cacheToggle.checked ? '1' : '0'); } catch (_) {}
        if (!cacheToggle.checked) { try { localStorage.removeItem(CACHE_KEY); } catch (_) {} }
        paintMemoryPanel();
        toast(cacheToggle.checked ? t('pref_cache_on') : t('pref_cache_off'));
      });
    }
    if (memClear) {
      bindOnce(memClear, 'click', () => {
        clearLocalJunk();
        paintMemoryPanel();
        toast(t('pref_memory_cleared'));
      });
    }
    paintMemoryPanel();

    // 设置页里「重看一遍各页说明」：清掉看过的记录，重新弹说明。
    const prefGuide = $('#pref-guide-row');
    if (prefGuide) {
      const go = () => replayGuide();
      bindOnce(prefGuide, 'click', go);
      bindOnce(prefGuide, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }

    // Discover: create a group. The entry point is the SAME card as the one
    // in the "搜索 / 添加" panel (class .plus-action), so the delegated
    // handler above already covers it — no second code path to keep in sync.
    bindOnce($('#create-group-form'), 'submit', async (e) => {
      e.preventDefault();
      const name = ($('#cg-name')?.value || '').trim();
      if (!name) { toast(t('group_name_required')); return; }
      const recommended = !!$('#cg-recommend')?.checked;
      // 选了哪个 emoji 就用哪个；没选就让服务端随机分配。
      const iconEmoji = _cgEmoji || '';
      try {
        const r = await api('/groups', { method: 'POST', body: { name, recommended, icon_emoji: iconEmoji } });
        closeModal('modal-create-group');
        toast(t('group_created'));
        await refreshGroups();
        refreshRecommended();
        if (r && r.group) {
          state.currentChat = { type: 'group', id: r.group.id, title: r.group.name, isOfficial: 0 };
          openChat('group', r.group.id, r.group.name, 0);
        }
      } catch (err) { toast(err.message); }
    });

    // The hint above the composer: tapping it calls the assistant by
    // name. It only makes sense inside a group.
    bindOnce($('#qwen-hint'), 'click', () => {
      const input = $('#chat-input');
      if (!input) return;
      input.focus();
      const pos = input.value.length;
      input.value = input.value.slice(0, pos) + '@Jacky Bot ';
      input.setSelectionRange(pos + 4, pos + 4);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // The chat header carries the same list switch as the AI header —
    // and so does the empty state, which has no header at all.
    bindOnce($('#list-toggle'), 'click', (e) => { e.stopPropagation(); toggleListPane(); });
    bindOnce($('#list-toggle-empty'), 'click', (e) => { e.stopPropagation(); toggleListPane(); });
    // Tapping the empty area closes the list drawer — on a phone that is
    // the only way back that does not involve the little arrow.
    bindOnce($('#list-scrim'), 'click', () => closeListPane());
    // NOTE: the handler is wrapped in a thunk on purpose. `#btn-create-board`
    // is not in the markup and `openCreateBoard` is not defined any more, so
    // passing the bare identifier would evaluate it (and throw) even when
    // the button is absent — which is exactly how a stray ReferenceError
    // once aborted the rest of this function and silently killed every
    // later binding, the composer included.
    const createBoardBtn = $('#btn-create-board');
    if (createBoardBtn) bindOnce(createBoardBtn, 'click', () => openCreateBoard());

    initSearch();

    // lang toggle
    $$('.lang-toggle').forEach(b => bindOnce(b, 'click', () => setLang(lang === 'zh' ? 'en' : 'zh')));

    // safety net: event delegation on topbar-right for all icon-btns
    // (handles the case where direct addEventListener somehow misses — e.g. on older WebKit)
    bindOnce($('.topbar-right'), 'click', (e) => {
      const btn = e.target.closest('button.icon-btn');
      if (!btn) return;
      if (btn._handled) return;     // already handled by direct listener
      // dispatch fallback
      if (btn.id === 'btn-profile') openProfileModal(state.user);
      else if (btn.id === 'btn-bell') { toggleNoticeCenter(); markAnnouncementsRead(); }
      else if (btn.id === 'btn-plus') openModal('modal-plus');
      else if (btn.id === 'btn-lang') { /* has its own listener — do not toggle twice */ }
      else if (btn.id === 'btn-logout') logout();
      else if (btn.id === 'btn-admin') {};  // (deprecated) Jack-only mode: no topbar admin button
    }, true);

    // chat header
    bindOnce($('#chat-back'), 'click', () => {
      state.currentChat = null;
      $('#chat-window').classList.add('hidden');
      $('#chat-empty').classList.remove('hidden');
      if (window.innerWidth <= 820) {
        $('.app-body')?.classList.remove('chat-open');
        $('#chat-back')?.classList.remove('mobile-show');
        $('.right-pane')?.classList.remove('mobile-show');
      }
      renderChats();
    });
    bindOnce($('#chat-refresh'), 'click', async () => {
      if (!state.currentChat) return;
      const btn = $('#chat-refresh');
      btn.style.transform = 'rotate(360deg)';
      btn.style.transition = 'transform 0.5s';
      await loadMessages(); renderMessages(); scrollBottom();
      setTimeout(() => { btn.style.transform = ''; btn.style.transition = ''; }, 500);
    });
    bindOnce($('#chat-info'), 'click', async () => {
      if (!state.currentChat) return;
      if (state.currentChat.type !== 'group') {
        const f = state.friends.find(f => f.id === state.currentChat.id);
        if (f) openProfileModal(f);
        return;
      }
      openGroupInfoModal();
    });

    // composer
    bindOnce($('#chat-composer'), 'submit', (e) => {
      e.preventDefault();
      // The composer keeps the text in the box until the server confirms
      // it, so a second submit while the first is still in flight would
      // post the very same text again.  The send button is disabled for
      // exactly that window — honour it here too, otherwise a double tap
      // (or an Enter keypress) still slips a duplicate through.
      const sendBtn = $('#send-btn');
      if (sendBtn && sendBtn.disabled) return;
      if (state.pendingImage) {
        const img = state.pendingImage;
        state.pendingImage = null;
        $('#chat-input').value = '';
        autoGrowChatInput();
        sendMessage(img, { type: 'image' });
        return;
      }
      const input = $('#chat-input');
      const v = stripDraftPrefix(input.value).trim();
      if (!v) return;
      // Keep the text in the box until the server confirms it, so a failed
      // send never loses the user's message.
      sendMessage(v, {}, input);
    });

    // The send button is type=submit, but iOS Safari sometimes swallows the
    // implicit form submission when the keyboard's return key is used. Wire an
    // explicit click handler as a belt-and-braces fallback.
    bindOnce($('#send-btn'), 'click', (e) => {
      if (e.defaultPrevented) return;
      e.preventDefault();
      $('#chat-composer')?.requestSubmit
        ? $('#chat-composer').requestSubmit()
        : $('#chat-composer')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });

    // Enter sends, Shift+Enter inserts a newline.
    bindOnce($('#chat-input'), 'keydown', (e) => {
      // While the @ picker is open the arrow keys drive it and Enter
      // picks a member instead of sending the message.
      if (mentionState.open) {
        if (e.key === 'ArrowDown') { e.preventDefault(); moveMentionSelection(1); return; }
        if (e.key === 'ArrowUp') { e.preventDefault(); moveMentionSelection(-1); return; }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          applyMention(mentionState.items[mentionState.index]);
          return;
        }
        if (e.key === 'Escape') { e.preventDefault(); hideMentionMenu(); return; }
      }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        $('#chat-composer')?.requestSubmit
          ? $('#chat-composer').requestSubmit()
          : $('#chat-composer')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });
    // Typing "@" in a group chat pulls up the member list.
    bindOnce($('#chat-input'), 'input', () => {
      const el = $('#chat-input');
      autoGrowChatInput();
      const q = detectMentionQuery();
      if (q) { showMentionMenu(q); return; }
      hideMentionMenu();
      // A hand-typed "@name" lights the strip up as well — the strip must
      // tell the truth no matter how the mention got into the box.
      const members = currentGroupMembers();
      const tokens = mentionTokens(el ? el.value : '');
      let found = null;
      for (const tk of tokens) {
        const hit = members.find(x => String(x.username) === tk);
        if (hit) { found = hit; break; }
      }
      if (found) { state.mentionTarget = found; updateMentionPreview(); }
      else if (state.mentionTarget && !inputHasMention(state.mentionTarget.username)) clearMentionTarget();
    });
    // Clicking away from the picker closes it — but NOT when the click
    // was on the @ button: that click is what OPENED the picker.
    bindOnce(document, 'click', (e) => {
      if (!e.target.closest('#mention-menu') && !e.target.closest('#mention-btn')) hideMentionMenu();
    }, undefined, 'mention-close');
    bindOnce($('#mention-preview-cancel'), 'click', () => { removeMentionFromInput(); $('#chat-input')?.focus(); });
    // The @ button next to the picture button: opens the same picker.
    bindOnce($('#mention-btn'), 'click', (e) => {
      e.stopPropagation();
      const c = state.currentChat;
      if (!c || c.type !== 'group') { toast(t('mention_only_group')); return; }
      const input = $('#chat-input');
      if (!input) return;
      input.focus();
      // If the caret is already sitting in an "@something", the picker is
      // what the user wants — don't type a second "@".
      const q = detectMentionQuery();
      if (q) { showMentionMenu(q); return; }
      // Drop an "@" at the caret and let the normal input handler pick it
      // up — one code path for typing "@" and for pressing the button.
      const pos = input.selectionStart == null ? input.value.length : input.selectionStart;
      input.value = input.value.slice(0, pos) + '@' + input.value.slice(pos);
      input.setSelectionRange(pos + 1, pos + 1);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
    bindOnce($('#reply-preview-cancel'), 'click', () => { state.pendingReply = null; $('#reply-preview').classList.add('hidden'); });
    bindOnce($('#img-preview-cancel'), 'click', () => { state.pendingImage = null; $('#img-preview').classList.add('hidden'); });
    bindOnce($('#chat-input'), 'paste', (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const it of items) {
        if (it.kind === 'file' && it.type.startsWith('image/')) {
          const blob = it.getAsFile();
          if (blob) { e.preventDefault(); handleImageFile(blob); return; }
        }
      }
    });
    bindOnce($('#attach-btn'), 'click', () => $('#img-input').click());
    bindOnce($('#img-input'), 'change', (e) => { const f = e.target.files[0]; if (f) handleImageFile(f); e.target.value = ''; });
    // 文件按钮:先弹「发图片 / 发文件」的选择,再选文件。
    bindOnce($('#file-btn'), 'click', () => $('#file-input').click());
    bindOnce($('#file-input'), 'change', (e) => { const f = e.target.files[0]; if (f) handleFileFile(f); e.target.value = ''; });

    // emoji picker (simplified)
    const EMOJIS = ['😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','😘','🥰','😗','😙','😚','🙂','🤗','🤩','🤔','😐','😑','😶','🙄','😏','😣','😥','😮','🤐','😯','😪','😫','😴','😌','😛','😜','😝','🤤','😒','😓','😔','😕','🙃','🤑','😲','☹️','🙁','😖','😞','😟','😤','😢','😭','😦','😧','😨','😩','🤯','😬','😰','😱','🥵','🥶','😳','🤪','😵','😡','😠','🤬','😷','🤒','🤕','🤢','🤮','🤧','😇','🥳','🥺','🤠','🤡','🤥','🤫','🤭','🧐','🤓','👍','👎','👌','✌️','🤞','🤟','🤘','👏','🙌','🙏','💪','❤️','🧡','💛','💚','💙','💜','🖤','🤍','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','🔥','✨','🎉','🎊','💯','💢','💥','💫','💦','💨'];
    bindOnce($('#emoji-btn'), 'click', (e) => {
      e.stopPropagation();
      const p = $('#emoji-picker');
      if (p.classList.contains('hidden')) {
        // 按钮直接挂在 .emoji-picker 上 —— 它自己就是网格容器。
        // 之前多包了一层 div，网格套在空壳上，表情就竖着排成一条了。
        // type="button" 必须写：面板在聊天表单里，button 默认是 submit，
        // 点一下表情会把消息也一起发出去。
        p.innerHTML = EMOJIS.map(em => `<button type="button" class="emoji-cell" data-em="${em}">${em}</button>`).join('');
        p.classList.remove('hidden');
        p.onclick = (ev) => {
          const c = ev.target.closest('.emoji-cell');
          if (c) { const i = $('#chat-input'); i.value += c.dataset.em; i.focus(); }
        };
      } else { p.classList.add('hidden'); }
    });
    bindOnce(document, 'click', (e) => { if (!e.target.closest('#emoji-picker') && !e.target.closest('#emoji-btn')) $('#emoji-picker')?.classList.add('hidden'); }, undefined, 'emoji-close');

    // profile
    bindOnce($('#btn-profile'), 'click', (e) => { e.currentTarget._handled = true; openProfileModal(state.user); });

    // logout
    bindOnce($('#btn-logout'), 'click', (e) => { e.currentTarget._handled = true; logout(); });

    // NOTE: the old `initRootConsole()` call was removed here. The root
    // console feature was deleted from the UI, but the call stayed behind
    // and threw `ReferenceError: initRootConsole is not defined` at runtime.
    // Because it sat in the MIDDLE of bindAppEvents(), the throw aborted
    // every binding that came after it — including the document-level
    // fallbacks below. That is why topbar buttons and message actions
    // stopped responding.

    // admin (deprecated old key system) — Jack-only mode uses regular auth
    // admin wipe button in chat header (Jack only)
    // (wipe-group is bound separately via ensureWipeBound — see below)

    // ULTIMATE FALLBACK: document-level click delegation by data-action.
    // If anything above somehow missed, this still works.
    bindOnce(document, 'click', (e) => {
      const t = e.target.closest('[data-action]');
      if (!t) return;
      const act = t.dataset.action;
      if (act === 'open-admin') { /* deprecated */ e.preventDefault(); }
    }, undefined, 'data-action');

    // plus menu (magnifier)
    bindOnce($('#btn-plus'), 'click', (e) => { e.currentTarget._handled = true; openModal('modal-plus'); });
    // NOTE: handled by a single delegated listener (see ensurePlusActionsBound)
    // instead of per-element binding — enterApp() can run more than once and
    // duplicated handlers made these buttons fire twice / get swallowed.

    // bell
    bindOnce($('#btn-bell'), 'click', (e) => { e.currentTarget._handled = true; toggleNoticeCenter(); markAnnouncementsRead(); });
    // 通知中心：分类切换 + 返回
    bindOnce($('#notice-rail'), 'click', (e) => {
      const b = e.target.closest('.notice-rail-item');
      if (!b) return;
      _noticeKind = b.dataset.kind || 'all';
      _noticeSel = null;
      $('#notice-view')?.classList.remove('detail-open');
      renderNoticeCenter();
      renderNoticeDetail();
    });
    bindOnce($('#notice-back'), 'click', () => {
      // 手机上：详情 -> 列表；桌面上：整个通知中心 -> 原来的页面
      const view = $('#notice-view');
      if (window.innerWidth <= MOBILE_BP && _noticeSel) {
        _noticeSel = null;
        view?.classList.remove('detail-open');
        renderNoticeCenter();
        renderNoticeDetail();
        return;
      }
      closeNoticeCenter();
    });
    // The language toggle. It shows the language you would switch TO,
    // so the label reads as an action rather than as a state.
    bindOnce($('#btn-lang'), 'click', (e) => {
      e.currentTarget._handled = true;
      setLang(lang === 'en' ? 'zh' : 'en');
      toast(lang === 'en' ? t('switched_to_en') : t('switched_to_zh'));
    });

    // add friend form
    bindOnce($('#form-add-friend'), 'submit', async (e) => {
      e.preventDefault();
      const username = $('#add-friend-username').value.trim();
      const tag = ($('#add-friend-tag')?.value || '').trim().slice(0, 24);
      const msg = $('#add-friend-msg'); msg.classList.remove('ok'); msg.textContent = '';
      if (!username) { msg.textContent = t('err_username_required'); return; }
      try {
        const r = await api('/friend/request', { method: 'POST', body: { toUsername: username, tag } });
        msg.classList.add('ok');
        msg.textContent = r.autoAccepted ? t('ok_auto_friend') : t('ok_request_sent');
        if (r.autoAccepted) { await refreshFriends(); await refreshConversations(); renderAll(); setTimeout(() => closeModal('modal-add-friend'), 900); }
        else setTimeout(() => closeModal('modal-add-friend'), 1500);
      } catch (err) { msg.textContent = err.message; }
    });

    // modal close
    $$('[data-close]').forEach(el => bindOnce(el, 'click', (e) => { e.stopPropagation(); closeModal(el.dataset.close); }));
    $$('.modal-mask').forEach(el => bindOnce(el, 'click', (e) => { if (e.target === el) closeModal(el.parentElement?.id || el.closest('.modal')?.id); }));
    // ESC 关掉所有弹窗 —— 唯独「日常使用清单」不行，它必须看完。
    bindOnce(document, 'keydown', (e) => { if (e.key === 'Escape') { $$('.modal:not(.hidden)').forEach(m => { if (m.id === 'modal-guide') return; closeModal(m.id); }); $('#emoji-picker')?.classList.add('hidden'); closeNoticeCenter(); } });
    // ULTIMATE FALLBACK: document-level delegation. If anything above
    // somehow missed (timing, duplicate listeners, etc.), this still works.
    bindOnce(document, 'click', (e) => {
      const closeEl = e.target.closest('[data-close]');
      if (closeEl && closeEl.dataset.close) {
        e.stopPropagation();
        closeModal(closeEl.dataset.close);
        return;
      }
      // Also close on backdrop tap (target is exactly the .modal-mask)
      if (e.target.classList && e.target.classList.contains('modal-mask')) {
        const modal = e.target.closest('.modal');
        if (modal) closeModal(modal.id);
      }
    }, true /* capture so we run before any other handler can swallow it */, 'modal-close');
  }

  // 桌面版:UI 比例跟着屏幕走。1440px 是 1.0 倍,更宽就放大一点,
  // 笔记本窄屏就收一点。只改一个 CSS 变量,样式表自己乘上去。
  function updateUiScale() {
    const w = window.innerWidth;
    let s = 1;
    if (w >= 2100) s = 1.18;
    else if (w >= 1700) s = 1.08;
    else if (w >= 1300) s = 1;
    else if (w >= 1000) s = 0.94;
    else if (w >= 900) s = 0.88;
    else s = 1;                       // 手机端不缩放
    document.documentElement.style.setProperty('--ui', String(s));
  }

  // ---------- init ----------
  function init() {
    try {
      setLang(lang);
      switchAuthTab('login');
      ensureAvatarBound();   // every avatar opens the add-friend menu
      bindMoments();         // 朋友圈(日常)
      bindCover();           // 朋友圈封面(官方配色 / 上传)
      bindGuide();            // 各页面第一次打开时的说明清单
      updateUiScale();
      window.addEventListener('resize', updateUiScale);
      initSplash();         // show full-screen Hello before auth (skipped if logged in)
      startHelloCycler();   // animate the auth tagline across languages
      bindLangPicker();     // 语言选择页 —— 登录/注册之前的那一页
      if (!hasStoredSession()) showLangPicker();
      $$('.lang-toggle, .lang-btn').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); setLang(lang === 'zh' ? 'en' : 'zh'); }));
      $$('.auth-card .tab').forEach(t => t.addEventListener('click', () => switchAuthTab(t.dataset.tab)));
      $('#btn-pick-avatar')?.addEventListener('click', () => openAvatarPicker(_regAvatar, (v) => { _regAvatar = v; paintRegPreview(); }));
      $('#auth-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = $('#auth-username').value.trim();
        const password = $('#auth-password').value;
        const msgEl = $('#auth-msg');
        msgEl.classList.remove('ok'); msgEl.textContent = '';
        if (!username || !password) { msgEl.textContent = t('auth_err_fill'); return; }
        const btn = $('#auth-submit');
        const orig = btn.textContent;
        btn.disabled = true;
        btn.textContent = authMode === 'login' ? t('auth_loading_login') : t('auth_loading_register');
        try {
          const data = await api(authMode === 'login' ? '/login' : '/register', { method: 'POST', body: {
            username, password,
            avatar: _regAvatar.img || null,
            avatar_emoji: _regAvatar.emoji || null,
            // 蜜罐字段:真人这里是空的,脚本填了它后端就会记一条安全事件。
            website: ($('#auth-form [name=website]') || {}).value || '',
          } });
          state.user = data.user; state.token = data.token;
          localStorage.setItem('vve:token', state.token);
          localStorage.setItem('vve:user', JSON.stringify(state.user));
          // 换了账号 —— 之前那次会话恢复发出的 /me 响应就作废了，
          // 不然它回来会把 state.user 改回上一个账号。
          _sessionGen++;
          // The account owns the 550C flag — adopt it on sign-in so the
          // next visit boots the animation the way this account wants.
          await applyBoot550cFromUser(data.user);
          loadPrefs(data.user);
          msgEl.classList.add('ok');
          msgEl.textContent = authMode === 'login' ? t('auth_ok_login') : t('auth_ok_register');
          btn.textContent = '✓';
          // 550C — signing in IS "entering the account" again, and the
          // whole point of the theme is the boot sequence. Play it once
          // more on the way in, then drop the user into the app.
          setTimeout(async () => {
            if (boot550cOn()) {
              await ensureBoot550cLoaded();
              if (window.Boot550C) {
                try { await window.Boot550C.play(); } catch (_) {}
              }
            }
            enterApp();
          }, 300);
        } catch (err) {
          msgEl.textContent = authErrorText(err);
          btn.textContent = orig;
        } finally { btn.disabled = false; }
      });
      tryRestore();
    } catch (e) {
      console.error('VVeChat init error:', e);
      document.body.innerHTML = `<pre style="color:red;padding:20px;white-space:pre-wrap;">Init error:\n${e.stack || e.message}</pre>`;
    }
  }

  // ============================================================
  // Hello cycler — cycles "Hello" in different languages
  // like Apple's "Hello" boot screen
  // ============================================================
  const HELLOS = [
    { lang: 'zh', text: '你好' },
    { lang: 'en', text: 'Hello' },
    { lang: 'ja', text: 'こんにちは' },
    { lang: 'ko', text: '안녕하세요' },
    { lang: 'fr', text: 'Bonjour' },
    { lang: 'es', text: 'Hola' },
    { lang: 'de', text: 'Hallo' },
    { lang: 'it', text: 'Ciao' },
    { lang: 'pt', text: 'Olá' },
    { lang: 'ru', text: 'Привет' },
    { lang: 'ar', text: 'مرحبا' },
    { lang: 'hi', text: 'नमस्ते' },
    { lang: 'th', text: 'สวัสดี' },
    { lang: 'vi', text: 'Xin chào' },
  ];
  function startHelloCycler() {
    const el = $('#hello-cycler');
    if (el) { runCycler(el, 2200); }
    const big = $('#hello-splash-cycler');
    if (big) { runCycler(big, 2200); }
  }
  // 每个元素只留一个定时器 —— 元素被换掉（登出重开）时旧的必须停掉，
  // 否则每登出一次就多一个 2.2 秒的定时器，永远不停。
  const _cyclerTimers = new WeakMap();
  function stopCycler(el) {
    if (!el) return;
    const t = _cyclerTimers.get(el);
    if (t) { clearInterval(t); _cyclerTimers.delete(el); }
  }
  function runCycler(el, interval) {
    stopCycler(el);
    // 从当前界面语言的那句开始 —— 英文界面第一眼看到「Hello」,
    // 而不是跳到一句俄语,免得看着像没切换干净。
    let idx = Math.max(0, HELLOS.findIndex(h => h.lang === lang));
    if (idx < 0) idx = 0;
    const show = () => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      setTimeout(() => {
        el.textContent = HELLOS[idx % HELLOS.length].text;
        el.style.transition = 'opacity 0.6s, transform 0.6s';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        idx++;
      }, 250);
    };
    show();
    _cyclerTimers.set(el, setInterval(show, interval));
  }

  // ============================================================
  // Hello splash — full-screen greeting shown on first visit /
  // after logout. Click anywhere to dismiss and reveal auth.
  // ============================================================
  // 语言选择页 —— 登录/注册之前的那一页
  // ------------------------------------------------------------
  // 选完立刻切成那个语言,后面整个界面(登录页、提示、报错)都是它。
  function showLangPicker() {
    const el = $('#lang-pick');
    if (!el) return;
    el.classList.remove('hidden');
    const first = el.querySelector('.lang-pick-btn');
    if (first) setTimeout(() => first.focus(), 40);
  }
  function hideLangPicker() {
    const el = $('#lang-pick');
    if (el) el.classList.add('hidden');
  }
  // 有没有存着的登录态 —— 决定要不要先过语言选择这一页。
  function hasStoredSession() {
    try { return !!(localStorage.getItem('vve:token') && localStorage.getItem('vve:user')); }
    catch (_) { return false; }
  }
  function bindLangPicker() {
    const el = $('#lang-pick');
    if (!el) return;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('.lang-pick-btn');
      if (!b) return;
      const pick = b.dataset.lang === 'en' ? 'en' : 'zh';
      hideLangPicker();
      if (pick !== lang) setLang(pick);
      else applyI18n();
      // 选完语言直接进去 —— 语言页和「你好」那扇门是同一步，
      // 让人再点一下门只会以为界面没反应。
      dismissSplash();
    });
  }
  // ============================================================
  let splashDismissed = false;
  function initSplash() {
    const splash = $('#hello-splash');
    if (!splash) return;
    let hasSession = false;
    try {
      hasSession = !!(localStorage.getItem('vve:token') && localStorage.getItem('vve:user'));
    } catch (_) {}

    // 550C theme — the boot animation replaces the Hello splash entirely.
    // It plays on top of the login screen / restored session and fades
    // out on its own, so the user lands straight in the app.
    //
    // The decision is made from the localStorage flag, NOT from
    // window.Boot550C: the theme script may still be in flight here,
    // and using it as the gate made the animation never play.
    if (boot550cOn()) {
      splash.classList.add('hidden');
      splash.style.display = 'none';
      splash.style.pointerEvents = 'none';
      splashDismissed = true;
      // Wait for the theme to arrive, THEN play. The overlay covers the
      // screen from the first frame, so there is no flash of the login
      // form in between.
      ensureBoot550cLoaded().then(function () {
        if (!window.Boot550C) return;
        try { window.Boot550C.play(); } catch (_) {}
      });
      return;
    }

    // If user is already restored (has token), skip the splash.
    if (hasSession) { splash.classList.add('hidden'); splashDismissed = true; return; }
    bindGate();
    splash.focus();
  }

  // 开门。门会被换掉（登出后重建），所以每次都现查 DOM。
  function dismissSplash() {
    if (splashDismissed) return;
    splashDismissed = true;
    const splash = $('#hello-splash');
    if (!splash) return;
    // 元素马上要被扔掉了，它那个 2.2 秒的定时器也得跟着停。
    stopCycler(splash.querySelector('#hello-splash-cycler'));
    splash.classList.add('hello-splash-out');
    setTimeout(() => splash.remove(), 500);
  }

  // 门的点击判定绑在 document 的捕获阶段。
  //   为什么：门上压着语言页（z 9500）和 WebHub 详情层（z 1600），真人的
  //   点击先被它们接走，根本到不了门自己身上 —— 绑在门上的 listener 形同
  //   虚设；而脚本 element.click() 是直接往元素上派发，绕开了命中测试，
  //   于是「程序点得动、真人点不动」。捕获阶段在所有冒泡之前跑，中间再插
  //   几层盖板也接得住。pointerdown + click 双保险，键盘也能开门。
  function gatePointer(e) {
    if (splashDismissed) return;
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#hello-splash')) { dismissSplash(); return; }
    if (t.closest('#lang-pick')) {
      // 点语言按钮走按钮自己的逻辑（选语言 + 直接进去）；
      // 点空白就当「点击任意处开始使用」，别把人卡在这一页。
      if (t.closest('.lang-pick-btn')) return;
      hideLangPicker();
      dismissSplash();
    }
  }
  function gateKey(e) {
    if (splashDismissed) return;
    if (e.key === 'Enter' || e.key === ' ') dismissSplash();
  }
  let gateBound = false;
  function bindGate() {
    if (gateBound) return;
    gateBound = true;
    document.addEventListener('pointerdown', gatePointer, true);
    document.addEventListener('click', gatePointer, true);
    document.addEventListener('keydown', gateKey, true);
  }
  function showSplashAgain() {
    // Called on logout — re-create the splash overlay
    splashDismissed = false;
    // 550C theme — play the boot animation instead of the Hello splash.
    if (boot550cOn()) {
      const old = $('#hello-splash');
      if (old) { stopCycler(old.querySelector('#hello-splash-cycler')); old.remove(); }
      ensureBoot550cLoaded().then(function () {
        if (!window.Boot550C) return;
        try { window.Boot550C.play(); } catch (_) {}
      });
      return;
    }
    let splash = $('#hello-splash');
    if (splash) return; // already there
    splash = document.createElement('div');
    splash.id = 'hello-splash';
    splash.className = 'hello-splash';
    splash.setAttribute('role', 'button');
    splash.setAttribute('tabindex', '0');
    splash.innerHTML = `<div class="hello-splash-inner">
      <p id="hello-splash-cycler" class="hello-splash-text">${HELLOS[0].text}</p>
      <p class="hello-splash-hint">${lang === 'zh' ? '（点击任意一处开始使用）' : '(Tap anywhere to start)'}</p>
    </div>`;
    document.body.insertBefore(splash, document.body.firstChild);
    initSplash();
    if (!$('#hello-splash-cycler').dataset.cycling) {
      $('#hello-splash-cycler').dataset.cycling = '1';
      runCycler($('#hello-splash-cycler'), 2200);
    }
  }

  // ============================================================
  // start
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
