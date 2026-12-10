/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  登录 / 注册接口：
  - POST /api/user/register  注册，bcrypt 加密密码后入库
  - POST /api/user/login     登录，bcrypt 校验密码并返回登录凭证
  - 统一返回格式：{ code: 0, message: 'ok', data: ... }
  说明：登录凭证为演示 token，不做服务端会话存储。
*/

const yy_express = require('express');
const yy_bcrypt = require('bcrypt');
const yy_crypto = require('crypto');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();

function yy_fail(yy_res, yy_status, yy_message) {
  yy_res.status(yy_status).json({
    code: yy_status,
    message: yy_message,
    data: null
  });
}

function yy_phoneOk(yy_phone) {
  return /^1[3-9]\d{9}$/.test(yy_phone);
}

function yy_makeToken() {
  if (yy_crypto.randomUUID) return yy_crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/* 注册 */
yy_router.post('/user/register', async function (yy_req, yy_res) {
  const yy_username = String(yy_req.body.username || '').trim();
  const yy_password = String(yy_req.body.password || '');
  const yy_phone = String(yy_req.body.phone || '').trim();

  if (yy_username.length < 2 || yy_username.length > 20) {
    return yy_fail(yy_res, 400, '账号长度需为 2-20 个字符');
  }
  if (!yy_phoneOk(yy_phone)) {
    return yy_fail(yy_res, 400, '手机号格式不正确');
  }
  if (yy_password.length < 6 || yy_password.length > 32) {
    return yy_fail(yy_res, 400, '密码长度需为 6-32 个字符');
  }

  try {
    const [yy_exists] = await yy_pool.query(
      'SELECT id FROM yy_user WHERE username = ? LIMIT 1',
      [yy_username]
    );
    if (yy_exists.length) {
      return yy_fail(yy_res, 409, '账号已存在');
    }

    const yy_hash = await yy_bcrypt.hash(yy_password, 10);
    const [yy_result] = await yy_pool.query(
      'INSERT INTO yy_user (username, phone, password, avatar, register_time, plus_expire) ' +
      'VALUES (?, ?, ?, ?, NOW(), NULL)',
      [yy_username, yy_phone, yy_hash, 'images/yy_user_avatar.jpg']
    );

    yy_res.json({
      code: 0,
      message: '注册成功',
      data: {
        id: yy_result.insertId,
        username: yy_username
      }
    });
  } catch (yy_err) {
    console.error('[登录注册接口] 注册失败：', yy_err);
    if (yy_err && yy_err.code === 'ER_DUP_ENTRY') {
      return yy_fail(yy_res, 409, '账号已存在');
    }
    yy_fail(yy_res, 500, '注册失败');
  }
});

/* 登录 */
yy_router.post('/user/login', async function (yy_req, yy_res) {
  const yy_username = String(yy_req.body.username || '').trim();
  const yy_password = String(yy_req.body.password || '');

  if (!yy_username) return yy_fail(yy_res, 400, '请输入账号');
  if (!yy_password) return yy_fail(yy_res, 400, '请输入密码');

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, username, avatar, ' +
      "DATE_FORMAT(register_time, '%Y-%m-%d') AS register_time, " +
      "DATE_FORMAT(plus_expire, '%Y-%m-%d') AS plus_expire, " +
      'DATEDIFF(CURDATE(), DATE(register_time)) + 1 AS register_days, ' +
      '(plus_expire IS NOT NULL AND plus_expire > NOW()) AS is_plus, password ' +
      'FROM yy_user WHERE username = ? LIMIT 1',
      [yy_username]
    );

    if (!yy_rows.length || !yy_rows[0].password) {
      return yy_fail(yy_res, 401, '账号或密码错误');
    }

    const yy_user = yy_rows[0];
    const yy_matched = await yy_bcrypt.compare(yy_password, yy_user.password);
    if (!yy_matched) {
      return yy_fail(yy_res, 401, '账号或密码错误');
    }

    yy_res.json({
      code: 0,
      message: '登录成功',
      data: {
        token: yy_makeToken(),
        user: {
          id: yy_user.id,
          username: yy_user.username,
          avatar: yy_user.avatar,
          register_time: yy_user.register_time,
          plus_expire: yy_user.plus_expire,
          register_days: yy_user.register_days,
          is_plus: !!yy_user.is_plus
        }
      }
    });
  } catch (yy_err) {
    console.error('[登录注册接口] 登录失败：', yy_err);
    yy_fail(yy_res, 500, '登录失败');
  }
});

module.exports = yy_router;
