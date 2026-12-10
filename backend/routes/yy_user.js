/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  个人中心接口：
  - GET /api/user/info     用户基础信息、注册天数、Plus 到期时间
  - GET /api/user/checkin  打卡日历数据
  - GET /api/user/collect  收藏列表
  - GET /api/user/recent   最近播放列表
  - 统一返回格式：{ code: 0, message: 'ok', data: ... }
  说明：当前为演示用户 id = 1，不做登录鉴权。
*/

const yy_express = require('express');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();

/* 从 query 读取用户 id；未传时默认演示用户 1 */
function yy_getUserId(yy_req) {
  var yy_id = parseInt(yy_req.query.user_id, 10);
  return (yy_id && yy_id > 0) ? yy_id : 1;
}

function yy_ok(yy_res, yy_data) {
  yy_res.json({
    code: 0,
    message: 'ok',
    data: yy_data
  });
}

function yy_fail(yy_res, yy_err, yy_message) {
  console.error('[个人中心接口] ' + yy_message + '：', yy_err);
  yy_res.status(500).json({
    code: 500,
    message: yy_message,
    data: null
  });
}

/* 连续打卡天数：从最后一次打卡往前按自然日连续计算 */
function yy_continuousDays(yy_dates) {
  if (!yy_dates.length) return 0;

  var yy_count = 1;
  for (var yy_i = yy_dates.length - 1; yy_i > 0; yy_i--) {
    var yy_curr = new Date(yy_dates[yy_i] + 'T00:00:00');
    var yy_prev = new Date(yy_dates[yy_i - 1] + 'T00:00:00');
    if (Math.round((yy_curr - yy_prev) / 86400000) === 1) {
      yy_count++;
    } else {
      break;
    }
  }
  return yy_count;
}

/* 用户基础信息 */
yy_router.get('/user/info', async function (yy_req, yy_res) {
  const yy_userId = yy_getUserId(yy_req);
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, username, avatar, ' +
      "DATE_FORMAT(register_time, '%Y-%m-%d') AS register_time, " +
      "DATE_FORMAT(plus_expire, '%Y-%m-%d') AS plus_expire, " +
      'DATEDIFF(CURDATE(), DATE(register_time)) + 1 AS register_days, ' +
      '(plus_expire IS NOT NULL AND plus_expire > NOW()) AS is_plus ' +
      'FROM yy_user WHERE id = ? LIMIT 1',
      [yy_userId]
    );

    if (!yy_rows.length) {
      return yy_res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }

    const yy_user = yy_rows[0];
    yy_user.is_plus = !!yy_user.is_plus;
    yy_ok(yy_res, yy_user);
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取用户信息失败');
  }
});

/* 打卡日历 */
yy_router.get('/user/checkin', async function (yy_req, yy_res) {
  const yy_userId = yy_getUserId(yy_req);
  try {
    const [yy_rows] = await yy_pool.query(
      "SELECT DATE_FORMAT(checkin_date, '%Y-%m-%d') AS checkin_date " +
      'FROM yy_checkin WHERE user_id = ? ORDER BY checkin_date ASC',
      [yy_userId]
    );

    const yy_dates = yy_rows.map(function (yy_row) {
      return yy_row.checkin_date;
    });

    var yy_month = yy_dates.length ? yy_dates[yy_dates.length - 1].slice(0, 7) : '';
    if (!yy_month) {
      const [yy_nowRows] = await yy_pool.query(
        "SELECT DATE_FORMAT(CURDATE(), '%Y-%m') AS month"
      );
      yy_month = yy_nowRows[0].month;
    }

    const yy_monthDates = yy_dates.filter(function (yy_date) {
      return yy_date.slice(0, 7) === yy_month;
    });

    yy_ok(yy_res, {
      month: yy_month,
      checkin_dates: yy_monthDates,
      continuous_days: yy_continuousDays(yy_dates),
      total_days: yy_monthDates.length
    });
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取打卡数据失败');
  }
});

/* 收藏列表 */
yy_router.get('/user/collect', async function (yy_req, yy_res) {
  const yy_userId = yy_getUserId(yy_req);
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT c.id, c.sound_id, ' +
      "DATE_FORMAT(c.created_at, '%Y-%m-%d') AS collected_at, " +
      's.title, s.`type`, s.cover_img, s.`desc` ' +
      'FROM yy_collect c ' +
      'JOIN yy_sound s ON s.id = c.sound_id ' +
      'WHERE c.user_id = ? AND s.is_show = 1 ' +
      'ORDER BY c.created_at DESC, c.id DESC',
      [yy_userId]
    );

    yy_ok(yy_res, yy_rows);
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取收藏列表失败');
  }
});

/* 最近播放列表 */
yy_router.get('/user/recent', async function (yy_req, yy_res) {
  const yy_userId = yy_getUserId(yy_req);
  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT r.id, r.sound_id, ' +
      "DATE_FORMAT(r.played_at, '%Y-%m-%d %H:%i') AS played_at, " +
      's.title, s.`type`, s.cover_img, s.`desc` ' +
      'FROM yy_recent r ' +
      'JOIN yy_sound s ON s.id = r.sound_id ' +
      'WHERE r.user_id = ? AND s.is_show = 1 ' +
      'ORDER BY r.played_at DESC, r.id DESC LIMIT 20',
      [yy_userId]
    );

    yy_ok(yy_res, yy_rows);
  } catch (yy_err) {
    yy_fail(yy_res, yy_err, '获取最近播放失败');
  }
});

module.exports = yy_router;
