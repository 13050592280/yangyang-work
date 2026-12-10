/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  睡眠故事接口：
  - GET /api/story/list   轮播故事列表
  - GET /api/story/:id    单条故事详情
  - 统一返回格式：{ code: 0, message: 'ok', data: ... }
*/

const yy_express = require('express');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();
const yy_storyFields = 'id, title, cover_img, duration, tag, intro, content, reader, is_lock';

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

function yy_sendError(yy_res, yy_err, yy_message) {
  console.error('[故事接口] ' + yy_message + '：', yy_err);
  yy_res.status(500).json({
    code: 500,
    message: yy_message,
    data: null
  });
}

/* 轮播故事列表 */
yy_router.get('/story/list', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT ' + yy_storyFields + ' FROM yy_story ' +
      'WHERE is_show = 1 ORDER BY sort ASC, id ASC'
    );

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_rows.map(yy_mapStory)
    });
  } catch (yy_err) {
    yy_sendError(yy_res, yy_err, '获取故事列表失败');
  }
});

/* 单条故事详情 */
yy_router.get('/story/:id', async function (yy_req, yy_res) {
  const yy_id = Number(yy_req.params.id);

  if (!Number.isInteger(yy_id) || yy_id <= 0) {
    return yy_res.status(404).json({
      code: 404,
      message: '故事不存在',
      data: null
    });
  }

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT ' + yy_storyFields + ' FROM yy_story ' +
      'WHERE id = ? AND is_show = 1 LIMIT 1',
      [yy_id]
    );

    if (!yy_rows.length) {
      return yy_res.status(404).json({
        code: 404,
        message: '故事不存在',
        data: null
      });
    }

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_mapStory(yy_rows[0])
    });
  } catch (yy_err) {
    yy_sendError(yy_res, yy_err, '获取故事详情失败');
  }
});

module.exports = yy_router;
