/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  四页内容列表接口：
  - GET /api/home/list
  - GET /api/sleep/list
  - GET /api/med/list
  - GET /api/sound/list
  - 统一返回格式：{ code: 0, message: 'ok', data: ... }
*/

const yy_express = require('express');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();

function yy_ok(yy_res, yy_data) {
  yy_res.json({
    code: 0,
    message: 'ok',
    data: yy_data
  });
}

function yy_fail(yy_res, yy_err, yy_message) {
  console.error('[列表接口] ' + yy_message + '：', yy_err);
  yy_res.status(500).json({
    code: 500,
    message: yy_message,
    data: null
  });
}

function yy_mapStory(yy_row) {
  return {
    id: yy_row.id,
    title: yy_row.title,
    cover_img: yy_row.cover_img,
    duration: yy_row.duration,
    tag: yy_row.tag,
    intro: yy_row.intro,
    content: yy_row.content,
    reader: yy_row.reader,
    is_lock: !!yy_row.is_lock
  };
}

/* 此刻页卡片 */
yy_router.get('/home/list', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, title, sub_title, cover_img, tag, duration, `type` ' +
      'FROM yy_home_list WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );
    yy_ok(yy_res, yy_rows);
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取此刻页列表失败');
  }
});

/* 睡眠页全部列表 */
yy_router.get('/sleep/list', async function (yy_req, yy_res) {
  try {
    const [yy_storyRows] = await yy_pool.query(
      'SELECT id, title, cover_img, duration, tag, intro, content, reader, is_lock ' +
      'FROM yy_story WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );
    const [yy_rows] = await yy_pool.query(
      'SELECT id, section, title, sub_title, cover_img, tag, duration, icon, color ' +
      'FROM yy_sleep_list WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );

    const yy_groups = {
      tools: [],
      recent: [],
      fav: [],
      nap: [],
      quick: []
    };

    yy_rows.forEach(function (yy_row) {
      const yy_key = yy_row.section === 'tool' ? 'tools' : yy_row.section;
      if (yy_groups[yy_key]) yy_groups[yy_key].push(yy_row);
    });

    yy_ok(yy_res, {
      carousel: yy_storyRows.map(yy_mapStory),
      tools: yy_groups.tools,
      recent: yy_groups.recent,
      fav: yy_groups.fav,
      nap: yy_groups.nap,
      quick: yy_groups.quick
    });
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取睡眠页列表失败');
  }
});

/* 冥想页分类、引言、星空配置 */
yy_router.get('/med/list', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, section, title, sub_title, color, quote_text, author, avatar_class ' +
      'FROM yy_med_list WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );
    const [yy_configRows] = await yy_pool.query(
      "SELECT config_value FROM yy_med_config WHERE config_key = 'stars' LIMIT 1"
    );
    const [yy_itemRows] = await yy_pool.query(
      'SELECT id, section, title, sub_title, cover_img, extra_class, icon, is_free, sort ' +
      'FROM yy_med_item WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );

    const yy_sections = {};
    yy_itemRows.forEach(function (yy_row) {
      if (!yy_sections[yy_row.section]) yy_sections[yy_row.section] = [];
      yy_sections[yy_row.section].push({
        id: yy_row.id,
        title: yy_row.title,
        sub_title: yy_row.sub_title,
        cover_img: yy_row.cover_img,
        extra_class: yy_row.extra_class,
        icon: yy_row.icon,
        is_free: !!yy_row.is_free
      });
    });

    const yy_categories = yy_rows
      .filter(function (yy_row) { return yy_row.section === 'category'; })
      .map(function (yy_row) {
        return {
          id: yy_row.id,
          title: yy_row.title,
          sub_title: yy_row.sub_title,
          color: yy_row.color
        };
      });

    const yy_quotes = yy_rows
      .filter(function (yy_row) { return yy_row.section === 'quote'; })
      .map(function (yy_row) {
        return {
          id: yy_row.id,
          text: yy_row.quote_text,
          author: yy_row.author,
          avatar_class: yy_row.avatar_class,
          color: yy_row.color
        };
      });

    var yy_stars = {
      total: 92,
      far: 56,
      mid: 28,
      near: 8,
      drift: 72,
      meteorMin: 6,
      meteorMax: 12
    };
    if (yy_configRows.length && yy_configRows[0].config_value) {
      try {
        yy_stars = JSON.parse(yy_configRows[0].config_value);
      } catch (yy_parseErr) {
        console.error('[列表接口] 星空配置解析失败：', yy_parseErr);
      }
    }

    yy_ok(yy_res, {
      categories: yy_categories,
      quotes: yy_quotes,
      stars: yy_stars,
      sections: yy_sections
    });
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取冥想页列表失败');
  }
});

/* 声音页最近、收藏、最受欢迎 */
yy_router.get('/sound/list', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, section, title, cover_img, label, is_free, is_vip ' +
      'FROM yy_sound_list WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );

    const yy_groups = {
      recent: [],
      fav: [],
      popular: []
    };

    yy_rows.forEach(function (yy_row) {
      if (!yy_groups[yy_row.section]) return;
      yy_groups[yy_row.section].push({
        id: yy_row.id,
        title: yy_row.title,
        cover_img: yy_row.cover_img,
        label: yy_row.label,
        is_free: !!yy_row.is_free,
        is_vip: !!yy_row.is_vip
      });
    });

    yy_ok(yy_res, yy_groups);
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取声音页列表失败');
  }
});

module.exports = yy_router;
