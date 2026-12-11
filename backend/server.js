/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  仿潮汐 App 后端接口（Node.js + Express）
  - 端口固定 8323，开启 CORS
  - 声音页内容模块：内存 mock 数据
  - 睡眠页轮播：MySQL yy_carousel 表
  - 同时托管 frontend 静态资源，可直接打开页面
*/

const express = require('express');
const cors = require('cors');
const path = require('path');

const yy_sleepCarouselRouter = require('./routes/yy_sleep_carousel');
const yy_soundsRouter = require('./routes/yy_sounds');
const yy_userRouter = require('./routes/yy_user');
const yy_authRouter = require('./routes/yy_auth');
const yy_storyRouter = require('./routes/yy_story');
const yy_listsRouter = require('./routes/yy_lists');
const yy_adminRouter = require('./routes/yy_admin');
const yy_llmRouter = require('./llmRoute');
const yy_pool = require('./yy_db');

const yy_app = express();
const yy_PORT = 8323;

/* ==================== 中间件 ==================== */
yy_app.use(cors());
yy_app.use(express.json());

/* 前台页面访问量记录：仅统计 .html 页面，排除后台页面与接口请求 */
yy_app.use(function (yy_req, yy_res, yy_next) {
  if (yy_req.method === 'GET') {
    const yy_path = yy_req.path;
    const yy_isPage = (yy_path === '/' || yy_path === '/index.html' || /\.html$/i.test(yy_path));
    if (yy_isPage && !/^\/admin/i.test(yy_path) && !yy_path.startsWith('/api/')) {
      const yy_ip = String(yy_req.ip || '').replace(/^::ffff:/, '').slice(0, 64);
      const yy_ua = String(yy_req.headers['user-agent'] || '').slice(0, 255);
      yy_pool.query(
        'INSERT INTO yy_visit_log (path, ip, user_agent) VALUES (?, ?, ?)',
        [yy_path === '/' ? '/index.html' : yy_path, yy_ip, yy_ua]
      ).catch(function (yy_logErr) {
        console.error('[访问日志] 写入失败：', yy_logErr.message);
      });
    }
  }
  yy_next();
});

/* 首页 index.html 位于项目根目录：/ 与 /index.html 返回根目录首页；
   /frontend/index.html 重定向回 /，避免页面内相对路径被解析成 /frontend/frontend/... */
yy_app.get(['/', '/index.html'], function (yy_req, yy_res) {
  yy_res.sendFile(path.join(__dirname, '..', 'index.html'));
});

yy_app.get('/frontend/index.html', function (yy_req, yy_res) {
  yy_res.redirect('/');
});

/* 根目录首页以 frontend/ 前缀引用静态资源，挂载同名前缀；其余页面仍按原相对路径访问 */
yy_app.use('/frontend', express.static(path.join(__dirname, '..', 'frontend')));

yy_app.use(express.static(path.join(__dirname, '..', 'frontend')));

/* ==================== mock 数据构造 ==================== */

/**
 * 生成卡片数组
 * 行数据格式：[名称, 描述, 角标, 封面文件名, 跳转类型]
 */
function yy_cards(yy_moduleId, yy_rows) {
  return yy_rows.map(function (yy_row, yy_index) {
    return {
      id: yy_moduleId + '-' + (yy_index + 1),
      name: yy_row[0],
      desc: yy_row[1] || '',
      badge: yy_row[2] || '',
      cover: yy_row[3] ? 'images/' + yy_row[3] : '',
      linkType: yy_row[4] || 'sound'
    };
  });
}

/**
 * 生成模块对象
 */
function yy_module(yy_id, yy_title, yy_showMore, yy_layout, yy_rows) {
  return {
    id: yy_id,
    title: yy_title,
    showMore: !!yy_showMore,
    layout: yy_layout,
    list: yy_cards(yy_id, yy_rows)
  };
}

/* 固定顺序：限免声音 → 声音探索 → 15 个横滑模块 → 科学 / Plus / 探索更多 */
const yy_soundModules = [
  yy_module('limit', '限免声音', false, 'main-card', [
    ['浮空', '在大地上漂浮', '限时体验', 'yy_snd_dusk.jpg'],
    ['深海回声', '在海浪里呼吸', '免费', 'scene-ocean.jpg']
  ]),
  yy_module('explore', '声音探索', true, 'explore', [
    ['混音空间', '自由组合声音', '', '', 'mix'],
    ['我的混音', '保存的组合', '', '', 'mine'],
    ['声音实验室', '更多玩法', '', '', 'lab']
  ]),
  yy_module('popular', '最受欢迎', true, 'horizontal', [
    ['浮空', '声音场景', '限时体验', 'yy_snd_dusk.jpg'],
    ['深海回声', '声音场景', '', 'scene-ocean.jpg'],
    ['雨落屋檐', '声音场景', '免费', 'scene-rain.jpg']
  ]),
  yy_module('autumn', '秋日氛围', true, 'horizontal', [
    ['秋林雾语', '声音场景', '', 'yy_snd_autumn.jpg'],
    ['落叶小径', '声音场景', '', 'scene-forest.jpg'],
    ['暖阳窗边', '声音场景', '', 'yy_card_letters.jpg']
  ]),
  yy_module('immersive', '沉浸声景', true, 'horizontal', [
    ['山谷回响', '声音场景', '', 'yy_card_crystal.jpg'],
    ['溪流浅唱', '声音场景', '', 'yy_card_cloudring.jpg'],
    ['远处雷鸣', '声音场景', '免费', 'yy_card_darkwater.jpg']
  ]),
  yy_module('study', '自习室', true, 'horizontal', [
    ['自习室', '声音场景', '免费', 'yy_snd_study.jpg'],
    ['翻书时光', '声音场景', '', 'yy_card_letters.jpg'],
    ['时钟滴答', '声音场景', '', 'yy_card_clock.jpg']
  ]),
  yy_module('rain', '聆听雨声', true, 'horizontal', [
    ['屋檐雨声', '声音场景', '', 'scene-rain.jpg'],
    ['窗边细雨', '声音场景', '', 'yy_card_pinksea.jpg'],
    ['雨夜白噪', '声音场景', '免费', 'yy_card_darkwater.jpg']
  ]),
  yy_module('thunder', '雷雨', true, 'horizontal', [
    ['远雷', '声音场景', '', 'yy_card_blue.jpg'],
    ['雷鸣山谷', '声音场景', '', 'yy_card_darkwater.jpg'],
    ['暴雨将至', '声音场景', '', 'scene-rain.jpg']
  ]),
  yy_module('alone', '独处时光', true, 'horizontal', [
    ['深夜独白', '声音场景', '', 'scene-night.jpg'],
    ['烛光摇曳', '声音场景', '', 'yy_quote_flower.jpg'],
    ['心跳呼吸', '声音场景', '免费', 'yy_card_crystal.jpg']
  ]),
  yy_module('albums', '精选专辑', true, 'horizontal', [
    ['音钵集', '声音场景', '', 'yy_card_crystal.jpg'],
    ['月光海', '声音场景', '', 'yy_card_moon.jpg'],
    ['海岸叙事', '声音场景', '', 'yy_card_boat.jpg']
  ]),
  yy_module('asmr', 'ASMR', true, 'horizontal', [
    ['耳边低语', '声音场景', '', 'yy_quote_flower.jpg'],
    ['纸页摩擦', '声音场景', '', 'yy_card_letters.jpg'],
    ['温柔敲击', '声音场景', '免费', 'yy_card_clock.jpg']
  ]),
  yy_module('forest', '林中一日', true, 'horizontal', [
    ['晨鸟初啼', '声音场景', '', 'scene-forest.jpg'],
    ['林间风声', '声音场景', '', 'yy_med_trees.jpg'],
    ['暮色虫鸣', '声音场景', '免费', 'scene-night.jpg']
  ]),
  yy_module('senses', '感官唤醒', true, 'horizontal', [
    ['海浪拍岸', '声音场景', '', 'scene-ocean.jpg'],
    ['风铃清响', '声音场景', '', 'yy_card_cloudring.jpg'],
    ['泉水叮咚', '声音场景', '', 'yy_card_pinksea.jpg']
  ]),
  yy_module('creative', '创意迸发', true, 'horizontal', [
    ['灵感流动', '声音场景', '', 'yy_card_blue.jpg'],
    ['白噪聚焦', '声音场景', '免费', 'yy_card_darkwater.jpg'],
    ['云端漫步', '声音场景', '', 'yy_card_cloudring.jpg']
  ]),
  yy_module('lofi', 'Lo-Fi', true, 'horizontal', [
    ['旧唱片', '声音场景', '', 'yy_card_letters.jpg'],
    ['城市夜色', '声音场景', '', 'scene-night.jpg'],
    ['慢拍雨声', '声音场景', '免费', 'scene-rain.jpg']
  ]),
  yy_module('coast', '蔚蓝海岸', true, 'horizontal', [
    ['海岸线', '声音场景', '', 'scene-ocean.jpg'],
    ['潮汐退去', '声音场景', '免费', 'yy_card_pinksea.jpg'],
    ['灯塔之光', '声音场景', '', 'yy_card_boat.jpg']
  ]),
  yy_module('oriental', '东方韵律', true, 'horizontal', [
    ['古琴流水', '声音场景', '', 'yy_card_cloudring.jpg'],
    ['竹林风声', '声音场景', '', 'scene-forest.jpg'],
    ['禅院钟声', '声音场景', '免费', 'yy_card_crystal.jpg']
  ]),
  yy_module('science', '关于声音的科学', true, 'science', [
    ['声音为什么能让人安定？', '与你聊聊白噪音与专注力。', '', '', 'article']
  ]),
  yy_module('plus', '加入潮汐 Plus', false, 'plus', [
    ['开启声音探索之旅', '成为潮汐 Plus，全平台畅享独家精品内容与解锁全部高级功能', '了解详情', '', 'plus']
  ]),
  yy_module('more', '探索更多', false, 'links', [
    ['全部声音', '', '', '', 'sound'],
    ['全部冥想', '', '', '', 'meditation'],
    ['全部图文', '', '', '', 'article'],
    ['睡眠故事', '', '', '', 'sleep']
  ])
];

/* ==================== 接口 ==================== */

/* 一次性返回所有内容模块 */
yy_app.get('/api/sound/modules', function (yy_req, yy_res) {
  yy_res.json({ code: 0, message: 'ok', data: yy_soundModules });
});

/* 按模块 id 单独获取，便于以后单独刷新某个模块 */
yy_app.get('/api/sound/modules/:id', function (yy_req, yy_res) {
  const yy_id = yy_req.params.id;
  const yy_item = yy_soundModules.find(function (yy_moduleItem) {
    return yy_moduleItem.id === yy_id;
  });

  if (!yy_item) {
    return yy_res.status(404).json({ code: 404, message: '模块不存在', data: null });
  }
  yy_res.json({ code: 0, message: 'ok', data: yy_item });
});

/* 睡眠页轮播图接口：GET /api/sleep-carousel */
yy_app.use('/api', yy_sleepCarouselRouter);

/* 冥想 / 睡眠 / 声音素材接口：GET /api/sounds、/api/sounds/search、/api/sounds/:id */
yy_app.use('/api', yy_soundsRouter);

/* 个人中心接口：/api/user/info、/api/user/checkin、/api/user/collect、/api/user/recent */
yy_app.use('/api', yy_userRouter);

/* 登录 / 注册接口：/api/user/register、/api/user/login */
yy_app.use('/api', yy_authRouter);

/* 睡眠故事接口：/api/story/list、/api/story/:id */
yy_app.use('/api', yy_storyRouter);

/* 四页内容列表接口：/api/home/list、/api/sleep/list、/api/med/list、/api/sound/list */
yy_app.use('/api', yy_listsRouter);

/* 后台管理接口：/api/admin/login、/api/admin/dashboard、/api/admin/story 等 */
yy_app.use('/api', yy_adminRouter);

/* AI 睡眠冥想智能推荐：POST /api/llm/recommend */
yy_app.use('/api/llm', yy_llmRouter);

/* 基础 404 */
yy_app.use(function (yy_req, yy_res) {
  yy_res.status(404).json({ code: 404, message: '接口不存在', data: null });
});

/* 异常处理 */
yy_app.use(function (yy_err, yy_req, yy_res, yy_next) {
  console.error('[声音接口] 服务器异常：', yy_err);
  yy_res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

/* ==================== 启动 ==================== */
const yy_server = yy_app.listen(yy_PORT, function () {
  console.log('[声音接口] 已启动：http://localhost:' + yy_PORT);
  console.log('[声音接口] 模块列表：http://localhost:' + yy_PORT + '/api/sound/modules');
  console.log('[声音接口] 声音页：http://localhost:' + yy_PORT + '/sound.html');
});

yy_server.on('error', function (yy_err) {
  console.error('[声音接口] 启动失败：' + yy_err.message);
});
