/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  冥想 / 睡眠 / 声音素材接口：
  - GET /api/sounds            全部可见素材
  - GET /api/sounds/search     按 keyword 模糊搜索
  - GET /api/sounds/:id        单个素材详情
  - 统一返回格式：{ code: 0, message: 'ok', data: ... }
*/

const yy_express = require('express');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();
const yy_soundFields = 'id, title, `type`, cover_img, audio_url, `desc`, `sort`, is_show';

/* 转义 LIKE 中的通配符，避免用户输入 % 或 _ 时匹配范围失控 */
function yy_escapeLike(yy_keyword) {
  return '%' + String(yy_keyword).replace(/[\\%_]/g, '\\$&') + '%';
}

function yy_sendError(yy_res, yy_err, yy_message) {
  console.error('[声音素材接口] ' + yy_message + '：', yy_err);
  yy_res.status(500).json({
    code: 500,
    message: yy_message,
    data: null
  });
}

/* 搜索：必须放在 /sounds/:id 之前，否则 search 会被当成 id */
yy_router.get('/sounds/search', async function (yy_req, yy_res) {
  const yy_keyword = String(yy_req.query.keyword || '').trim().slice(0, 50);
  const yy_like = yy_escapeLike(yy_keyword);

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT ' + yy_soundFields + ' FROM yy_sound ' +
      'WHERE is_show = 1 AND (title LIKE ? OR `type` LIKE ? OR `desc` LIKE ?) ' +
      'ORDER BY `sort` ASC, id ASC',
      [yy_like, yy_like, yy_like]
    );

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_rows
    });
  } catch (yy_err) {
    yy_sendError(yy_res, yy_err, '搜索失败');
  }
});

/* 全部可见素材 */
yy_router.get('/sounds', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT ' + yy_soundFields + ' FROM yy_sound ' +
      'WHERE is_show = 1 ORDER BY `sort` ASC, id ASC'
    );

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_rows
    });
  } catch (yy_err) {
    yy_sendError(yy_res, yy_err, '获取声音列表失败');
  }
});

/* 单个素材详情 */
yy_router.get('/sounds/:id', async function (yy_req, yy_res) {
  const yy_id = Number(yy_req.params.id);

  if (!Number.isInteger(yy_id) || yy_id <= 0) {
    return yy_res.status(404).json({
      code: 404,
      message: '素材不存在',
      data: null
    });
  }

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT ' + yy_soundFields + ' FROM yy_sound ' +
      'WHERE id = ? AND is_show = 1 LIMIT 1',
      [yy_id]
    );

    if (!yy_rows.length) {
      return yy_res.status(404).json({
        code: 404,
        message: '素材不存在',
        data: null
      });
    }

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_rows[0]
    });
  } catch (yy_err) {
    yy_sendError(yy_res, yy_err, '获取声音详情失败');
  }
});

module.exports = yy_router;
