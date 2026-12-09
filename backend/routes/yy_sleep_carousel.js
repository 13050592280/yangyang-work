/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  睡眠页轮播图接口：
  - GET /api/sleep-carousel
  - 读取 yy_carousel，按 sort 升序，仅返回 is_show = 1 的记录
  - 统一返回格式：{ code: 0, message: 'ok', data: [...] }
*/

const yy_express = require('express');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();

yy_router.get('/sleep-carousel', async function (yy_req, yy_res) {
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, title, img_url, link, `sort`, is_show ' +
      'FROM yy_carousel WHERE is_show = 1 ORDER BY `sort` ASC, id ASC'
    );

    yy_res.json({
      code: 0,
      message: 'ok',
      data: yy_rows
    });
  } catch (yy_err) {
    console.error('[睡眠轮播接口] 查询失败：', yy_err);
    yy_res.status(500).json({
      code: 500,
      message: '数据库查询失败',
      data: null
    });
  }
});

module.exports = yy_router;
