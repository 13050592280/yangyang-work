/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  后台管理接口（统一前缀 /api/admin）：
  - POST   /api/admin/login          管理员登录（公开）
  - POST   /api/admin/logout         退出登录（需鉴权）
  - GET    /api/admin/profile        当前管理员信息（需鉴权）
  - GET    /api/admin/dashboard      仪表盘真实统计数据（需鉴权）
  - 睡眠故事：GET/POST /api/admin/story、PUT/DELETE /api/admin/story/:id
  - 冥想内容：GET/POST /api/admin/med、PUT/DELETE /api/admin/med/:id
  - 声音场景：GET/POST /api/admin/sound、PUT/DELETE /api/admin/sound/:id
  说明：除登录外，所有接口必须携带 Authorization: Bearer <token>；
        统一返回格式 { code, message, data }，未登录返回 HTTP 401。
*/

const yy_express = require('express');
const yy_bcrypt = require('bcrypt');
const yy_crypto = require('crypto');
const yy_pool = require('../yy_db');

const yy_router = yy_express.Router();

/* ==================== 通用工具 ==================== */

function yy_ok(yy_res, yy_data, yy_message) {
  yy_res.json({
    code: 0,
    message: yy_message || 'ok',
    data: yy_data
  });
}

function yy_err(yy_res, yy_status, yy_message) {
  yy_res.status(yy_status).json({
    code: yy_status,
    message: yy_message,
    data: null
  });
}

function yy_str(yy_value) {
  return String(yy_value == null ? '' : yy_value).trim();
}

function yy_int(yy_value, yy_default) {
  const yy_num = parseInt(yy_value, 10);
  return Number.isFinite(yy_num) ? yy_num : yy_default;
}

function yy_flag(yy_value) {
  return (yy_value === true || yy_value === 1 || yy_value === '1' || yy_value === 'true' || yy_value === 'on') ? 1 : 0;
}

function yy_like(yy_keyword) {
  return '%' + yy_keyword + '%';
}

function yy_page(yy_req) {
  let yy_pageNo = yy_int(yy_req.query.page, 1);
  let yy_pageSize = yy_int(yy_req.query.page_size, 8);
  if (yy_pageNo < 1) yy_pageNo = 1;
  if (yy_pageSize < 1) yy_pageSize = 8;
  if (yy_pageSize > 50) yy_pageSize = 50;
  return {
    page: yy_pageNo,
    size: yy_pageSize,
    offset: (yy_pageNo - 1) * yy_pageSize
  };
}

function yy_pageData(yy_list, yy_total, yy_pager) {
  return {
    list: yy_list,
    total: yy_total,
    page: yy_pager.page,
    page_size: yy_pager.size,
    total_pages: Math.max(1, Math.ceil(yy_total / yy_pager.size))
  };
}

function yy_fail500(yy_res, yy_error, yy_message) {
  console.error('[后台管理接口] ' + yy_message + '：', yy_error);
  yy_err(yy_res, 500, yy_message);
}

/* 提取管理员 token：Authorization: Bearer xxx 或 X-Admin-Token */
function yy_token(yy_req) {
  const yy_auth = yy_req.headers.authorization || '';
  const yy_match = /^Bearer\s+(.+)$/i.exec(yy_auth);
  if (yy_match) return yy_match[1].trim();
  return yy_str(yy_req.headers['x-admin-token']);
}

/* ==================== 登录鉴权中间件 ==================== */

async function yy_guard(yy_req, yy_res, yy_next) {
  const yy_adminToken = yy_token(yy_req);
  if (!yy_adminToken) {
    return yy_err(yy_res, 401, '未登录或登录已过期，请先登录后台');
  }

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, username, real_name, role FROM yy_admin ' +
      'WHERE token = ? AND status = 1 AND token_expire IS NOT NULL AND token_expire > NOW() LIMIT 1',
      [yy_adminToken]
    );
    if (!yy_rows.length) {
      return yy_err(yy_res, 401, '未登录或登录已过期，请先登录后台');
    }
    yy_req.yy_admin = yy_rows[0];
    yy_next();
  } catch (yy_dbErr) {
    console.error('[后台管理接口] 鉴权查询失败：', yy_dbErr);
    yy_err(yy_res, 500, '鉴权失败，请稍后重试');
  }
}

/* ==================== 登录 / 退出 / 资料 ==================== */

yy_router.post('/admin/login', async function (yy_req, yy_res) {
  const yy_username = yy_str(yy_req.body.username);
  const yy_password = String(yy_req.body.password || '');

  if (!yy_username) return yy_err(yy_res, 400, '请输入管理员账号');
  if (!yy_password) return yy_err(yy_res, 400, '请输入管理员密码');

  try {
    const [yy_rows] = await yy_pool.query(
      'SELECT id, username, password, real_name, role, status FROM yy_admin WHERE username = ? LIMIT 1',
      [yy_username]
    );
    if (!yy_rows.length) return yy_err(yy_res, 401, '管理员账号或密码错误');

    const yy_admin = yy_rows[0];
    if (!yy_admin.status) return yy_err(yy_res, 403, '该管理员账号已被禁用');

    const yy_matched = await yy_bcrypt.compare(yy_password, yy_admin.password);
    if (!yy_matched) return yy_err(yy_res, 401, '管理员账号或密码错误');

    const yy_newToken = yy_crypto.randomUUID
      ? yy_crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);

    await yy_pool.query(
      'UPDATE yy_admin SET token = ?, token_expire = DATE_ADD(NOW(), INTERVAL 12 HOUR), last_login = NOW() WHERE id = ?',
      [yy_newToken, yy_admin.id]
    );

    yy_ok(yy_res, {
      token: yy_newToken,
      admin: {
        id: yy_admin.id,
        username: yy_admin.username,
        real_name: yy_admin.real_name,
        role: yy_admin.role
      }
    }, '登录成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '管理员登录失败');
  }
});

yy_router.post('/admin/logout', yy_guard, async function (yy_req, yy_res) {
  try {
    await yy_pool.query('UPDATE yy_admin SET token = NULL, token_expire = NULL WHERE id = ?', [yy_req.yy_admin.id]);
    yy_ok(yy_res, null, '已退出登录');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '退出登录失败');
  }
});

yy_router.get('/admin/profile', yy_guard, function (yy_req, yy_res) {
  yy_ok(yy_res, yy_req.yy_admin);
});

/* ==================== 仪表盘统计 ==================== */

function yy_dateKey(yy_date) {
  const yy_month = ('0' + (yy_date.getMonth() + 1)).slice(-2);
  const yy_day = ('0' + yy_date.getDate()).slice(-2);
  return yy_date.getFullYear() + '-' + yy_month + '-' + yy_day;
}

yy_router.get('/admin/dashboard', yy_guard, async function (yy_req, yy_res) {
  try {
    const [yy_storyRows, yy_medRows, yy_soundRows, yy_visitRows, yy_trendRows, yy_soundSecRows, yy_lockRows] = await Promise.all([
      yy_pool.query('SELECT COUNT(*) AS c FROM yy_story'),
      yy_pool.query("SELECT COUNT(*) AS c FROM yy_med_list WHERE section = 'category'"),
      yy_pool.query('SELECT COUNT(*) AS c FROM yy_sound_list'),
      yy_pool.query('SELECT COUNT(*) AS c FROM yy_visit_log'),
      yy_pool.query(
        "SELECT DATE_FORMAT(visit_time, '%Y-%m-%d') AS d, COUNT(*) AS c FROM yy_visit_log " +
        'WHERE visit_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY d'
      ),
      yy_pool.query('SELECT section, COUNT(*) AS c FROM yy_sound_list GROUP BY section'),
      yy_pool.query('SELECT is_lock, COUNT(*) AS c FROM yy_story GROUP BY is_lock')
    ]);

    const yy_storyTotal = Number(yy_storyRows[0][0].c);
    const yy_medTotal = Number(yy_medRows[0][0].c);
    const yy_soundTotal = Number(yy_soundRows[0][0].c);
    const yy_visitTotal = Number(yy_visitRows[0][0].c);

    // 近 7 天访问趋势（缺失日期补 0）
    const yy_trendMap = {};
    yy_trendRows[0].forEach(function (yy_row) {
      yy_trendMap[yy_row.d] = Number(yy_row.c);
    });
    const yy_trend = [];
    for (let yy_i = 6; yy_i >= 0; yy_i--) {
      const yy_day = new Date();
      yy_day.setHours(0, 0, 0, 0);
      yy_day.setDate(yy_day.getDate() - yy_i);
      const yy_key = yy_dateKey(yy_day);
      yy_trend.push({
        date: yy_key.slice(5),
        full_date: yy_key,
        count: yy_trendMap[yy_key] || 0
      });
    }

    const yy_sectionLabel = { recent: '最近', fav: '收藏', popular: '最受欢迎' };
    const yy_soundSections = yy_soundSecRows[0].map(function (yy_row) {
      return {
        name: yy_sectionLabel[yy_row.section] || yy_row.section,
        value: Number(yy_row.c)
      };
    });

    const yy_storyLock = [];
    yy_lockRows[0].forEach(function (yy_row) {
      yy_storyLock.push({
        name: yy_row.is_lock ? '锁定内容' : '免费内容',
        value: Number(yy_row.c)
      });
    });

    yy_ok(yy_res, {
      stats: {
        story_total: yy_storyTotal,
        med_category_total: yy_medTotal,
        sound_total: yy_soundTotal,
        visit_total: yy_visitTotal
      },
      entities: [
        { name: '睡眠故事', value: yy_storyTotal },
        { name: '冥想分类', value: yy_medTotal },
        { name: '声音场景', value: yy_soundTotal },
        { name: '用户访问', value: yy_visitTotal }
      ],
      visit_trend: yy_trend,
      sound_sections: yy_soundSections,
      story_lock: yy_storyLock,
      updated_at: new Date().toISOString()
    });
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '获取仪表盘统计失败');
  }
});

/* ==================== 睡眠故事 CRUD ==================== */

yy_router.get('/admin/story', yy_guard, async function (yy_req, yy_res) {
  const yy_pager = yy_page(yy_req);
  const yy_keyword = yy_str(yy_req.query.keyword);
  const yy_where = [];
  const yy_params = [];

  if (yy_keyword) {
    const yy_l = yy_like(yy_keyword);
    yy_where.push('(title LIKE ? OR tag LIKE ? OR reader LIKE ? OR intro LIKE ?)');
    yy_params.push(yy_l, yy_l, yy_l, yy_l);
  }
  const yy_whereSql = yy_where.length ? ' WHERE ' + yy_where.join(' AND ') : '';

  try {
    const [yy_countRows] = await yy_pool.query('SELECT COUNT(*) AS c FROM yy_story' + yy_whereSql, yy_params);
    const [yy_rows] = await yy_pool.query(
      'SELECT id, title, cover_img, duration, tag, intro, content, reader, is_lock, sort, is_show ' +
      'FROM yy_story' + yy_whereSql + ' ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?',
      yy_params.concat([yy_pager.size, yy_pager.offset])
    );

    yy_rows.forEach(function (yy_row) {
      yy_row.is_lock = !!yy_row.is_lock;
      yy_row.is_show = !!yy_row.is_show;
    });

    yy_ok(yy_res, yy_pageData(yy_rows, Number(yy_countRows[0].c), yy_pager));
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '获取故事列表失败');
  }
});

yy_router.post('/admin/story', yy_guard, async function (yy_req, yy_res) {
  const yy_body = yy_req.body || {};
  const yy_title = yy_str(yy_body.title);
  if (!yy_title) return yy_err(yy_res, 400, '故事标题不能为空');

  try {
    const [yy_result] = await yy_pool.query(
      'INSERT INTO yy_story (title, cover_img, duration, tag, intro, content, reader, is_lock, sort, is_show) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        yy_title,
        yy_str(yy_body.cover_img),
        yy_str(yy_body.duration),
        yy_str(yy_body.tag),
        yy_str(yy_body.intro),
        String(yy_body.content || ''),
        yy_str(yy_body.reader),
        yy_flag(yy_body.is_lock),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show)
      ]
    );
    yy_ok(yy_res, { id: yy_result.insertId }, '故事新增成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '新增故事失败');
  }
});

yy_router.put('/admin/story/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  const yy_body = yy_req.body || {};
  const yy_title = yy_str(yy_body.title);
  if (!yy_id) return yy_err(yy_res, 404, '故事不存在');
  if (!yy_title) return yy_err(yy_res, 400, '故事标题不能为空');

  try {
    const [yy_exists] = await yy_pool.query('SELECT id FROM yy_story WHERE id = ? LIMIT 1', [yy_id]);
    if (!yy_exists.length) return yy_err(yy_res, 404, '故事不存在');

    await yy_pool.query(
      'UPDATE yy_story SET title = ?, cover_img = ?, duration = ?, tag = ?, intro = ?, content = ?, ' +
      'reader = ?, is_lock = ?, sort = ?, is_show = ? WHERE id = ?',
      [
        yy_title,
        yy_str(yy_body.cover_img),
        yy_str(yy_body.duration),
        yy_str(yy_body.tag),
        yy_str(yy_body.intro),
        String(yy_body.content || ''),
        yy_str(yy_body.reader),
        yy_flag(yy_body.is_lock),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show),
        yy_id
      ]
    );
    yy_ok(yy_res, { id: yy_id }, '故事修改成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '修改故事失败');
  }
});

yy_router.delete('/admin/story/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  if (!yy_id) return yy_err(yy_res, 404, '故事不存在');

  try {
    const [yy_result] = await yy_pool.query('DELETE FROM yy_story WHERE id = ?', [yy_id]);
    if (!yy_result.affectedRows) return yy_err(yy_res, 404, '故事不存在');
    yy_ok(yy_res, { id: yy_id }, '故事删除成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '删除故事失败');
  }
});

/* ==================== 冥想内容 CRUD ==================== */

const yy_medSections = ['category', 'quote'];

yy_router.get('/admin/med', yy_guard, async function (yy_req, yy_res) {
  const yy_pager = yy_page(yy_req);
  const yy_keyword = yy_str(yy_req.query.keyword);
  const yy_section = yy_str(yy_req.query.section);
  const yy_where = [];
  const yy_params = [];

  if (yy_keyword) {
    const yy_l = yy_like(yy_keyword);
    yy_where.push('(title LIKE ? OR sub_title LIKE ? OR quote_text LIKE ? OR author LIKE ?)');
    yy_params.push(yy_l, yy_l, yy_l, yy_l);
  }
  if (yy_medSections.indexOf(yy_section) >= 0) {
    yy_where.push('section = ?');
    yy_params.push(yy_section);
  }
  const yy_whereSql = yy_where.length ? ' WHERE ' + yy_where.join(' AND ') : '';

  try {
    const [yy_countRows] = await yy_pool.query('SELECT COUNT(*) AS c FROM yy_med_list' + yy_whereSql, yy_params);
    const [yy_rows] = await yy_pool.query(
      'SELECT id, section, title, sub_title, cover_img, color, quote_text, author, avatar_class, sort, is_show ' +
      'FROM yy_med_list' + yy_whereSql + ' ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?',
      yy_params.concat([yy_pager.size, yy_pager.offset])
    );

    yy_rows.forEach(function (yy_row) {
      yy_row.is_show = !!yy_row.is_show;
    });

    yy_ok(yy_res, yy_pageData(yy_rows, Number(yy_countRows[0].c), yy_pager));
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '获取冥想内容失败');
  }
});

yy_router.post('/admin/med', yy_guard, async function (yy_req, yy_res) {
  const yy_body = yy_req.body || {};
  const yy_section = yy_str(yy_body.section) || 'category';
  const yy_title = yy_str(yy_body.title);
  const yy_quote = String(yy_body.quote_text || '');

  if (yy_medSections.indexOf(yy_section) < 0) return yy_err(yy_res, 400, '冥想内容类型不正确');
  if (yy_section === 'category' && !yy_title) return yy_err(yy_res, 400, '分类名称不能为空');
  if (yy_section === 'quote' && !yy_quote.trim()) return yy_err(yy_res, 400, '引言内容不能为空');

  try {
    const [yy_result] = await yy_pool.query(
      'INSERT INTO yy_med_list (section, title, sub_title, cover_img, color, quote_text, author, avatar_class, sort, is_show) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        yy_section,
        yy_title,
        yy_str(yy_body.sub_title),
        yy_str(yy_body.cover_img),
        yy_str(yy_body.color),
        yy_quote,
        yy_str(yy_body.author),
        yy_str(yy_body.avatar_class),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show)
      ]
    );
    yy_ok(yy_res, { id: yy_result.insertId }, '冥想内容新增成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '新增冥想内容失败');
  }
});

yy_router.put('/admin/med/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  const yy_body = yy_req.body || {};
  const yy_section = yy_str(yy_body.section) || 'category';
  const yy_title = yy_str(yy_body.title);
  const yy_quote = String(yy_body.quote_text || '');

  if (!yy_id) return yy_err(yy_res, 404, '冥想内容不存在');
  if (yy_medSections.indexOf(yy_section) < 0) return yy_err(yy_res, 400, '冥想内容类型不正确');
  if (yy_section === 'category' && !yy_title) return yy_err(yy_res, 400, '分类名称不能为空');
  if (yy_section === 'quote' && !yy_quote.trim()) return yy_err(yy_res, 400, '引言内容不能为空');

  try {
    const [yy_exists] = await yy_pool.query('SELECT id FROM yy_med_list WHERE id = ? LIMIT 1', [yy_id]);
    if (!yy_exists.length) return yy_err(yy_res, 404, '冥想内容不存在');

    await yy_pool.query(
      'UPDATE yy_med_list SET section = ?, title = ?, sub_title = ?, cover_img = ?, color = ?, quote_text = ?, ' +
      'author = ?, avatar_class = ?, sort = ?, is_show = ? WHERE id = ?',
      [
        yy_section,
        yy_title,
        yy_str(yy_body.sub_title),
        yy_str(yy_body.cover_img),
        yy_str(yy_body.color),
        yy_quote,
        yy_str(yy_body.author),
        yy_str(yy_body.avatar_class),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show),
        yy_id
      ]
    );
    yy_ok(yy_res, { id: yy_id }, '冥想内容修改成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '修改冥想内容失败');
  }
});

yy_router.delete('/admin/med/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  if (!yy_id) return yy_err(yy_res, 404, '冥想内容不存在');

  try {
    const [yy_result] = await yy_pool.query('DELETE FROM yy_med_list WHERE id = ?', [yy_id]);
    if (!yy_result.affectedRows) return yy_err(yy_res, 404, '冥想内容不存在');
    yy_ok(yy_res, { id: yy_id }, '冥想内容删除成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '删除冥想内容失败');
  }
});

/* ==================== 声音场景 CRUD ==================== */

const yy_soundSections = ['recent', 'fav', 'popular'];

yy_router.get('/admin/sound', yy_guard, async function (yy_req, yy_res) {
  const yy_pager = yy_page(yy_req);
  const yy_keyword = yy_str(yy_req.query.keyword);
  const yy_section = yy_str(yy_req.query.section);
  const yy_where = [];
  const yy_params = [];

  if (yy_keyword) {
    const yy_l = yy_like(yy_keyword);
    yy_where.push('(title LIKE ? OR label LIKE ?)');
    yy_params.push(yy_l, yy_l);
  }
  if (yy_soundSections.indexOf(yy_section) >= 0) {
    yy_where.push('section = ?');
    yy_params.push(yy_section);
  }
  const yy_whereSql = yy_where.length ? ' WHERE ' + yy_where.join(' AND ') : '';

  try {
    const [yy_countRows] = await yy_pool.query('SELECT COUNT(*) AS c FROM yy_sound_list' + yy_whereSql, yy_params);
    const [yy_rows] = await yy_pool.query(
      'SELECT id, section, title, cover_img, label, is_free, is_vip, sort, is_show ' +
      'FROM yy_sound_list' + yy_whereSql + ' ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?',
      yy_params.concat([yy_pager.size, yy_pager.offset])
    );

    yy_rows.forEach(function (yy_row) {
      yy_row.is_free = !!yy_row.is_free;
      yy_row.is_vip = !!yy_row.is_vip;
      yy_row.is_show = !!yy_row.is_show;
    });

    yy_ok(yy_res, yy_pageData(yy_rows, Number(yy_countRows[0].c), yy_pager));
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '获取声音场景失败');
  }
});

yy_router.post('/admin/sound', yy_guard, async function (yy_req, yy_res) {
  const yy_body = yy_req.body || {};
  const yy_section = yy_str(yy_body.section) || 'recent';
  const yy_title = yy_str(yy_body.title);

  if (yy_soundSections.indexOf(yy_section) < 0) return yy_err(yy_res, 400, '声音场景类型不正确');
  if (!yy_title) return yy_err(yy_res, 400, '声音场景标题不能为空');

  try {
    const [yy_result] = await yy_pool.query(
      'INSERT INTO yy_sound_list (section, title, cover_img, label, is_free, is_vip, sort, is_show) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        yy_section,
        yy_title,
        yy_str(yy_body.cover_img),
        yy_str(yy_body.label),
        yy_flag(yy_body.is_free === undefined ? 1 : yy_body.is_free),
        yy_flag(yy_body.is_vip),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show)
      ]
    );
    yy_ok(yy_res, { id: yy_result.insertId }, '声音场景新增成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '新增声音场景失败');
  }
});

yy_router.put('/admin/sound/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  const yy_body = yy_req.body || {};
  const yy_section = yy_str(yy_body.section) || 'recent';
  const yy_title = yy_str(yy_body.title);

  if (!yy_id) return yy_err(yy_res, 404, '声音场景不存在');
  if (yy_soundSections.indexOf(yy_section) < 0) return yy_err(yy_res, 400, '声音场景类型不正确');
  if (!yy_title) return yy_err(yy_res, 400, '声音场景标题不能为空');

  try {
    const [yy_exists] = await yy_pool.query('SELECT id FROM yy_sound_list WHERE id = ? LIMIT 1', [yy_id]);
    if (!yy_exists.length) return yy_err(yy_res, 404, '声音场景不存在');

    await yy_pool.query(
      'UPDATE yy_sound_list SET section = ?, title = ?, cover_img = ?, label = ?, is_free = ?, is_vip = ?, ' +
      'sort = ?, is_show = ? WHERE id = ?',
      [
        yy_section,
        yy_title,
        yy_str(yy_body.cover_img),
        yy_str(yy_body.label),
        yy_flag(yy_body.is_free === undefined ? 1 : yy_body.is_free),
        yy_flag(yy_body.is_vip),
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show),
        yy_id
      ]
    );
    yy_ok(yy_res, { id: yy_id }, '声音场景修改成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '修改声音场景失败');
  }
});

yy_router.delete('/admin/sound/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  if (!yy_id) return yy_err(yy_res, 404, '声音场景不存在');

  try {
    const [yy_result] = await yy_pool.query('DELETE FROM yy_sound_list WHERE id = ?', [yy_id]);
    if (!yy_result.affectedRows) return yy_err(yy_res, 404, '声音场景不存在');
    yy_ok(yy_res, { id: yy_id }, '声音场景删除成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '删除声音场景失败');
  }
});

/* ==================== 此刻页卡片 CRUD（补充覆盖 index 页列表） ==================== */

const yy_homeTypes = ['rest', 'repair', 'focus'];

yy_router.get('/admin/home', yy_guard, async function (yy_req, yy_res) {
  const yy_pager = yy_page(yy_req);
  const yy_keyword = yy_str(yy_req.query.keyword);
  const yy_where = [];
  const yy_params = [];

  if (yy_keyword) {
    const yy_l = yy_like(yy_keyword);
    yy_where.push('(title LIKE ? OR sub_title LIKE ? OR tag LIKE ?)');
    yy_params.push(yy_l, yy_l, yy_l);
  }
  const yy_whereSql = yy_where.length ? ' WHERE ' + yy_where.join(' AND ') : '';

  try {
    const [yy_countRows] = await yy_pool.query('SELECT COUNT(*) AS c FROM yy_home_list' + yy_whereSql, yy_params);
    const [yy_rows] = await yy_pool.query(
      'SELECT id, title, sub_title, cover_img, tag, duration, `type`, sort, is_show ' +
      'FROM yy_home_list' + yy_whereSql + ' ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?',
      yy_params.concat([yy_pager.size, yy_pager.offset])
    );

    yy_rows.forEach(function (yy_row) {
      yy_row.is_show = !!yy_row.is_show;
    });

    yy_ok(yy_res, yy_pageData(yy_rows, Number(yy_countRows[0].c), yy_pager));
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '获取此刻页卡片失败');
  }
});

yy_router.post('/admin/home', yy_guard, async function (yy_req, yy_res) {
  const yy_body = yy_req.body || {};
  const yy_title = yy_str(yy_body.title);
  const yy_type = yy_str(yy_body.type) || 'rest';

  if (!yy_title) return yy_err(yy_res, 400, '卡片标题不能为空');
  if (yy_homeTypes.indexOf(yy_type) < 0) return yy_err(yy_res, 400, '卡片分组类型不正确');

  try {
    const [yy_result] = await yy_pool.query(
      'INSERT INTO yy_home_list (title, sub_title, cover_img, tag, duration, `type`, sort, is_show) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        yy_title,
        yy_str(yy_body.sub_title),
        yy_str(yy_body.cover_img),
        yy_str(yy_body.tag),
        yy_str(yy_body.duration),
        yy_type,
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show)
      ]
    );
    yy_ok(yy_res, { id: yy_result.insertId }, '此刻页卡片新增成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '新增此刻页卡片失败');
  }
});

yy_router.put('/admin/home/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  const yy_body = yy_req.body || {};
  const yy_title = yy_str(yy_body.title);
  const yy_type = yy_str(yy_body.type) || 'rest';

  if (!yy_id) return yy_err(yy_res, 404, '此刻页卡片不存在');
  if (!yy_title) return yy_err(yy_res, 400, '卡片标题不能为空');
  if (yy_homeTypes.indexOf(yy_type) < 0) return yy_err(yy_res, 400, '卡片分组类型不正确');

  try {
    const [yy_exists] = await yy_pool.query('SELECT id FROM yy_home_list WHERE id = ? LIMIT 1', [yy_id]);
    if (!yy_exists.length) return yy_err(yy_res, 404, '此刻页卡片不存在');

    await yy_pool.query(
      'UPDATE yy_home_list SET title = ?, sub_title = ?, cover_img = ?, tag = ?, duration = ?, ' +
      '`type` = ?, sort = ?, is_show = ? WHERE id = ?',
      [
        yy_title,
        yy_str(yy_body.sub_title),
        yy_str(yy_body.cover_img),
        yy_str(yy_body.tag),
        yy_str(yy_body.duration),
        yy_type,
        yy_int(yy_body.sort, 0),
        yy_flag(yy_body.is_show === undefined ? 1 : yy_body.is_show),
        yy_id
      ]
    );
    yy_ok(yy_res, { id: yy_id }, '此刻页卡片修改成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '修改此刻页卡片失败');
  }
});

yy_router.delete('/admin/home/:id', yy_guard, async function (yy_req, yy_res) {
  const yy_id = yy_int(yy_req.params.id, 0);
  if (!yy_id) return yy_err(yy_res, 404, '此刻页卡片不存在');

  try {
    const [yy_result] = await yy_pool.query('DELETE FROM yy_home_list WHERE id = ?', [yy_id]);
    if (!yy_result.affectedRows) return yy_err(yy_res, 404, '此刻页卡片不存在');
    yy_ok(yy_res, { id: yy_id }, '此刻页卡片删除成功');
  } catch (yy_dbErr) {
    yy_fail500(yy_res, yy_dbErr, '删除此刻页卡片失败');
  }
});

module.exports = yy_router;
