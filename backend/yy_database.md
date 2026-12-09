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

