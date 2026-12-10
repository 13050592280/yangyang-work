<!--
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  数据库记录：按执行顺序追加，禁止覆盖；仅凭本文件可重建数据库。
-->

# 数据库记录

## 2026-12-09 | 新建 yy_carousel 睡眠轮播表

```sql
CREATE DATABASE IF NOT EXISTS yy_project3
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_carousel (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(120) NOT NULL COMMENT '轮播标题',
  img_url VARCHAR(255) NOT NULL COMMENT '图片地址',
  link VARCHAR(255) NOT NULL DEFAULT '' COMMENT '跳转链接',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序，升序',
  is_show TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否显示：1显示，0隐藏',
  PRIMARY KEY (id),
  KEY idx_carousel_sort (`sort`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='睡眠页轮播图';

TRUNCATE TABLE yy_carousel;

INSERT INTO yy_carousel (title, img_url, link, `sort`, is_show) VALUES
('听声音的人', 'images/scene-night.jpg', 'sleep.html', 1, 1),
('在海浪中放松', 'images/scene-ocean.jpg', 'sleep.html', 2, 1),
('走进雨夜', 'images/scene-rain.jpg', 'sleep.html', 3, 1),
('森林里的呼吸', 'images/scene-forest.jpg', 'sleep.html', 4, 1),
('清晨微光', 'images/scene-forest.jpg', 'sleep.html', 5, 0);

SELECT id, title, img_url, link, `sort`, is_show
FROM yy_carousel
ORDER BY `sort` ASC;
```

---

## 2026-12-09 | 新建 yy_sound 冥想/睡眠/声音素材表

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_sound (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(120) NOT NULL COMMENT '素材标题',
  `type` VARCHAR(20) NOT NULL COMMENT '类型：冥想/睡眠/声音',
  cover_img VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图',
  audio_url VARCHAR(255) NOT NULL DEFAULT '' COMMENT '音频地址',
  `desc` VARCHAR(255) NOT NULL DEFAULT '' COMMENT '简介',
  `sort` INT NOT NULL DEFAULT 0 COMMENT '排序，升序',
  is_show TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否显示：1显示，0隐藏',
  PRIMARY KEY (id),
  KEY idx_sound_sort (`sort`),
  KEY idx_sound_type (`type`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='冥想/睡眠/声音素材';

TRUNCATE TABLE yy_sound;

INSERT INTO yy_sound (title, `type`, cover_img, audio_url, `desc`, `sort`, is_show) VALUES
('睡前深呼吸', '睡眠', 'images/scene-night.jpg', '', '放慢呼吸，准备入睡', 1, 1),
('海浪白噪音', '声音', 'images/scene-ocean.jpg', '', '海浪与风的自然声场', 2, 1),
('雨夜入眠', '睡眠', 'images/scene-rain.jpg', '', '雨声陪你慢慢入睡', 3, 1),
('森林晨间冥想', '冥想', 'images/scene-forest.jpg', '', '在鸟鸣与溪流中安住', 4, 1),
('晚安故事：月光海', '睡眠', 'images/yy_card_moon.jpg', '', '一段温柔的睡前故事', 5, 1),
('专注冥想 15 分钟', '冥想', 'images/yy_snd_study.jpg', '', '回到当下，提升专注', 6, 1),
('山谷音钵', '声音', 'images/yy_card_crystal.jpg', '', '音钵回响，放松身心', 7, 1),
('黄昏草地的风', '声音', 'images/yy_snd_dusk.jpg', '', '黄昏与微风的声音', 8, 1),
('晨间唤醒冥想', '冥想', 'images/yy_quote_flower.jpg', '', '用呼吸唤醒身体', 9, 1),
('深夜电台', '睡眠', 'images/scene-night.jpg', '', '低语与夜色，陪你入眠', 10, 1),
('隐藏测试素材', '声音', 'images/scene-forest.jpg', '', 'is_show=0 不应返回', 11, 0);

SELECT id, title, `type`, cover_img, `sort`, is_show FROM yy_sound ORDER BY `sort` ASC;

```


---

## 2026-12-09 | 新建 yy_user、yy_collect、yy_recent、yy_checkin 表

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  username VARCHAR(60) NOT NULL COMMENT '昵称',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像',
  register_time DATETIME NOT NULL COMMENT '注册时间',
  plus_expire DATETIME NULL COMMENT 'Plus 到期时间',
  PRIMARY KEY (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='用户表';

CREATE TABLE IF NOT EXISTS yy_collect (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  sound_id INT UNSIGNED NOT NULL COMMENT '素材 id',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  KEY idx_collect_user (user_id),
  KEY idx_collect_sound (sound_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='收藏表';

CREATE TABLE IF NOT EXISTS yy_recent (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  sound_id INT UNSIGNED NOT NULL COMMENT '素材 id',
  played_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '播放时间',
  PRIMARY KEY (id),
  KEY idx_recent_user (user_id),
  KEY idx_recent_sound (sound_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='最近播放表';

CREATE TABLE IF NOT EXISTS yy_checkin (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 id',
  checkin_date DATE NOT NULL COMMENT '打卡日期',
  PRIMARY KEY (id),
  UNIQUE KEY uk_checkin_user_date (user_id, checkin_date),
  KEY idx_checkin_user (user_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='打卡表';

TRUNCATE TABLE yy_checkin;
TRUNCATE TABLE yy_recent;
TRUNCATE TABLE yy_collect;
TRUNCATE TABLE yy_user;

INSERT INTO yy_user (username, avatar, register_time, plus_expire) VALUES
('杨阳', 'images/yy_avatar.svg', '2025-11-20 09:30:00', '2027-11-20 23:59:59'),
('林知夏', 'images/yy_avatar.svg', '2026-01-08 21:10:00', '2026-12-31 23:59:59'),
('周眠', 'images/yy_avatar.svg', '2026-02-14 20:00:00', NULL),
('陈屿', 'images/yy_avatar.svg', '2026-03-02 08:45:00', '2027-03-02 23:59:59'),
('苏晚', 'images/yy_avatar.svg', '2026-04-19 22:15:00', NULL),
('顾言', 'images/yy_avatar.svg', '2026-05-06 07:50:00', '2026-12-31 23:59:59'),
('江棠', 'images/yy_avatar.svg', '2026-06-21 19:30:00', NULL),
('白露', 'images/yy_avatar.svg', '2026-07-30 23:05:00', '2027-07-30 23:59:59');

INSERT INTO yy_collect (user_id, sound_id, created_at) VALUES
(1, 1, '2026-12-01 21:10:00'),
(1, 2, '2026-12-02 08:30:00'),
(1, 3, '2026-12-03 22:40:00'),
(1, 4, '2026-12-04 07:20:00'),
(1, 5, '2026-12-05 23:10:00'),
(1, 7, '2026-12-06 20:15:00'),
(1, 8, '2026-12-07 18:50:00'),
(1, 9, '2026-12-08 09:05:00');

INSERT INTO yy_recent (user_id, sound_id, played_at) VALUES
(1, 3, '2026-12-08 23:20:00'),
(1, 1, '2026-12-08 22:40:00'),
(1, 2, '2026-12-08 08:10:00'),
(1, 4, '2026-12-07 21:30:00'),
(1, 6, '2026-12-07 19:15:00'),
(1, 7, '2026-12-06 22:05:00'),
(1, 8, '2026-12-05 18:45:00'),
(1, 10, '2026-12-04 23:55:00');

INSERT INTO yy_checkin (user_id, checkin_date) VALUES
(1, '2026-12-01'),
(1, '2026-12-02'),
(1, '2026-12-03'),
(1, '2026-12-04'),
(1, '2026-12-05'),
(1, '2026-12-06'),
(1, '2026-12-07'),
(1, '2026-12-08');

SELECT id, username, avatar, register_time, plus_expire FROM yy_user ORDER BY id ASC;
SELECT COUNT(*) AS collect_count FROM yy_collect WHERE user_id = 1;
SELECT COUNT(*) AS recent_count FROM yy_recent WHERE user_id = 1;
SELECT COUNT(*) AS checkin_count FROM yy_checkin WHERE user_id = 1;

```


---

## 2026-12-09 | yy_user 增加手机号与 bcrypt 密码字段

```sql
USE yy_project3;

ALTER TABLE yy_user
  ADD COLUMN phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号' AFTER username,
  ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'bcrypt 加密密码' AFTER phone,
  ADD UNIQUE KEY uk_user_username (username);

UPDATE yy_user SET phone = '13800000001', password = '$2b$10$BCBJux4PBUuf/YiRprZa3eXz8uI4yhQ9G5q/QMxtXgGDgEdcJEadi' WHERE id = 1;
UPDATE yy_user SET phone = '13800000002' WHERE id = 2;
UPDATE yy_user SET phone = '13800000003' WHERE id = 3;
UPDATE yy_user SET phone = '13800000004' WHERE id = 4;
UPDATE yy_user SET phone = '13800000005' WHERE id = 5;
UPDATE yy_user SET phone = '13800000006' WHERE id = 6;
UPDATE yy_user SET phone = '13800000007' WHERE id = 7;
UPDATE yy_user SET phone = '13800000008' WHERE id = 8;

SELECT id, username, phone, LEFT(password, 7) AS password_prefix, avatar, register_time, plus_expire
FROM yy_user ORDER BY id ASC;

```


---

## 2026-12-09 | 登录后统一用户头像

```sql
UPDATE yy_user
SET avatar = 'images/yy_user_avatar.jpg'
WHERE avatar IS NULL OR avatar <> 'images/yy_user_avatar.jpg';
```

说明：头像图片位于 `frontend/images/yy_user_avatar.jpg`；新注册用户由注册接口写入同一路径。

---

## 2026-12-09 | 新建 yy_story 睡眠故事表

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_story (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  title VARCHAR(120) NOT NULL COMMENT '故事标题',
  cover_img VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图',
  duration VARCHAR(30) NOT NULL DEFAULT '' COMMENT '时长',
  tag VARCHAR(60) NOT NULL DEFAULT '' COMMENT '标签',
  intro VARCHAR(255) NOT NULL DEFAULT '' COMMENT '简介',
  content TEXT NOT NULL COMMENT '正文',
  reader VARCHAR(60) NOT NULL DEFAULT '' COMMENT '朗读者',
  is_lock TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否解锁内容',
  sort INT NOT NULL DEFAULT 0 COMMENT '排序',
  is_show TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否显示',
  PRIMARY KEY (id),
  KEY idx_story_sort (sort)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='睡眠故事表';

TRUNCATE TABLE yy_story;

INSERT INTO yy_story (title, cover_img, duration, tag, intro, content, reader, is_lock, sort, is_show) VALUES
('一棵杉树', 'images/scene-forest.jpg', '18 分钟', '森林 · 睡前故事', '在山谷里，一棵杉树站了很多年。',
'在雪季到来时，去林间挑选一棵美丽的云杉，是人们最期待的圣诞传统之一。\n\n可直到身旁的伙伴都长成了稳重可靠的大树，小杉树看起来依然只有孩童般大小，针叶也长得稀稀落落的，十分不起眼。\n\n是夏天的阳光太轻，承托不起它的树枝？还是冬天的雪花太重，压得它长不高？\n\n小杉树在日复一日的思索与想象中，度过了漫长的林间时光。今晚，让我们走进小杉树的故事，踏上一段寻梦之旅吧。',
'林知夏', 0, 1, 1),
('月光落在海面上', 'images/scene-ocean.jpg', '12 分钟', '海洋 · 放松', '让潮声把夜晚放慢。',
'夜晚的海面很安静，月光像一层薄薄的银纱，落在缓慢起伏的浪上。\n\n远处有船灯，近处只有潮声。风从海岸线吹来，带着一点咸味，也带着白天没有的松弛。\n\n如果你今天很累，就把注意力交给海浪。让它来，也让它走。\n\n在潮汐之间，慢慢把自己放回呼吸里。',
'周眠', 0, 2, 1),
('雨夜来信', 'images/scene-rain.jpg', '15 分钟', '雨夜 · 治愈', '雨声里，有一封写给自己的信。',
'雨落在窗台上，像有人轻轻敲门。你没有起身，只是听见远处的声音一层一层靠近。\n\n这是一封写给自己的信。信里没有催促，也没有答案，只有一句：今天已经做得够好了。\n\n把没说完的话留给雨，把没放下的心事交给夜。\n\n等雨小一点，就去睡吧。',
'苏晚', 1, 3, 1),
('深夜电台', 'images/scene-night.jpg', '20 分钟', '城市 · 独处', '城市安静下来以后，听一段低语。',
'城市安静下来以后，电台里的声音显得格外清晰。\n\n有人点了一首旧歌，有人说起今天的晚饭，还有人只是想让房间里多一点声音。\n\n主持人说，夜里不必急着想明白什么。把灯调暗，把肩膀放松，让这一小段时间只属于你。\n\n这里是深夜电台，陪你到睡意来临。',
'顾言', 0, 4, 1),
('森林里的第一缕光', 'images/scene-forest.jpg', '10 分钟', '清晨 · 自然', '在第一缕光里，慢慢醒来。',
'清晨的森林还没有完全醒来，雾气停在树根之间，鸟鸣从很远的枝头传来。\n\n第一缕光穿过树叶，落在潮湿的苔藓上，像一枚安静的印章。\n\n慢慢吸气，想象光从额头落下来，经过肩膀、手臂，最后停在掌心。\n\n新的一天，不必急着开始。先和自己待一会儿。',
'白露', 0, 5, 1),
('海岸线以北', 'images/scene-ocean.jpg', '16 分钟', '旅行 · 海边', '沿着海岸线往北走，风会带路。',
'沿着海岸线往北走，风会替你带路。\n\n路边的草被吹向同一个方向，海浪一遍遍推上来，又退回去，像在练习放下。\n\n你不需要赶路。停下来听一会儿，看看云层后面的光。\n\n有些答案不在前方，而在你终于愿意慢下来的那一刻。',
'陈屿', 1, 6, 1),
('风经过窗边', 'images/scene-rain.jpg', '8 分钟', '雨声 · 白噪音', '让风穿过窗户，也穿过思绪。',
'风经过窗边，轻轻碰了一下窗帘，又继续往更远的地方去。\n\n它没有停留，也没有解释。只是带来一点凉意，和一段干净的空白。\n\n把呼吸放慢，听风从左边来，再从右边离开。\n\n让声音穿过房间，也穿过此刻的思绪。',
'江棠', 0, 7, 1),
('星星睡着以后', 'images/scene-night.jpg', '22 分钟', '晚安 · 故事', '星星睡着以后，世界安静下来。',
'星星睡着以后，世界安静得像一张柔软的毯子。\n\n白天的声音都退到了很远的地方，只剩心跳和呼吸，一下一下，陪着你。\n\n如果还有未完成的事，就留给明天。如果还有放不下的人，就先放在心里。\n\n晚安。愿你做一个轻一点、慢一点的梦。',
'杨阳', 1, 8, 1);

SELECT id, title, duration, tag, is_lock, sort FROM yy_story ORDER BY sort ASC;

```


---

## 13. 四页内容列表（2026-12-09）

用于此刻页、睡眠页、冥想页、声音页的列表 JSON 接口，建表与测试数据如下：

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_home_list (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(120) NOT NULL,
  sub_title VARCHAR(120) NOT NULL DEFAULT '',
  cover_img VARCHAR(255) NOT NULL DEFAULT '',
  tag VARCHAR(60) NOT NULL DEFAULT '',
  duration VARCHAR(30) NOT NULL DEFAULT '',
  `type` VARCHAR(20) NOT NULL DEFAULT 'rest',
  sort INT NOT NULL DEFAULT 0,
  is_show TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_home_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='此刻页卡片';

CREATE TABLE IF NOT EXISTS yy_sleep_list (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  section VARCHAR(20) NOT NULL,
  title VARCHAR(120) NOT NULL,
  sub_title VARCHAR(120) NOT NULL DEFAULT '',
  cover_img VARCHAR(255) NOT NULL DEFAULT '',
  tag VARCHAR(60) NOT NULL DEFAULT '',
  duration VARCHAR(30) NOT NULL DEFAULT '',
  icon VARCHAR(20) NOT NULL DEFAULT '',
  color VARCHAR(20) NOT NULL DEFAULT '',
  sort INT NOT NULL DEFAULT 0,
  is_show TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_sleep_section (section),
  KEY idx_sleep_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='睡眠页列表';

CREATE TABLE IF NOT EXISTS yy_med_list (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  section VARCHAR(20) NOT NULL,
  title VARCHAR(120) NOT NULL DEFAULT '',
  sub_title VARCHAR(255) NOT NULL DEFAULT '',
  cover_img VARCHAR(255) NOT NULL DEFAULT '',
  color VARCHAR(30) NOT NULL DEFAULT '',
  quote_text TEXT NOT NULL,
  author VARCHAR(60) NOT NULL DEFAULT '',
  avatar_class VARCHAR(20) NOT NULL DEFAULT '',
  sort INT NOT NULL DEFAULT 0,
  is_show TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_med_section (section),
  KEY idx_med_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='冥想页分类与引言';

CREATE TABLE IF NOT EXISTS yy_med_config (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  config_key VARCHAR(50) NOT NULL,
  config_value TEXT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_med_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='冥想页配置';

CREATE TABLE IF NOT EXISTS yy_sound_list (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  section VARCHAR(20) NOT NULL,
  title VARCHAR(120) NOT NULL,
  cover_img VARCHAR(255) NOT NULL DEFAULT '',
  label VARCHAR(60) NOT NULL DEFAULT '',
  is_free TINYINT(1) NOT NULL DEFAULT 1,
  is_vip TINYINT(1) NOT NULL DEFAULT 0,
  sort INT NOT NULL DEFAULT 0,
  is_show TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_sound_section (section),
  KEY idx_sound_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='声音页列表';

TRUNCATE TABLE yy_home_list;
INSERT INTO yy_home_list (title, sub_title, cover_img, tag, duration, `type`, sort, is_show) VALUES
('番茄专注', '轻休息', 'images/yy_card_clock.jpg', '专注', '25 分钟', 'rest', 1, 1),
('呼吸字母', '放松', 'images/yy_card_letters.jpg', '呼吸', '3 分钟', 'rest', 2, 1),
('月光助眠', '入睡', 'images/yy_card_moon.jpg', '睡眠', '20 分钟', 'rest', 3, 1),
('消融疲惫', '舒缓', 'images/yy_card_pinksea.jpg', '放松', '8 分钟', 'repair', 4, 1),
('缓解疲劳', '漂浮', 'images/yy_card_boat.jpg', '恢复', '12 分钟', 'repair', 5, 1),
('松心呼吸', '平静', 'images/scene-ocean.jpg', '呼吸', '10 分钟', 'repair', 6, 1),
('5 分钟轻冥想', '快速进入状态', 'images/yy_card_cloudring.jpg', '专注', '5 分钟', 'focus', 7, 1),
('平复纷乱思绪', '深度专注练习', 'images/yy_card_darkwater.jpg', '专注', '15 分钟', 'focus', 8, 1),
('海边日落', '沉浸式专注', 'images/scene-ocean.jpg', '专注', '20 分钟', 'focus', 9, 1);

TRUNCATE TABLE yy_sleep_list;
INSERT INTO yy_sleep_list (section, title, sub_title, cover_img, tag, duration, icon, color, sort, is_show) VALUES
('tool', '小憩一下', '10-20 分钟', '', '', '', 'nap', 'blue', 1, 1),
('tool', '睡眠监测', '整夜记录', '', '', '', 'moon', 'deep', 2, 1),
('tool', '呼吸练习', '3-10 分钟', '', '', '', 'wave', 'violet', 3, 1),
('recent', '雨天', '声音场景', 'images/scene-rain.jpg', '免费', '', '', '', 1, 1),
('recent', '海洋', '声音场景', 'images/scene-ocean.jpg', '免费', '', '', '', 2, 1),
('recent', '森林', '声音场景', 'images/scene-forest.jpg', '免费', '', '', '', 3, 1),
('recent', '风铃', '声音场景', 'images/yy_card_blue.jpg', '免费', '', '', '', 4, 1),
('fav', '星空', '声音场景', 'images/scene-night.jpg', '免费', '', '', '', 1, 1),
('fav', '月光', '声音场景', 'images/yy_card_moon.jpg', '免费', '', '', '', 2, 1),
('fav', '海浪', '声音场景', 'images/scene-ocean.jpg', '免费', '', '', '', 3, 1),
('fav', '林间', '声音场景', 'images/scene-forest.jpg', '免费', '', '', '', 4, 1),
('nap', '十分钟小憩', '恢复精力', 'images/yy_card_clock.jpg', '', '10 分钟', '', '', 1, 1),
('nap', '午后放松', '舒缓', 'images/yy_card_letters.jpg', '', '15 分钟', '', '', 2, 1),
('nap', '海边小憩', '潮声', 'images/scene-ocean.jpg', '', '20 分钟', '', '', 3, 1),
('quick', 'YogaNidra 快速深睡', '冥想练习', 'images/yy_card_darkwater.jpg', '', '20 分钟', '', '', 1, 1),
('quick', '睡前安定身心', '冥想练习', 'images/yy_card_moon.jpg', '', '12 分钟', '', '', 2, 1),
('quick', '安睡呼吸法', '冥想练习', 'images/yy_card_cloudring.jpg', '', '8 分钟', '', '', 3, 1),
('quick', '快速入眠', '冥想练习', 'images/scene-night.jpg', '', '15 分钟', '', '', 4, 1);

TRUNCATE TABLE yy_med_list;
INSERT INTO yy_med_list (section, title, sub_title, cover_img, color, quote_text, author, avatar_class, sort, is_show) VALUES
('category', '新手入门', '轻一点开始', '', 'beige', '', '', '', 1, 1),
('category', '睡个好觉', '把夜晚交给呼吸', '', 'green', '', '', '', 2, 1),
('category', '减压放松', '松一松肩膀', '', 'blue', '', '', '', 3, 1),
('category', '情绪调节', '和情绪待一会儿', '', 'pink', '', '', '', 4, 1),
('category', '专注高效', '回到当下', '', 'violet', '', '', '', 5, 1),
('category', '内心探索', '看见更深的自己', '', 'mint', '', '', '', 6, 1),
('quote', '', '', '', 'q1', '找一颗属于你自己的星星吧，它会给你指引方向，一直到天明。', '凯蒂·克劳泽', 'a1', 1, 1),
('quote', '', '', '', 'q2', '把注意力放回呼吸，让纷乱的念头像云一样慢慢散开。', '潮汐冥想', 'a2', 2, 1),
('quote', '', '', '', 'q3', '此刻不需要成为更好的自己，只需要安静地和自己待一会儿。', '潮汐冥想', 'a3', 3, 1);

TRUNCATE TABLE yy_med_config;
INSERT INTO yy_med_config (config_key, config_value) VALUES
('stars', '{"total":92,"far":56,"mid":28,"near":8,"drift":72,"meteorMin":6,"meteorMax":12}');

TRUNCATE TABLE yy_sound_list;
INSERT INTO yy_sound_list (section, title, cover_img, label, is_free, is_vip, sort, is_show) VALUES
('recent', '小憩一下', 'images/yy_card_clock.jpg', '声音场景', 1, 0, 1, 1),
('recent', '深夜电台', 'images/scene-night.jpg', '声音场景', 1, 0, 2, 1),
('recent', '林中一日', 'images/scene-forest.jpg', '声音场景', 1, 0, 3, 1),
('recent', '雨落屋檐', 'images/scene-rain.jpg', '声音场景', 1, 0, 4, 1),
('fav', '月光海', 'images/yy_card_moon.jpg', '声音场景', 1, 0, 1, 1),
('fav', '山谷回响', 'images/yy_card_crystal.jpg', '声音场景', 1, 0, 2, 1),
('fav', '海岸线', 'images/scene-ocean.jpg', '声音场景', 1, 0, 3, 1),
('popular', '浮空', 'images/yy_snd_dusk.jpg', '声音场景', 0, 1, 1, 1),
('popular', '深海回声', 'images/scene-ocean.jpg', '声音场景', 1, 0, 2, 1),
('popular', '雨落屋檐', 'images/scene-rain.jpg', '声音场景', 1, 0, 3, 1),
('popular', '山谷音钵', 'images/yy_card_crystal.jpg', '声音场景', 0, 1, 4, 1);

SELECT COUNT(*) AS home_count FROM yy_home_list;
SELECT section, COUNT(*) AS count FROM yy_sleep_list GROUP BY section;
SELECT section, COUNT(*) AS count FROM yy_med_list GROUP BY section;
SELECT section, COUNT(*) AS count FROM yy_sound_list GROUP BY section;
```

---

## 14. 后台管理与访问统计（2026-12-09）

后台管理员表与前台访问日志表；管理员密码使用 bcrypt 加密，演示密码为 `admin123`。

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_admin (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(60) NOT NULL,
  password VARCHAR(255) NOT NULL,
  real_name VARCHAR(60) NOT NULL DEFAULT '',
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  status TINYINT(1) NOT NULL DEFAULT 1,
  token VARCHAR(64) NULL,
  token_expire DATETIME NULL,
  last_login DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_admin_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台管理员';

CREATE TABLE IF NOT EXISTS yy_visit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  path VARCHAR(255) NOT NULL DEFAULT '',
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(255) NOT NULL DEFAULT '',
  visit_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_visit_time (visit_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='前台访问日志';

TRUNCATE TABLE yy_admin;
INSERT INTO yy_admin (username, password, real_name, role, status, created_at) VALUES
('admin', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '杨阳', 'super', 1, DATE_SUB(NOW(), INTERVAL 60 DAY)),
('editor', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '内容编辑', 'editor', 1, DATE_SUB(NOW(), INTERVAL 55 DAY)),
('meditor', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '冥想运营', 'editor', 1, DATE_SUB(NOW(), INTERVAL 48 DAY)),
('soundmaster', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '声音运营', 'editor', 1, DATE_SUB(NOW(), INTERVAL 40 DAY)),
('sleepmaster', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '睡眠运营', 'editor', 1, DATE_SUB(NOW(), INTERVAL 33 DAY)),
('analyst', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '数据分析', 'viewer', 1, DATE_SUB(NOW(), INTERVAL 21 DAY)),
('support', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '客服专员', 'viewer', 1, DATE_SUB(NOW(), INTERVAL 14 DAY)),
('guestadmin', '$2b$10$L0vRdylPyB8G0HKZLm5VM.K2bNOMWI2s7H08X4KWFbfjJ6KPaXCp2', '访客管理员', 'viewer', 0, DATE_SUB(NOW(), INTERVAL 7 DAY));

TRUNCATE TABLE yy_visit_log;
INSERT INTO yy_visit_log (path, ip, user_agent, visit_time) VALUES
('/index.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 6 DAY)),
('/sleep.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 6 DAY)),
('/meditation.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('/sound.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('/index.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('/sleep.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('/meditation.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 3 DAY)),
('/sound.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 3 DAY)),
('/index.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('/sleep.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('/meditation.html', '127.0.0.1', 'Mozilla/5.0 Demo', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('/sound.html', '127.0.0.1', 'Mozilla/5.0 Demo', NOW());

SELECT COUNT(*) AS admin_count FROM yy_admin;
SELECT COUNT(*) AS visit_count FROM yy_visit_log;
```

---

## 15. 冥想页板块内容表（2026-12-10）

用于冥想页推荐大卡、最近、快速释放压力、高效休息、活力唤醒等板块的 JSON 接口数据。

```sql
USE yy_project3;

CREATE TABLE IF NOT EXISTS yy_med_item (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  section VARCHAR(20) NOT NULL,
  title VARCHAR(120) NOT NULL DEFAULT '',
  sub_title VARCHAR(255) NOT NULL DEFAULT '',
  cover_img VARCHAR(255) NOT NULL DEFAULT '',
  extra_class VARCHAR(30) NOT NULL DEFAULT '',
  icon VARCHAR(20) NOT NULL DEFAULT '',
  is_free TINYINT(1) NOT NULL DEFAULT 0,
  sort INT NOT NULL DEFAULT 0,
  is_show TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_med_item_section (section),
  KEY idx_med_item_sort (sort)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='冥想页各板块内容';

TRUNCATE TABLE yy_med_item;
INSERT INTO yy_med_item (section, title, sub_title, cover_img, extra_class, icon, is_free, sort, is_show) VALUES
('featured', '舒缓慢性压力', '15 分钟 · 冥想练习', 'images/yy_med_grass_boat.jpg', '', '', 0, 1, 1),
('featured', '身体疗愈', '20 分钟 · 冥想练习', 'images/yy_card_pinksea.jpg', '', '', 0, 2, 1),
('recent', '小憩一下', '10 分钟 · 恢复精力', 'images/yy_card_clock.jpg', '', '', 1, 1, 1),
('recent', '螺旋呼吸', '8 分钟 · 冥想练习', 'images/yy_med_spiral.jpg', '', '', 1, 2, 1),
('recent', '水晶音钵', '15 分钟 · 声音', 'images/yy_card_crystal.jpg', '', '', 0, 3, 1),
('recent', '海边静坐', '12 分钟 · 冥想练习', 'images/scene-ocean.jpg', '', '', 1, 4, 1),
('recent', '晨间正念', '6 分钟 · 冥想练习', 'images/yy_card_letters.jpg', '', '', 0, 5, 1),
('release1', '释放身心压力', '10-30 分钟 · 冥想练习', 'images/yy_card_letters.jpg', '', '', 0, 1, 1),
('release1', '找回自己的节奏', '15 分钟 · 冥想练习', 'images/yy_card_greenpink.jpg', '', '', 0, 2, 1),
('release1', '回归内在安定', '10 分钟 · 冥想练习', 'images/yy_card_blue.jpg', '', '', 0, 3, 1),
('release2', 'CBT 正念减压', '8 章 · 冥想练习', 'images/yy_card_moon.jpg', '', '', 1, 1, 1),
('release2', '声音疗愈', '15 分钟 · 冥想练习', 'images/scene-rain.jpg', '', '', 1, 2, 1),
('release2', 'STO 情绪记录', '10 分钟 · 冥想练习', 'images/yy_card_crystal.jpg', '', '', 0, 3, 1),
('emotion', '情绪急救', '3 分钟 · 冥想练习', '', 'teal', 'snow', 0, 1, 1),
('emotion', '冲浪呼吸', '5 分钟 · 冥想练习', 'images/scene-ocean.jpg', '', 'surf', 1, 2, 1),
('rest1', '身体疗愈', '20 分钟 · 冥想练习', 'images/yy_card_pinksea.jpg', '', '', 0, 1, 1),
('rest1', '身心清理', '15 分钟 · 冥想练习', 'images/yy_card_boat.jpg', '', '', 0, 2, 1),
('rest1', '呼吸放松', '10 分钟 · 冥想练习', 'images/yy_card_cloudring.jpg', '', '', 0, 3, 1),
('rest2', '消融疲惫', '15 分钟 · 冥想练习', 'images/yy_card_greenpink.jpg', '', '', 0, 1, 1),
('rest2', '小憩', '5-15 分钟 · 恢复精力', 'images/yy_card_clock.jpg', '', '', 0, 2, 1),
('rest2', '声音漫游', '20 分钟 · 声音', 'images/scene-forest.jpg', '', '', 0, 3, 1),
('energy', '晨间唤醒', '5 分钟 · 冥想练习', '', 'sun', 'sun', 1, 1, 1),
('energy', '柠檬切片', '3 分钟 · 冥想练习', 'images/yy_med_lemon.jpg', '', '', 0, 2, 1),
('energy', '能量呼吸法', '3-10 分钟 · 冥想练习', 'images/yy_card_cloudring.jpg', '', '', 0, 3, 1),
('energy', '日间提神', '5-10 分钟 · 冥想练习', 'images/scene-ocean.jpg', '', '', 0, 4, 1),
('energy', '晨光冥想', '5 分钟 · 冥想练习', 'images/yy_card_letters.jpg', '', '', 1, 5, 1),
('albums', '远离“蕉绿”', '回归内在安定', 'images/yy_med_banana.jpg', '', '', 0, 1, 1),
('albums', '身心休息', '忙碌时，也别忘了休息', 'images/yy_med_trees.jpg', '', '', 0, 2, 1),
('office', '找回自己的节奏', '15 分钟 · 冥想练习', 'images/yy_card_letters.jpg', '', '', 0, 1, 1),
('office', '释放工作压力', '10 分钟 · 冥想练习', 'images/yy_card_darkwater.jpg', '', '', 0, 2, 1),
('office', '舒缓慢性压力', '15 分钟 · 冥想练习', 'images/yy_card_boat.jpg', '', '', 0, 3, 1),
('study', '专注', '5-15 分钟 · 冥想练习', 'images/yy_card_cloudring.jpg', '', '', 1, 1, 1),
('study', '平复烦躁', '5-15 分钟 · 冥想练习', 'images/yy_card_pinksea.jpg', '', '', 0, 2, 1),
('study', '海洋专注', '10 分钟 · 声音', 'images/scene-ocean.jpg', '', '', 0, 3, 1),
('series', '7 天冥想入门', '7 章 · 系列', 'images/yy_card_moon.jpg', '', '', 1, 1, 1),
('series', '正念基础', '6 章 · 系列', 'images/yy_card_crystal.jpg', '', '', 1, 2, 1),
('series', '情绪系列', '5 章 · 系列', 'images/yy_card_pinksea.jpg', '', '', 0, 3, 1),
('cantonese', 'YogaNidra 快速深睡', '15 分钟 · 冥想练习', 'images/yy_card_darkwater.jpg', '', '', 0, 1, 1),
('cantonese', '晚安', '5-15 分钟 · 冥想练习', 'images/scene-night.jpg', '', '', 1, 2, 1),
('cantonese', '午休', '10 分钟 · 恢复精力', 'images/yy_card_clock.jpg', '', '', 0, 3, 1);
```
