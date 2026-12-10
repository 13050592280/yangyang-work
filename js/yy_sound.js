/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  仿潮汐 App「声音」标签页脚本：
  数据渲染 / 头图轮播 / 点状粒子背景 / 分类胶囊 / 横向手势 / 滚动入场 /
  视差与导航态 / 迷你播放条 / 水波纹 / 页面可见性。
  只使用原生 JavaScript，不引入框架与动画库。
*/
(function () {
  'use strict';

  var yy_reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function yy_$(yy_id) { return document.getElementById(yy_id); }

  /* ==================== 模拟数据 ==================== */

  /* ---- 头图轮播数据 ---- */
  var yy_slides = [
    {
      title: '听声音的人',
      sub: '跟随李星宇，用声音打开世界',
      img: '',
      grad: 'linear-gradient(178deg, #0a171d 0%, #102c35 52%, #17505c 100%)'
    },
    { title: '在海边醒来', sub: '海浪与风，是最古老的安眠曲', img: 'scene-ocean.jpg' },
    { title: '走进雨里', sub: '让雨声洗掉一天的噪音', img: 'scene-rain.jpg' },
    { title: '听见森林', sub: '树叶、溪流与鸟鸣的合唱', img: 'scene-forest.jpg' }
  ];

  /* ---- 限免声音 ---- */
  var yy_limit = [
    { img: 'yy_snd_dusk.jpg', name: '浮空', sub: '在大地上漂浮', badge: '限时体验' },
    { img: 'scene-ocean.jpg', name: '深海回声', sub: '在海浪里呼吸', badge: '免费' }
  ];

  /* ---- 声音探索（渐变小卡） ---- */
  var yy_explore = [
    { name: '混音空间', sub: '自由组合声音', cls: 'mint', icon: 'mix' },
    { name: '我的混音', sub: '保存的组合', cls: 'sky', icon: 'wave' },
    { name: '声音实验室', sub: '更多玩法', cls: 'sand', icon: 'flask' }
  ];

  /* ---- 最近 / 收藏 ---- */
  var yy_tabs = {
    '最近': [
      { img: 'yy_snd_dusk.jpg', name: '浮空', badge: '限时体验' },
      { img: 'scene-night.jpg', name: '深夜电台' },
      { img: 'scene-forest.jpg', name: '林中一日', badge: '免费' },
      { img: 'scene-rain.jpg', name: '雨落屋檐' }
    ],
    '收藏': [
      { img: 'yy_card_moon.jpg', name: '月光海' },
      { img: 'yy_card_crystal.jpg', name: '山谷回响', badge: '免费' },
      { img: 'scene-ocean.jpg', name: '海岸线' }
    ]
  };

  /* ---- 内容模块（横滑声音场景卡） ---- */
  var yy_modules = [
    { title: '最受欢迎', cards: [
      { img: 'yy_snd_dusk.jpg', name: '浮空', badge: '限时体验' },
      { img: 'scene-ocean.jpg', name: '深海回声' },
      { img: 'scene-rain.jpg', name: '雨落屋檐', badge: '免费' }
    ]},
    { title: '秋日氛围', cards: [
      { img: 'yy_snd_autumn.jpg', name: '秋林雾语' },
      { img: 'scene-forest.jpg', name: '落叶小径' },
      { img: 'yy_card_letters.jpg', name: '暖阳窗边' }
    ]},
    { title: '沉浸声景', cards: [
      { img: 'yy_card_crystal.jpg', name: '山谷回响' },
      { img: 'yy_card_cloudring.jpg', name: '溪流浅唱' },
      { img: 'yy_card_darkwater.jpg', name: '远处雷鸣', badge: '免费' }
    ]},
    { title: '自习室', cards: [
      { img: 'yy_snd_study.jpg', name: '自习室', badge: '免费' },
      { img: 'yy_card_letters.jpg', name: '翻书时光' },
      { img: 'yy_card_clock.jpg', name: '时钟滴答' }
    ]},
    { title: '聆听雨声', cards: [
      { img: 'scene-rain.jpg', name: '屋檐雨声' },
      { img: 'yy_card_pinksea.jpg', name: '窗边细雨' },
      { img: 'yy_card_darkwater.jpg', name: '雨夜白噪', badge: '免费' }
    ]},
    { title: '雷雨', cards: [
      { img: 'yy_card_blue.jpg', name: '远雷' },
      { img: 'yy_card_darkwater.jpg', name: '雷鸣山谷' },
      { img: 'scene-rain.jpg', name: '暴雨将至' }
    ]},
    { title: '独处时光', cards: [
      { img: 'scene-night.jpg', name: '深夜独白' },
      { img: 'yy_quote_flower.jpg', name: '烛光摇曳' },
      { img: 'yy_card_crystal.jpg', name: '心跳呼吸', badge: '免费' }
    ]},
    { title: '精选专辑', cards: [
      { img: 'yy_card_crystal.jpg', name: '音钵集' },
      { img: 'yy_card_moon.jpg', name: '月光海' },
      { img: 'yy_card_boat.jpg', name: '海岸叙事' }
    ]},
    { title: 'ASMR', cards: [
      { img: 'yy_quote_flower.jpg', name: '耳边低语' },
      { img: 'yy_card_letters.jpg', name: '纸页摩擦' },
      { img: 'yy_card_clock.jpg', name: '温柔敲击', badge: '免费' }
    ]},
    { title: '林中一日', cards: [
      { img: 'scene-forest.jpg', name: '晨鸟初啼' },
      { img: 'yy_med_trees.jpg', name: '林间风声' },
      { img: 'scene-night.jpg', name: '暮色虫鸣', badge: '免费' }
    ]},
    { title: '感官唤醒', cards: [
      { img: 'scene-ocean.jpg', name: '海浪拍岸' },
      { img: 'yy_card_cloudring.jpg', name: '风铃清响' },
      { img: 'yy_card_pinksea.jpg', name: '泉水叮咚' }
    ]},
    { title: '创意迸发', cards: [
      { img: 'yy_card_blue.jpg', name: '灵感流动' },
      { img: 'yy_card_darkwater.jpg', name: '白噪聚焦', badge: '免费' },
      { img: 'yy_card_cloudring.jpg', name: '云端漫步' }
    ]},
    { title: 'Lo-Fi', cards: [
      { img: 'yy_card_letters.jpg', name: '旧唱片' },
      { img: 'scene-night.jpg', name: '城市夜色' },
      { img: 'scene-rain.jpg', name: '慢拍雨声', badge: '免费' }
    ]},
    { title: '蔚蓝海岸', cards: [
      { img: 'scene-ocean.jpg', name: '海岸线' },
      { img: 'yy_card_pinksea.jpg', name: '潮汐退去', badge: '免费' },
      { img: 'yy_card_boat.jpg', name: '灯塔之光' }
    ]},
    { title: '东方韵律', cards: [
      { img: 'yy_card_cloudring.jpg', name: '古琴流水' },
      { img: 'scene-forest.jpg', name: '竹林风声' },
      { img: 'yy_card_crystal.jpg', name: '禅院钟声', badge: '免费' }
    ]}
  ];

  /* ==================== 渲染函数 ==================== */

  function yy_badgeHTML(yy_badge) {
    if (!yy_badge) return '';
    var yy_cls = yy_badge === '免费' ? ' yy_snd-badge--free' : ' yy_snd-badge--trial';
    return '<span class="yy_snd-badge' + yy_cls + '">' + yy_badge + '</span>';
  }

  function yy_cardHTML(yy_item) {
    return '<article class="yy_snd-card">' +
      '<div class="yy_snd-card-cover">' +
      '<img src="images/' + yy_item.img + '" alt="' + yy_item.name + '" loading="lazy">' +
      yy_badgeHTML(yy_item.badge) +
      '</div>' +
      '<p class="yy_snd-card-name">' + yy_item.name + '</p>' +
      '<p class="yy_snd-card-sub">声音场景</p>' +
      '</article>';
  }

  function yy_exploreIcon(yy_kind) {
    if (yy_kind === 'mix') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="2.1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="2.1" fill="currentColor" stroke="none"/><circle cx="8" cy="18" r="2.1" fill="currentColor" stroke="none"/></svg>';
    }
    if (yy_kind === 'wave') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 12h1.8l1.6-5 2.3 10.4L12 7.6l1.9 8.8 1.7-4.4H20"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4M11 3v6.4L5.8 18A2.4 2.4 0 0 0 7.9 21.6h8.2A2.4 2.4 0 0 0 18.2 18L13 9.4V3"/><path d="M8 15h8"/></svg>';
  }

  function yy_fill(yy_id, yy_html) {
    var yy_el = yy_$(yy_id);
    if (yy_el) yy_el.innerHTML = yy_html;
  }

  /* ==================== 1. 头图轮播 ==================== */

  var yy_bgsWrap, yy_copyEl, yy_titleEl, yy_subEl, yy_dotsEl;
  var yy_bgEls = [], yy_dotEls = [];
  var yy_sIdx = 0, yy_sBusy = false, yy_sTimer = 0;

  function yy_bgValue(yy_s) {
    if (yy_s.img) return "url('images/" + yy_s.img + "')";
    return yy_s.grad;
  }

  function yy_renderSlides() {
    yy_bgsWrap = yy_$(yy_snd_bgsId());
    yy_copyEl = yy_$(yy_copyId());
    yy_titleEl = yy_$(yy_titleId());
    yy_subEl = yy_$(yy_subId());
    yy_dotsEl = yy_$(yy_dotsId());
    if (!yy_bgsWrap || !yy_dotsEl) return;

    var yy_html = '', yy_dots = '';
    for (var i = 0; i < yy_slides.length; i++) {
      yy_html += '<div class="yy_snd-bg' + (i === 0 ? ' is-active' : '') + '">' +
        '<div class="yy_snd-bg-img" style="background-image:' + yy_bgValue(yy_slides[i]) + '"></div></div>';
      yy_dots += '<button class="yy_snd-dot' + (i === 0 ? ' is-active' : '') +
        '" type="button" data-i="' + i + '" aria-label="第' + (i + 1) + '张"></button>';
    }
    yy_bgsWrap.insertAdjacentHTML('afterbegin', yy_html);
    yy_dotsEl.innerHTML = yy_dots;
    yy_bgEls = Array.prototype.slice.call(yy_bgsWrap.querySelectorAll('.yy_snd-bg'));
    yy_dotEls = Array.prototype.slice.call(yy_dotsEl.children);

    yy_titleEl.textContent = yy_slides[0].title;
    yy_subEl.textContent = yy_slides[0].sub;

    yy_dotsEl.addEventListener('click', function (yy_event) {
      var yy_btn = yy_event.target.closest ? yy_event.target.closest('.yy_snd-dot') : null;
      if (yy_btn) yy_go(parseInt(yy_btn.getAttribute('data-i'), 10));
    });
  }

  /* 简化 id 取值，便于模板维护 */
  function yy_snd_bgsId() { return 'yy_snd-bgs'; }
  function yy_copyId() { return 'yy_snd-copy'; }
  function yy_titleId() { return 'yy_snd-copy-title'; }
  function yy_subId() { return 'yy_snd-copy-sub'; }
  function yy_dotsId() { return 'yy_snd-dots'; }

  /* 文案分层切换：旧文案先淡出上移，延迟后新文案淡入归位 */
  function yy_swapCopy(yy_next) {
    yy_copyEl.classList.add('is-out');
    window.setTimeout(function () {
      yy_titleEl.textContent = yy_slides[yy_next].title;
      yy_subEl.textContent = yy_slides[yy_next].sub;
      yy_copyEl.classList.remove('is-out');
      yy_copyEl.classList.add('is-in-start');
      void yy_copyEl.offsetWidth;
      yy_copyEl.classList.remove('is-in-start');
    }, 160);
  }

  function yy_restartTimer() {
    window.clearInterval(yy_sTimer);
    yy_sTimer = window.setInterval(function () {
      if (document.hidden) return;
      yy_go((yy_sIdx + 1) % yy_slides.length);
    }, 5000);
  }

  /* 切换轮播：同一时间只执行一次动画 */
  function yy_go(yy_next) {
    if (yy_sBusy || yy_next === yy_sIdx || !yy_bgEls.length) return;
    yy_sBusy = true;

    yy_bgEls[yy_sIdx].classList.remove('is-active');
    yy_bgEls[yy_next].classList.add('is-active');
    yy_dotEls[yy_sIdx].classList.remove('is-active');
    yy_dotEls[yy_next].classList.add('is-active');
    yy_swapCopy(yy_next);

    yy_sIdx = yy_next;
    window.setTimeout(function () { yy_sBusy = false; }, 740);
    yy_restartTimer();
  }

  /* ---- 头图左右跟手拖动：文字 1 倍、背景 0.6 倍 ---- */
  function yy_initHeroDrag() {
    var yy_hero = yy_$(yy_heroId());
    if (!yy_hero) return;
    var yy_g = null;

    function yy_clearInline(yy_el) {
      yy_el.style.transition = '';
      yy_el.style.transform = '';
      yy_el.style.opacity = '';
    }

    yy_hero.addEventListener('pointerdown', function (yy_event) {
      if (yy_sBusy || yy_event.button !== 0) return;
      if (yy_event.target.closest && yy_event.target.closest('button, a')) return;
      yy_g = {
        id: yy_event.pointerId,
        x0: yy_event.clientX,
        y0: yy_event.clientY,
        dx: 0,
        axis: null,
        lx: yy_event.clientX,
        lt: performance.now(),
        v: 0
      };
      try { yy_hero.setPointerCapture(yy_event.pointerId); } catch (e) { /* 忽略 */ }
    });

    yy_hero.addEventListener('pointermove', function (yy_event) {
      if (!yy_g || yy_event.pointerId !== yy_g.id) return;
      var yy_dx = yy_event.clientX - yy_g.x0;
      var yy_dy = yy_event.clientY - yy_g.y0;
      if (!yy_g.axis) {
        if (Math.abs(yy_dx) < 8 && Math.abs(yy_dy) < 8) return;
        // 方向锁定：横向明显才接管轮播，竖向交还页面滚动
        yy_g.axis = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
        if (yy_g.axis === 'x') {
          // 拖动开始：关闭过渡保证跟手，并暂停自动轮播
          for (var i = 0; i < yy_bgEls.length; i++) {
            yy_bgEls[i].style.transition = 'none';
          }
          yy_copyEl.style.transition = 'none';
          window.clearInterval(yy_sTimer);
        }
      }
      if (yy_g.axis !== 'x') return;

      var yy_now = performance.now();
      yy_g.v = (yy_event.clientX - yy_g.lx) / Math.max(1, yy_now - yy_g.lt);
      yy_g.lx = yy_event.clientX;
      yy_g.lt = yy_now;
      yy_g.dx = yy_dx;
      yy_dragUpdate(yy_dx);
    }, { passive: false });

    function yy_end(yy_event) {
      if (!yy_g || yy_event.pointerId !== yy_g.id) return;
      var yy_state = yy_g;
      yy_g = null;
      if (yy_state.axis !== 'x') return;
      yy_dragEnd(yy_state.dx, yy_state.v);
    }

    yy_hero.addEventListener('pointerup', yy_end);
    yy_hero.addEventListener('pointercancel', function (yy_event) {
      if (!yy_g || yy_event.pointerId !== yy_g.id) return;
      var yy_state = yy_g;
      yy_g = null;
      if (yy_state.axis === 'x') yy_dragEnd(yy_state.dx, 0);
    });

    function yy_heroId() { return 'yy_snd-hero'; }

    function yy_dragUpdate(yy_dx) {
      var yy_W = yy_hero.clientWidth;
      var yy_n = yy_slides.length;
      var yy_dir = yy_dx < 0 ? 1 : -1;
      var yy_inc = (yy_sIdx + yy_dir + yy_n) % yy_n;
      var yy_p = Math.min(1, Math.abs(yy_dx) / yy_W);

      var yy_cur = yy_bgEls[yy_sIdx];
      var yy_in = yy_bgEls[yy_inc];
      yy_cur.style.transform = 'translate3d(' + (yy_dx * 0.6) + 'px,0,0)';
      yy_in.style.opacity = (yy_p * 0.92).toFixed(3);
      yy_in.style.transform = 'translate3d(' + ((yy_dx + yy_dir * yy_W) * 0.6) + 'px,0,0)';
      yy_copyEl.style.transform = 'translate3d(' + yy_dx + 'px,0,0)';
    }

    function yy_dragEnd(yy_dx, yy_v) {
      var yy_W = yy_hero.clientWidth;
      var yy_n = yy_slides.length;
      var yy_dir = yy_dx < 0 ? 1 : -1;
      var yy_inc = (yy_sIdx + yy_dir + yy_n) % yy_n;
      var yy_pass = Math.abs(yy_dx) > yy_W * 0.3 || Math.abs(yy_v) > 0.55;

      var yy_cur = yy_bgEls[yy_sIdx];
      var yy_in = yy_bgEls[yy_inc];
      // 恢复所有背景层的过渡（拖动开始时被统一关闭）
      for (var i = 0; i < yy_bgEls.length; i++) yy_bgEls[i].style.transition = '';
      yy_copyEl.style.transition = '';

      if (yy_pass) {
        // 完成翻页：继续滑出 / 滑入，随后提交索引
        yy_sBusy = true;
        yy_cur.style.transform = 'translate3d(' + (-yy_dir * yy_W * 0.6) + 'px,0,0)';
        yy_cur.style.opacity = '0';
        yy_in.style.transform = 'translate3d(0,0,0)';
        yy_in.style.opacity = '1';
        yy_dotEls[yy_sIdx].classList.remove('is-active');
        yy_dotEls[yy_inc].classList.add('is-active');
        yy_swapCopy(yy_inc);

        window.setTimeout(function () {
          yy_cur.classList.remove('is-active');
          yy_in.classList.add('is-active');
          yy_clearInline(yy_cur);
          yy_clearInline(yy_in);
          yy_clearInline(yy_copyEl);
          yy_sIdx = yy_inc;
          yy_sBusy = false;
        }, 500);
        yy_restartTimer();
      } else {
        // 回弹
        yy_cur.style.transform = 'translate3d(0,0,0)';
        yy_in.style.opacity = '0';
        yy_in.style.transform = 'translate3d(' + (yy_dir * yy_W * 0.6) + 'px,0,0)';
        yy_copyEl.style.transform = 'translate3d(0,0,0)';
        window.setTimeout(function () {
          yy_clearInline(yy_cur);
          yy_clearInline(yy_in);
          yy_clearInline(yy_copyEl);
        }, 340);
        yy_restartTimer();
      }
    }
  }

  /* ==================== 2. 点状粒子背景（人像 + 微粒） ==================== */

  var yy_particlesWrap;

  function yy_buildParticles() {
    yy_particlesWrap = yy_$(yy_particlesId());
    if (!yy_particlesWrap) return;
    var yy_W = yy_particlesWrap.clientWidth || 390;
    var yy_H = yy_particlesWrap.clientHeight || 520;
    var yy_html = '';
    var i, j;

    /* 人像轮廓：头 + 肩线 + 躯干 + 手臂 + 腿，按线段采样 */
    var yy_box = { x: yy_W * 0.56, y: yy_H * 0.15, w: yy_W * 0.3, h: yy_H * 0.66 };
    function yy_px(nx, ny) {
      return { x: yy_box.x + nx * yy_box.w, y: yy_box.y + ny * yy_box.h };
    }
    function yy_line(x1, y1, x2, y2, step) {
      var yy_out = '';
      var yy_len = Math.hypot(x2 - x1, y2 - y1);
      var yy_cnt = Math.max(2, Math.round(yy_len / step));
      for (var k = 0; k <= yy_cnt; k++) {
        var yy_t = k / yy_cnt;
        var yy_p = yy_px(x1 + (x2 - x1) * yy_t, y1 + (y2 - y1) * yy_t);
        yy_out += yy_dot(yy_p.x + (Math.random() - 0.5) * 3, yy_p.y + (Math.random() - 0.5) * 3);
      }
      return yy_out;
    }
    function yy_dot(x, y) {
      var yy_size = (1.3 + Math.random() * 1.1).toFixed(1);
      var yy_op = (0.34 + Math.random() * 0.44).toFixed(2);
      return '<i class="yy_snd-p" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) +
        'px;width:' + yy_size + 'px;height:' + yy_size + 'px;opacity:' + yy_op + '"></i>';
    }

    /* 头部圆环 */
    var yy_cx = 0.5, yy_cy = 0.12, yy_r = 0.085;
    for (i = 0; i < 16; i++) {
      var yy_a = (i / 16) * Math.PI * 2;
      var yy_hp = yy_px(yy_cx + Math.cos(yy_a) * yy_r, yy_cy + Math.sin(yy_a) * yy_r * 1.08);
      yy_html += yy_dot(yy_hp.x, yy_hp.y);
    }
    /* 身体线段 */
    var yy_segs = [
      [0.5, 0.21, 0.3, 0.27], [0.5, 0.21, 0.7, 0.27],
      [0.3, 0.27, 0.34, 0.56], [0.7, 0.27, 0.66, 0.56],
      [0.34, 0.56, 0.66, 0.56],
      [0.32, 0.29, 0.18, 0.52], [0.68, 0.29, 0.82, 0.52],
      [0.42, 0.56, 0.39, 0.95], [0.58, 0.56, 0.61, 0.95]
    ];
    for (j = 0; j < yy_segs.length; j++) {
      yy_html += yy_line(yy_segs[j][0], yy_segs[j][1], yy_segs[j][2], yy_segs[j][3], 0.075);
    }

    /* 漂浮微粒：数量克制，带极慢浮动 */
    for (i = 0; i < 34; i++) {
      var yy_x = Math.random() * yy_W;
      var yy_y = Math.random() * yy_H * 0.92;
      var yy_s2 = (1 + Math.random() * 1.4).toFixed(1);
      var yy_o2 = (0.14 + Math.random() * 0.26).toFixed(2);
      var yy_dur = (6 + Math.random() * 6).toFixed(1);
      var yy_del = (Math.random() * 6).toFixed(1);
      yy_html += '<i class="yy_snd-p yy_snd-p--dim is-float" style="left:' + yy_x.toFixed(1) +
        'px;top:' + yy_y.toFixed(1) + 'px;width:' + yy_s2 + 'px;height:' + yy_s2 +
        'px;opacity:' + yy_o2 + ';--yy-dur:' + yy_dur + 's;--yy-del:' + yy_del + 's"></i>';
    }

    yy_particlesWrap.innerHTML = yy_html;
  }

  function yy_particlesId() { return 'yy_snd-particles'; }

  /* ==================== 3. 分类胶囊栏 ==================== */

  function yy_initCats() {
    var yy_box = yy_$(yy_catsId());
    if (!yy_box) return;
    var yy_track = yy_box.querySelector('.yy_snd-cats-track');
    var yy_pills = Array.prototype.slice.call(yy_track.querySelectorAll('.yy_snd-pill'));
    var yy_bg = document.createElement('span');
    yy_bg.className = 'yy_snd-pill-bg';
    yy_track.insertBefore(yy_bg, yy_track.firstChild);

    function yy_moveTo(yy_el) {
      yy_bg.style.width = yy_el.offsetWidth + 'px';
      yy_bg.style.transform = 'translate3d(' + yy_el.offsetLeft + 'px,-50%,0)';
    }
    yy_moveTo(yy_pills[0]);

    yy_track.addEventListener('click', function (yy_event) {
      if (yy_clickLock) return;
      var yy_pill = yy_event.target.closest ? yy_event.target.closest('.yy_snd-pill') : null;
      if (!yy_pill) return;
      yy_pills.forEach(function (yy_p) { yy_p.classList.remove('is-active'); });
      yy_pill.classList.add('is-active');
      yy_moveTo(yy_pill);
    });

    window.addEventListener('resize', function () {
      var yy_active = yy_track.querySelector('.yy_snd-pill.is-active');
      if (yy_active) yy_moveTo(yy_active);
    });
  }

  function yy_catsId() { return 'yy_snd-cats'; }

  /* ==================== 4. 横向滑动手势（跟手 + 惯性 + 回弹） ==================== */

  function yy_enableScroller(yy_rootEl) {
    // 接口渲染后会重新绑定：已绑定过的容器直接跳过，避免重复监听
    if (yy_rootEl.getAttribute('data-yy-bound') === '1') return;
    yy_rootEl.setAttribute('data-yy-bound', '1');

    var yy_track = yy_rootEl.querySelector('.yy_snd-track') ||
      yy_rootEl.querySelector('.yy_snd-cats-track');
    if (!yy_track) return;

    var yy_off = 0, yy_raf = 0, yy_g = null, yy_decaying = 0;

    function yy_bounds() {
      var yy_max = 0;
      var yy_min = Math.min(0, yy_rootEl.clientWidth - yy_track.scrollWidth - 24);
      return { max: yy_max, min: yy_min };
    }
    function yy_apply() {
      yy_track.style.transform = 'translate3d(' + yy_off.toFixed(2) + 'px,0,0)';
    }
    function yy_clamp(yy_v) {
      var yy_b = yy_bounds();
      if (yy_v > yy_b.max) return yy_b.max + (yy_v - yy_b.max) * 0.3;
      if (yy_v < yy_b.min) return yy_b.min + (yy_v - yy_b.min) * 0.3;
      return yy_v;
    }
    function yy_stop() {
      if (yy_raf) { cancelAnimationFrame(yy_raf); yy_raf = 0; }
    }
    function yy_springTo(yy_target) {
      yy_stop();
      var yy_start = yy_off, yy_t0 = performance.now(), yy_dur = 280;
      (function yy_step(yy_now) {
        var yy_t = Math.min(1, (yy_now - yy_t0) / yy_dur);
        var yy_e = 1 - Math.pow(1 - yy_t, 3);
        yy_off = yy_start + (yy_target - yy_start) * yy_e;
        yy_apply();
        if (yy_t < 1) yy_raf = requestAnimationFrame(yy_step);
        else yy_raf = 0;
      })(yy_t0);
    }
    function yy_inertia(yy_v) {
      yy_stop();
      var yy_vel = yy_v;
      (function yy_step() {
        yy_vel *= 0.94;
        yy_off += yy_vel;
        var yy_b = yy_bounds();
        if (yy_off > yy_b.max || yy_off < yy_b.min) {
          yy_off = yy_clamp(yy_off);
          yy_apply();
          yy_raf = 0;
          yy_springTo(Math.max(yy_b.min, Math.min(yy_b.max, yy_off)));
          return;
        }
        yy_apply();
        if (Math.abs(yy_vel) > 0.4) yy_raf = requestAnimationFrame(yy_step);
        else {
          yy_raf = 0;
          yy_springTo(Math.max(yy_b.min, Math.min(yy_b.max, yy_off)));
        }
      })();
    }

    yy_rootEl.addEventListener('pointerdown', function (yy_event) {
      if (yy_event.button !== 0) return;
      yy_stop();
      yy_g = {
        id: yy_event.pointerId,
        x0: yy_event.clientX,
        y0: yy_event.clientY,
        axis: null,
        lx: yy_event.clientX,
        lt: performance.now(),
        v: 0,
        moved: false
      };
      try { yy_rootEl.setPointerCapture(yy_event.pointerId); } catch (e) { /* 忽略 */ }
    });

    yy_rootEl.addEventListener('pointermove', function (yy_event) {
      if (!yy_g || yy_event.pointerId !== yy_g.id) return;
      var yy_dx = yy_event.clientX - yy_g.x0;
      var yy_dy = yy_event.clientY - yy_g.y0;

      if (!yy_g.axis) {
        if (Math.abs(yy_dx) < 8 && Math.abs(yy_dy) < 8) return;
        yy_g.axis = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
        if (yy_g.axis === 'x') {
          yy_track.style.transition = 'none';
          try { yy_rootEl.setPointerCapture(yy_event.pointerId); } catch (e) { /* 忽略 */ }
        }
      }
      if (yy_g.axis !== 'x') return;
      yy_event.preventDefault();

      var yy_now = performance.now();
      yy_g.v = (yy_event.clientX - yy_g.lx) / Math.max(1, yy_now - yy_g.lt);
      yy_g.lx = yy_event.clientX;
      yy_g.lt = yy_now;
      yy_g.moved = true;

      yy_off = yy_clamp(yy_off + yy_dx);
      yy_g.x0 = yy_event.clientX;
      yy_apply();
    }, { passive: false });

    function yy_up(yy_event) {
      if (!yy_g || yy_event.pointerId !== yy_g.id) return;
      var yy_state = yy_g;
      yy_g = null;
      if (yy_state.axis !== 'x') return;

      var yy_b = yy_bounds();
      if (yy_off > yy_b.max || yy_off < yy_b.min) {
        yy_springTo(Math.max(yy_b.min, Math.min(yy_b.max, yy_off)));
      } else if (!yy_reduceMotion && Math.abs(yy_state.v) > 0.05) {
        yy_inertia(yy_state.v * 16);
      } else {
        yy_springTo(Math.max(yy_b.min, Math.min(yy_b.max, yy_off)));
      }

      // 快速滑动后轻微 scale 回落
      if (!yy_reduceMotion && Math.abs(yy_state.v) > 0.55) {
        yy_track.classList.remove('yy_snd-track--settle');
        void yy_track.offsetWidth;
        yy_track.classList.add('yy_snd-track--settle');
        window.setTimeout(function () {
          yy_track.classList.remove('yy_snd-track--settle');
        }, 340);
      }

      if (yy_state.moved) yy_suppressClick();
    }

    yy_rootEl.addEventListener('pointerup', yy_up);
    yy_rootEl.addEventListener('pointercancel', yy_up);
  }

  var yy_clickLock = 0;
  function yy_suppressClick() {
    yy_clickLock = 1;
    window.setTimeout(function () { yy_clickLock = 0; }, 80);
  }

  function yy_initScrollers() {
    if (yy_reduceMotion) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-yy-scroll]'), function (yy_el) {
      yy_enableScroller(yy_el);
    });
    var yy_cats = yy_$(yy_catsId());
    if (yy_cats) yy_enableScroller(yy_cats);
  }

  /* ==================== 5. 最近 / 收藏切换 ==================== */

  function yy_renderTabCards(yy_name) {
    var yy_list = yy_tabs[yy_name] || [];
    yy_fill('yy_snd-tabcards', yy_list.map(yy_cardHTML).join(''));
    var yy_scroller = document.querySelector('#yy_snd-tabcards').parentNode;
    if (yy_scroller) {
      var yy_track = yy_scroller.querySelector('.yy_snd-track');
      if (yy_track) yy_track.style.transform = 'translate3d(0,0,0)';
    }
  }

  function yy_initTabs() {
    var yy_box = yy_$(yy_tabsBoxId());
    if (!yy_box) return;
    var yy_line = yy_$(yy_tabLineId());
    var yy_tabsBtn = Array.prototype.slice.call(yy_box.querySelectorAll('.yy_snd-tab'));

    function yy_moveLine(yy_btn) {
      if (!yy_line) return;
      yy_line.style.width = yy_btn.offsetWidth + 'px';
      yy_line.style.transform = 'translate3d(' + yy_btn.offsetLeft + 'px,0,0)';
    }
    yy_moveLine(yy_box.querySelector('.yy_snd-tab.is-active'));

    yy_box.addEventListener('click', function (yy_event) {
      var yy_btn = yy_event.target.closest ? yy_event.target.closest('.yy_snd-tab') : null;
      if (!yy_btn || yy_clickLock) return;
      yy_tabsBtn.forEach(function (yy_t) { yy_t.classList.remove('is-active'); });
      yy_btn.classList.add('is-active');
      yy_moveLine(yy_btn);
      yy_renderTabCards(yy_btn.getAttribute('data-tab'));
    });

    window.addEventListener('resize', function () {
      var yy_act = yy_box.querySelector('.yy_snd-tab.is-active');
      if (yy_act) yy_moveLine(yy_act);
    });
  }

  function yy_tabsBoxId() { return 'yy_snd-tabs'; }
  function yy_tabLineId() { return 'yy_snd-tab-line'; }

  /* ==================== 6. 滚动入场（只触发一次） ==================== */

  function yy_initReveal() {
    var yy_items = Array.prototype.slice.call(document.querySelectorAll('.yy_snd-reveal'));
    if (yy_reduceMotion || !('IntersectionObserver' in window)) {
      yy_items.forEach(function (yy_item) { yy_item.classList.add('is-in'); });
      return;
    }
    var yy_observer = new IntersectionObserver(function (yy_entries) {
      yy_entries.forEach(function (yy_entry, yy_index) {
        if (!yy_entry.isIntersecting) return;
        yy_entry.target.style.transitionDelay = Math.min(yy_index * 55, 150) + 'ms';
        yy_entry.target.classList.add('is-in');
        yy_observer.unobserve(yy_entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    yy_items.forEach(function (yy_item) { yy_observer.observe(yy_item); });

    // 兜底：首屏内已完整的模块直接入场
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        yy_items.forEach(function (yy_item, yy_index) {
          if (yy_item.classList.contains('is-in')) return;
          var yy_rect = yy_item.getBoundingClientRect();
          if (yy_rect.top < window.innerHeight * 0.94 && yy_rect.bottom > 0) {
            yy_item.style.transitionDelay = Math.min(yy_index * 55, 150) + 'ms';
            yy_item.classList.add('is-in');
            yy_observer.unobserve(yy_item);
          }
        });
      });
    });
  }

  /* ==================== 7. 滚动视差与导航态 ==================== */

  function yy_initScroll() {
    var yy_ticking = false;
    var yy_nav = yy_$(yy_navId());
    var yy_bgs = yy_$(yy_snd_bgsId());

    function yy_update() {
      yy_ticking = false;
      var yy_y = window.scrollY || 0;
      if (!yy_reduceMotion) {
        var yy_shift = Math.min(yy_y * 0.12, 16);
        if (yy_bgs) yy_bgs.style.transform = 'translate3d(0,' + yy_shift.toFixed(1) + 'px,0)';
        if (yy_particlesWrap) {
          yy_particlesWrap.style.transform = 'translate3d(0,' + (yy_shift * 0.6).toFixed(1) + 'px,0)';
        }
      }
      if (yy_nav) yy_nav.classList.toggle('is-scrolled', yy_y > 12);
    }

    window.addEventListener('scroll', function () {
      if (yy_ticking) return;
      yy_ticking = true;
      requestAnimationFrame(yy_update);
    }, { passive: true });
    yy_update();
  }

  function yy_navId() { return 'yy_snd-nav'; }

  /* ==================== 8. 按压水波纹 ==================== */

  var yy_rippleHost = '.yy_snd-card,.yy_snd-limit-card,.yy_snd-explore-card,.yy_snd-science,' +
    '.yy_snd-plus-btn,.yy_snd-link,.yy_snd-icon-btn,.yy_snd-avatar-btn,.yy_snd-more,' +
    '.yy_snd-pill,.yy_snd-nav-item,.yy_snd-mini-btn';

  function yy_initRipple() {
    if (yy_reduceMotion) return;
    document.addEventListener('pointerdown', function (yy_event) {
      if (yy_clickLock) return;
      var yy_host = yy_event.target.closest ? yy_event.target.closest(yy_rippleHost) : null;
      if (!yy_host) return;
      var yy_rect = yy_host.getBoundingClientRect();
      if (!yy_rect.width || !yy_rect.height) return;
      var yy_size = Math.max(yy_rect.width, yy_rect.height) * 1.5;
      var yy_span = document.createElement('span');
      yy_span.className = 'yy_snd-ripple';
      yy_span.style.width = yy_size + 'px';
      yy_span.style.height = yy_size + 'px';
      yy_span.style.left = (yy_event.clientX - yy_rect.left - yy_size / 2) + 'px';
      yy_span.style.top = (yy_event.clientY - yy_rect.top - yy_size / 2) + 'px';
      yy_host.appendChild(yy_span);
      yy_span.addEventListener('animationend', function () {
        if (yy_span.parentNode) yy_span.parentNode.removeChild(yy_span);
      });
    }, { passive: true });
  }

  /* ==================== 9. 迷你播放条 ==================== */

  function yy_initMini() {
    var yy_mini = yy_$(yy_miniId());
    var yy_btn = yy_$(yy_miniBtnId());
    if (!yy_mini) return;

    window.setTimeout(function () { yy_mini.classList.add('is-in'); }, 620);

    if (yy_btn) {
      yy_btn.addEventListener('click', function () {
        yy_mini.classList.toggle('is-paused');
        yy_btn.setAttribute('aria-label', yy_mini.classList.contains('is-paused') ? '播放' : '暂停');
      });
    }
  }

  function yy_miniId() { return 'yy_snd-mini'; }
  function yy_miniBtnId() { return 'yy_snd-mini-btn'; }

  /* ==================== 10. 提示条与占位入口 ==================== */

  var yy_toastEl, yy_toastTimer = 0;

  function yy_toast(yy_msg) {
    if (!yy_toastEl) yy_toastEl = yy_$(yy_toastId());
    if (!yy_toastEl) return;
    yy_toastEl.textContent = yy_msg;
    yy_toastEl.classList.add('is-show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('is-show');
    }, 1700);
  }

  function yy_toastId() { return 'yy_snd-toast'; }

  function yy_initEntries() {
    document.addEventListener('click', function (yy_event) {
      if (yy_clickLock || yy_event.defaultPrevented) return;
      var yy_el = yy_event.target.closest ? yy_event.target.closest('[data-yy-demo]') : null;
      if (!yy_el) return;
      yy_event.preventDefault();
      yy_toast('演示页面：' + yy_el.textContent.replace('›', '').trim() + ' 暂未开放');
    });

    var yy_search = yy_$(yy_searchId());
    if (yy_search) yy_search.addEventListener('click', function () { window.location.href = 'search.html'; });
    var yy_avatar = yy_$(yy_avatarId());
    if (yy_avatar) yy_avatar.addEventListener('click', function () { window.location.href = 'user.html'; });

    // 用事件委托，保证接口动态渲染出来的「>」按钮同样能响应
    document.addEventListener('click', function (yy_event) {
      if (yy_clickLock || yy_event.defaultPrevented) return;
      var yy_more = yy_event.target.closest ? yy_event.target.closest('.yy_snd-more, .yy_snd-plus-btn') : null;
      if (!yy_more) return;
      yy_toast('演示占位，暂未开放');
    });
  }

  function yy_searchId() { return 'yy_snd-search'; }
  function yy_avatarId() { return 'yy_snd-avatar'; }

  /* ==================== 11. 页面可见性：切走暂停、切回恢复 ==================== */

  function yy_initVisibility() {
    document.addEventListener('visibilitychange', function () {
      var yy_app = yy_$(yy_appId());
      if (document.hidden) {
        window.clearInterval(yy_sTimer);
        if (yy_app) yy_app.classList.add('yy_snd-paused');
      } else {
        if (yy_app) yy_app.classList.remove('yy_snd-paused');
        yy_restartTimer();
      }
    });
  }

  function yy_appId() { return 'yy_snd-app'; }

  /* ==================== 初始化 ==================== */

  function yy_renderModules() {
    var yy_html = yy_modules.map(function (yy_mod) {
      return '<section class="yy_snd-sec yy_snd-module yy_snd-reveal">' +
        '<div class="yy_snd-head"><h2>' + yy_mod.title + '</h2>' +
        '<button class="yy_snd-more" type="button" aria-label="查看更多">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' +
        '</button></div>' +
        '<div class="yy_snd-scroller" data-yy-scroll><div class="yy_snd-track">' +
        yy_mod.cards.map(yy_cardHTML).join('') +
        '</div></div></section>';
    }).join('');
    yy_fill('yy_snd-modules', yy_html);
  }

  function yy_init() {
    yy_renderSlides();
    yy_fill('yy_snd-limit', yy_limit.map(function (yy_item) {
      return '<article class="yy_snd-limit-card">' +
        '<img src="images/' + yy_item.img + '" alt="' + yy_item.name + '">' +
        '<span class="yy_snd-card-shade"></span>' +
        yy_badgeHTML(yy_item.badge) +
        '<div class="yy_snd-limit-body"><h3>' + yy_item.name + '</h3><p>' + yy_item.sub + '</p></div>' +
        '</article>';
    }).join(''));

    yy_fill('yy_snd-explore', yy_explore.map(function (yy_item) {
      return '<article class="yy_snd-explore-card yy_snd-explore-card--' + yy_item.cls + '">' +
        yy_exploreIcon(yy_item.icon) +
        '<div><span>' + yy_item.name + '</span><small>' + yy_item.sub + '</small></div>' +
        '</article>';
    }).join(''));

    yy_renderTabCards('最近');
    yy_renderModules();

    yy_buildParticles();
    yy_initCats();
    yy_initTabs();
    yy_initScrollers();
    yy_initHeroDrag();
    yy_initReveal();
    yy_initScroll();
    yy_initRipple();
    yy_initMini();
    yy_initEntries();
    yy_initVisibility();

    yy_restartTimer();

    // 视口尺寸变化后重建粒子，避免人像错位
    var yy_rebuildTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(yy_rebuildTimer);
      yy_rebuildTimer = window.setTimeout(yy_buildParticles, 260);
    });

    console.log('[声音] 页面初始化完成');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_init);
  } else {
    yy_init();
  }

  /* ==================== 12. 最近 / 收藏 / 最受欢迎列表接口 ==================== */

  var yy_popularList = null;

  function yy_mapList(yy_list) {
    return (yy_list || []).map(function (yy_item) {
      var yy_badge = yy_item.is_free ? '免费' : yy_item.is_vip ? '会员' : '';
      return {
        img: String(yy_item.cover_img || '').replace(/^images\//, ''),
        name: yy_item.title,
        badge: yy_badge
      };
    });
  }

  /* 将接口返回的「最受欢迎」替换到内容模块对应横滑轨道 */
  function yy_applyPopular() {
    if (!yy_popularList || !yy_popularList.length) return;
    var yy_sections = document.querySelectorAll('#yy_snd-modules .yy_snd-module');
    for (var yy_i = 0; yy_i < yy_sections.length; yy_i++) {
      var yy_h2 = yy_sections[yy_i].querySelector('.yy_snd-head h2');
      if (!yy_h2) continue;
      if (yy_h2.textContent.replace(/\s/g, '') !== '最受欢迎') continue;
      var yy_track = yy_sections[yy_i].querySelector('.yy_snd-track');
      if (!yy_track) return;
      yy_track.innerHTML = yy_popularList.map(yy_cardHTML).join('');
      return;
    }
  }

  /* 供声音页列表接口渲染完成后调用 */
  window.yy_sound_applyLists = function (yy_data) {
    if (!yy_data) return;

    if (Array.isArray(yy_data.recent) && yy_data.recent.length) {
      yy_tabs['最近'] = yy_mapList(yy_data.recent);
    }
    if (Array.isArray(yy_data.fav) && yy_data.fav.length) {
      yy_tabs['收藏'] = yy_mapList(yy_data.fav);
    }
    if (Array.isArray(yy_data.popular) && yy_data.popular.length) {
      yy_popularList = yy_mapList(yy_data.popular);
      yy_applyPopular();
    }

    var yy_activeTab = document.querySelector('.yy_snd-tab.is-active');
    yy_renderTabCards(yy_activeTab ? yy_activeTab.getAttribute('data-tab') : '最近');
  };

  /* 供内容模块接口渲染完成后重新绑定横向手势与滚动入场 */
  window.yy_sound_rebindModules = function () {
    yy_initScrollers();
    yy_initReveal();
    yy_applyPopular();
  };
})();
