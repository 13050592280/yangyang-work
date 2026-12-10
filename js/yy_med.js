/*
  姓名：杨阳 | 学号：24002120323
  时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash
  文件：潮汐「冥想」标签页交互脚本
  说明：星空、引言轮播、数据渲染、横向跟手拖动、视差、入场
*/
(function () {
  'use strict';

  var yy_$ = function (yy_id) {
    return document.getElementById(yy_id);
  };

  var yy_reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yy_suppressClick = false;
  document.addEventListener('click', function (yy_event) {
    if (!yy_suppressClick) return;
    yy_suppressClick = false;
    yy_event.preventDefault();
    yy_event.stopPropagation();
  }, true);

  /* ==================== 1. 模拟数据 ==================== */
  var yy_quotes = [
    {
      text: '找一颗属于你自己的星星吧，它会给你指引方向，一直到天明。',
      author: '凯蒂·克劳泽',
      avatarCls: 'a1',
      bg: 'q1'
    },
    {
      text: '把注意力放回呼吸，让纷乱的念头像云一样慢慢散开。',
      author: '潮汐冥想',
      avatarCls: 'a2',
      bg: 'q2'
    },
    {
      text: '此刻不需要成为更好的自己，只需要安静地和自己待一会儿。',
      author: '潮汐冥想',
      avatarCls: 'a3',
      bg: 'q3'
    }
  ];

  var yy_why = [
    { label: '新手入门', cls: 'beige' },
    { label: '睡个好觉', cls: 'green' },
    { label: '减压放松', cls: 'blue' },
    { label: '情绪调节', cls: 'pink' },
    { label: '专注高效', cls: 'violet' },
    { label: '内心探索', cls: 'mint' }
  ];

  var yy_featured = [
    { img: 'images/yy_med_grass_boat.jpg', meta: '15 分钟 · 冥想练习', title: '舒缓慢性压力' },
    { img: 'images/yy_card_pinksea.jpg', meta: '20 分钟 · 冥想练习', title: '身体疗愈' }
  ];

  var yy_recent = [
    { img: 'images/yy_card_clock.jpg', title: '小憩一下', meta: '10 分钟 · 恢复精力', free: true },
    { img: 'images/yy_med_spiral.jpg', title: '螺旋呼吸', meta: '8 分钟 · 冥想练习', free: true },
    { img: 'images/yy_card_crystal.jpg', title: '水晶音钵', meta: '15 分钟 · 声音', free: false },
    { img: 'images/scene-ocean.jpg', title: '海边静坐', meta: '12 分钟 · 冥想练习', free: true },
    { img: 'images/yy_card_letters.jpg', title: '晨间正念', meta: '6 分钟 · 冥想练习', free: false }
  ];

  var yy_release1 = [
    { img: 'images/yy_card_letters.jpg', title: '释放身心压力', meta: '10-30 分钟 · 冥想练习' },
    { img: 'images/yy_card_greenpink.jpg', title: '找回自己的节奏', meta: '15 分钟 · 冥想练习' },
    { img: 'images/yy_card_blue.jpg', title: '回归内在安定', meta: '10 分钟 · 冥想练习' }
  ];

  var yy_release2 = [
    { img: 'images/yy_card_moon.jpg', title: 'CBT 正念减压', meta: '8 章 · 冥想练习', free: true },
    { img: 'images/scene-rain.jpg', title: '声音疗愈', meta: '15 分钟 · 冥想练习', free: true },
    { img: 'images/yy_card_crystal.jpg', title: 'STO 情绪记录', meta: '10 分钟 · 冥想练习' }
  ];

  var yy_emotion = [
    { img: '', title: '情绪急救', meta: '3 分钟 · 冥想练习', cls: 'teal', free: false, icon: 'snow' },
    { img: 'images/scene-ocean.jpg', title: '冲浪呼吸', meta: '5 分钟 · 冥想练习', cls: '', free: true, icon: 'surf' }
  ];

  var yy_rest1 = [
    { img: 'images/yy_card_pinksea.jpg', title: '身体疗愈', meta: '20 分钟 · 冥想练习' },
    { img: 'images/yy_card_boat.jpg', title: '身心清理', meta: '15 分钟 · 冥想练习' },
    { img: 'images/yy_card_cloudring.jpg', title: '呼吸放松', meta: '10 分钟 · 冥想练习' }
  ];

  var yy_rest2 = [
    { img: 'images/yy_card_greenpink.jpg', title: '消融疲惫', meta: '15 分钟 · 冥想练习' },
    { img: 'images/yy_card_clock.jpg', title: '小憩', meta: '5-15 分钟 · 恢复精力' },
    { img: 'images/scene-forest.jpg', title: '声音漫游', meta: '20 分钟 · 声音' }
  ];

  var yy_energy = [
    { img: '', title: '晨间唤醒', meta: '5 分钟 · 冥想练习', cls: 'sun', free: true, icon: 'sun' },
    { img: 'images/yy_med_lemon.jpg', title: '柠檬切片', meta: '3 分钟 · 冥想练习', cls: '', free: false, icon: '' },
    { img: 'images/yy_card_cloudring.jpg', title: '能量呼吸法', meta: '3-10 分钟 · 冥想练习', cls: '', free: false, icon: '' },
    { img: 'images/scene-ocean.jpg', title: '日间提神', meta: '5-10 分钟 · 冥想练习', cls: '', free: false, icon: '' },
    { img: 'images/yy_card_letters.jpg', title: '晨光冥想', meta: '5 分钟 · 冥想练习', cls: '', free: true, icon: '' }
  ];

  var yy_albums = [
    { img: 'images/yy_med_banana.jpg', title: '远离“蕉绿”', sub: '回归内在安定' },
    { img: 'images/yy_med_trees.jpg', title: '身心休息', sub: '忙碌时，也别忘了休息' }
  ];

  var yy_office = [
    { img: 'images/yy_card_letters.jpg', title: '找回自己的节奏', meta: '15 分钟 · 冥想练习' },
    { img: 'images/yy_card_darkwater.jpg', title: '释放工作压力', meta: '10 分钟 · 冥想练习' },
    { img: 'images/yy_card_boat.jpg', title: '舒缓慢性压力', meta: '15 分钟 · 冥想练习' }
  ];

  var yy_study = [
    { img: 'images/yy_card_cloudring.jpg', title: '专注', meta: '5-15 分钟 · 冥想练习', free: true },
    { img: 'images/yy_card_pinksea.jpg', title: '平复烦躁', meta: '5-15 分钟 · 冥想练习' },
    { img: 'images/scene-ocean.jpg', title: '海洋专注', meta: '10 分钟 · 声音' }
  ];

  var yy_series = [
    { img: 'images/yy_card_moon.jpg', title: '7 天冥想入门', meta: '7 章 · 系列', free: true },
    { img: 'images/yy_card_crystal.jpg', title: '正念基础', meta: '6 章 · 系列', free: true },
    { img: 'images/yy_card_pinksea.jpg', title: '情绪系列', meta: '5 章 · 系列', free: false }
  ];

  var yy_cantonese = [
    { img: 'images/yy_card_darkwater.jpg', title: 'YogaNidra 快速深睡', meta: '15 分钟 · 冥想练习' },
    { img: 'images/scene-night.jpg', title: '晚安', meta: '5-15 分钟 · 冥想练习', free: true },
    { img: 'images/yy_card_clock.jpg', title: '午休', meta: '10 分钟 · 恢复精力' }
  ];

  /* ==================== 2. 渲染 ==================== */
  function yy_freeTag(yy_on) {
    return yy_on ? '<span class="yy_med-free">免费</span>' : '';
  }

  function yy_renderWhy() {
    yy_$('yy_med-why').innerHTML = yy_why.map(function (yy_item) {
      return '<div class="yy_med-why-card yy_med-why-card--' + yy_item.cls + '">' + yy_item.label + '</div>';
    }).join('');
  }

  function yy_renderFeatured() {
    yy_$('yy_med-featured').innerHTML = yy_featured.map(function (yy_item) {
      return '<article class="yy_med-big">' +
        '<img src="' + yy_item.img + '" alt="' + yy_item.title + '">' +
        '<div class="yy_med-big-shade"></div>' +
        '<div class="yy_med-big-text"><p>' + yy_item.meta + '</p><h3>' + yy_item.title + '</h3></div>' +
        '</article>';
    }).join('');
  }

  function yy_renderTools() {
    var yy_leaf = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-6 4-11 14-14-1 9-5 13-10 13a5 5 0 0 1-4 1z"/></svg>';
    var yy_wind = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/><path d="M3 19h8"/></svg>';
    yy_$('yy_med-tools').innerHTML =
      '<button class="yy_med-tool yy_med-tool--green" type="button">' + yy_leaf + '<span>呼吸法</span></button>' +
      '<button class="yy_med-tool yy_med-tool--blue" type="button">' + yy_wind + '<span>自由练习</span></button>';
  }

  function yy_cardHTML(yy_item) {
    return '<article class="yy_med-card">' +
      '<div class="yy_med-cover"><img src="' + yy_item.img + '" alt="' + yy_item.title + '">' + yy_freeTag(yy_item.free) + '</div>' +
      '<h3>' + yy_item.title + '</h3><p>' + yy_item.meta + '</p></article>';
  }

  function yy_rowHTML(yy_item) {
    return '<article class="yy_med-rowcard">' +
      '<div class="yy_med-rowcard-thumb"><img src="' + yy_item.img + '" alt="' + yy_item.title + '">' + yy_freeTag(yy_item.free) + '</div>' +
      '<div class="yy_med-rowcard-body"><h3>' + yy_item.title + '</h3><p>' + yy_item.meta + '</p></div></article>';
  }

  function yy_tileIcon(yy_icon) {
    if (yy_icon === 'snow') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 4v16M5 8l14 8M19 8L5 16"/><path d="M12 7l-2-2M12 7l2-2M12 17l-2 2M12 17l2 2"/></svg>';
    }
    if (yy_icon === 'surf') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 16c3-4 6-4 9-1s6 3 9-1"/><path d="M3 20c3-4 6-4 9-1s6 3 9-1"/></svg>';
    }
    if (yy_icon === 'sun') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';
    }
    return '';
  }

  function yy_tileHTML(yy_item) {
    return '<article class="yy_med-tile' + (yy_item.cls ? ' yy_med-tile--' + yy_item.cls : '') + '">' +
      (yy_item.img ? '<img src="' + yy_item.img + '" alt="' + yy_item.title + '"><span class="yy_med-tile-shade"></span>' : '') +
      yy_freeTag(yy_item.free) + yy_tileIcon(yy_item.icon) +
      '<div class="yy_med-tile-body"><span class="yy_med-tile-title">' + yy_item.title + '</span>' +
      (yy_item.meta ? '<span class="yy_med-tile-meta">' + yy_item.meta + '</span>' : '') +
      '</div></article>';
  }

  function yy_albumHTML(yy_item) {
    return '<article class="yy_med-album"><img src="' + yy_item.img + '" alt="' + yy_item.title + '">' +
      '<h3>' + yy_item.title + '</h3><p>' + yy_item.sub + '</p></article>';
  }

  function yy_fill(yy_id, yy_items, yy_builder) {
    yy_$(yy_id).innerHTML = yy_items.map(yy_builder).join('');
  }

  /* ==================== 2.1 接口板块数据映射与渲染 ==================== */
  function yy_mapMedItem(yy_item) {
    return {
      img: yy_item.cover_img || '',
      title: yy_item.title || '',
      meta: yy_item.sub_title || '',
      free: !!yy_item.is_free,
      cls: yy_item.extra_class || '',
      icon: yy_item.icon || '',
      sub: yy_item.sub_title || ''
    };
  }

  function yy_renderSections(yy_sections) {
    if (!yy_sections) return;

    if (Array.isArray(yy_sections.featured) && yy_sections.featured.length) {
      yy_featured = yy_sections.featured.map(function (yy_item) {
        return {
          img: yy_item.cover_img || '',
          meta: yy_item.sub_title || '',
          title: yy_item.title || ''
        };
      });
      yy_renderFeatured();
    }

    var yy_cardMap = { recent: 'yy_med-recent', series: 'yy_med-series', cantonese: 'yy_med-cantonese' };
    Object.keys(yy_cardMap).forEach(function (yy_key) {
      if (Array.isArray(yy_sections[yy_key]) && yy_sections[yy_key].length) {
        yy_fill(yy_cardMap[yy_key], yy_sections[yy_key].map(yy_mapMedItem), yy_cardHTML);
      }
    });

    var yy_rowMap = {
      release1: 'yy_med-release1',
      release2: 'yy_med-release2',
      rest1: 'yy_med-rest1',
      rest2: 'yy_med-rest2',
      office: 'yy_med-office',
      study: 'yy_med-study'
    };
    Object.keys(yy_rowMap).forEach(function (yy_key) {
      if (Array.isArray(yy_sections[yy_key]) && yy_sections[yy_key].length) {
        yy_fill(yy_rowMap[yy_key], yy_sections[yy_key].map(yy_mapMedItem), yy_rowHTML);
      }
    });

    var yy_tileMap = { emotion: 'yy_med-emotion', energy: 'yy_med-energy' };
    Object.keys(yy_tileMap).forEach(function (yy_key) {
      if (Array.isArray(yy_sections[yy_key]) && yy_sections[yy_key].length) {
        yy_fill(yy_tileMap[yy_key], yy_sections[yy_key].map(yy_mapMedItem), yy_tileHTML);
      }
    });

    if (Array.isArray(yy_sections.albums) && yy_sections.albums.length) {
      yy_fill('yy_med-albums', yy_sections.albums.map(yy_mapMedItem), yy_albumHTML);
    }
  }

  /* ==================== 3. 头图引言轮播 ==================== */
  var yy_hero = yy_$('yy_med-hero');
  var yy_heroBg = yy_$('yy_med-hero-bg');
  var yy_quoteWrap = yy_$('yy_med-quote');
  var yy_quoteText = yy_$('yy_med-quote-text');
  var yy_quoteAuthor = yy_$('yy_med-quote-author');
  var yy_quoteAvatar = yy_$('yy_med-quote-avatar');
  var yy_dotsWrap = yy_$('yy_med-dots');
  var yy_quoteIndex = 0;
  var yy_quoteTimer = 0;
  var yy_textTimer = 0;
  var yy_quoteDrag = null;

  function yy_buildDots() {
    yy_quotes.forEach(function (yy_q, yy_i) {
      var yy_dot = document.createElement('button');
      yy_dot.className = 'yy_med-dot' + (yy_i === 0 ? ' is-active' : '');
      yy_dot.type = 'button';
      yy_dot.setAttribute('aria-label', '第 ' + (yy_i + 1) + ' 条引言');
      yy_dot.addEventListener('click', function () {
        yy_goQuote(yy_i, true);
      });
      yy_dotsWrap.appendChild(yy_dot);
    });
  }

  function yy_updateDots() {
    Array.prototype.forEach.call(yy_dotsWrap.children, function (yy_dot, yy_i) {
      yy_dot.classList.toggle('is-active', yy_i === yy_quoteIndex);
    });
  }

  function yy_goQuote(yy_next, yy_user) {
    if (yy_next === yy_quoteIndex || yy_next < 0 || yy_next >= yy_quotes.length) return;
    yy_quoteIndex = yy_next;
    window.clearTimeout(yy_textTimer);
    yy_quoteWrap.classList.add('is-out');

    yy_textTimer = window.setTimeout(function () {
      var yy_q = yy_quotes[yy_quoteIndex];
      yy_quoteText.textContent = yy_q.text;
      yy_quoteAuthor.textContent = yy_q.author;
      yy_quoteAvatar.className = 'yy_med-quote-avatar yy_med-quote-avatar--' + yy_q.avatarCls;
      yy_heroBg.className = 'yy_med-hero-bg yy_med-hero-bg--' + yy_q.bg;
      yy_quoteWrap.classList.remove('is-out');
    }, 200);

    yy_updateDots();
    if (yy_user) yy_restartQuoteTimer();
  }

  function yy_restartQuoteTimer() {
    window.clearInterval(yy_quoteTimer);
    yy_quoteTimer = window.setInterval(function () {
      yy_goQuote((yy_quoteIndex + 1) % yy_quotes.length, false);
    }, 4000);
  }

  function yy_quoteDown(yy_event) {
    if (yy_event.target.closest('button')) return;
    window.clearInterval(yy_quoteTimer);
    yy_quoteDrag = {
      id: yy_event.pointerId,
      startX: yy_event.clientX,
      startY: yy_event.clientY,
      lock: null,
      lastX: yy_event.clientX,
      lastTime: performance.now(),
      vx: 0
    };
    window.addEventListener('pointermove', yy_quoteMove, { passive: false });
    window.addEventListener('pointerup', yy_quoteUp);
    window.addEventListener('pointercancel', yy_quoteUp);
  }

  function yy_quoteMove(yy_event) {
    if (!yy_quoteDrag || yy_event.pointerId !== yy_quoteDrag.id) return;
    var yy_dx = yy_event.clientX - yy_quoteDrag.startX;
    var yy_dy = yy_event.clientY - yy_quoteDrag.startY;
    if (!yy_quoteDrag.lock) {
      if (Math.abs(yy_dx) < 8 && Math.abs(yy_dy) < 8) return;
      yy_quoteDrag.lock = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
      if (yy_quoteDrag.lock === 'y') {
        yy_quoteCancel();
        return;
      }
    }
    if (yy_quoteDrag.lock !== 'x') return;
    yy_event.preventDefault();
    var yy_now = performance.now();
    if (yy_now - yy_quoteDrag.lastTime > 0) {
      yy_quoteDrag.vx = (yy_event.clientX - yy_quoteDrag.lastX) / (yy_now - yy_quoteDrag.lastTime);
      yy_quoteDrag.lastX = yy_event.clientX;
      yy_quoteDrag.lastTime = yy_now;
    }
  }

  function yy_quoteUp() {
    if (!yy_quoteDrag) return;
    var yy_g = yy_quoteDrag;
    yy_quoteDrag = null;
    window.removeEventListener('pointermove', yy_quoteMove);
    window.removeEventListener('pointerup', yy_quoteUp);
    window.removeEventListener('pointercancel', yy_quoteUp);

    var yy_dir = 0;
    if (yy_g.vx < -0.35 || (yy_g.lock === 'x' && yy_g.vx < 0)) yy_dir = 1;
    if (yy_g.vx > 0.35) yy_dir = -1;
    if (yy_g.lock === 'x' && yy_dir !== 0) {
      var yy_next = yy_quoteIndex + yy_dir;
      if (yy_next < 0) yy_next = 0;
      if (yy_next > yy_quotes.length - 1) yy_next = yy_quotes.length - 1;
      yy_goQuote(yy_next, true);
    } else {
      yy_restartQuoteTimer();
    }
  }

  function yy_quoteCancel() {
    if (!yy_quoteDrag) return;
    yy_quoteDrag = null;
    window.removeEventListener('pointermove', yy_quoteMove);
    window.removeEventListener('pointerup', yy_quoteUp);
    window.removeEventListener('pointercancel', yy_quoteUp);
    yy_restartQuoteTimer();
  }

  /* ==================== 4. 星空 ==================== */
  var yy_starsWrap = yy_$('yy_med-stars');
  var yy_meteorTimer = 0;
  var yy_meteorEl = null;

  // 星空配置：默认值，接口返回后覆盖
  var yy_starConfig = { total: 92, far: 56, mid: 28, near: 8 };

  function yy_buildStars() {
    // 先清理旧星星，避免接口重渲染时重复叠加
    Array.prototype.slice.call(yy_starsWrap.querySelectorAll('.yy_med-star')).forEach(function (yy_old) {
      if (yy_old.parentNode) yy_old.parentNode.removeChild(yy_old);
    });

    var yy_frag = document.createDocumentFragment();
    var yy_total = yy_starConfig.total || 92;
    var yy_far = yy_starConfig.far || 56;
    var yy_mid = yy_starConfig.mid || 28;
    for (var yy_i = 0; yy_i < yy_total; yy_i++) {
      var yy_star = document.createElement('span');
      var yy_layer = yy_i < yy_far ? 'far' : yy_i < yy_far + yy_mid ? 'mid' : 'near';
      yy_star.className = 'yy_med-star yy_med-star--' + yy_layer;
      // 上部略密，往下逐渐变稀
      var yy_top = Math.pow(Math.random(), 1.7) * 96;
      var yy_left = Math.random() * 100;
      yy_star.style.left = yy_left.toFixed(2) + '%';
      yy_star.style.top = yy_top.toFixed(2) + '%';
      if (yy_layer !== 'far') {
        yy_star.style.setProperty('--yy_med-dur', (2.5 + Math.random() * 3.5).toFixed(2) + 's');
        yy_star.style.setProperty('--yy_med-delay', (Math.random() * 6).toFixed(2) + 's');
      }
      yy_frag.appendChild(yy_star);
    }
    yy_starsWrap.appendChild(yy_frag);
  }

  function yy_scheduleMeteor() {
    if (yy_reduceMotion) return;
    window.clearTimeout(yy_meteorTimer);
    yy_meteorTimer = window.setTimeout(function () {
      if (!document.hidden && !yy_meteorEl) {
        var yy_meteor = document.createElement('span');
        yy_meteor.className = 'yy_med-meteor';
        yy_meteor.style.setProperty('--yy_med-top', (6 + Math.random() * 34).toFixed(1) + '%');
        yy_meteor.style.setProperty('--yy_med-left', (4 + Math.random() * 40).toFixed(1) + '%');
        yy_starsWrap.appendChild(yy_meteor);
        yy_meteorEl = yy_meteor;
        window.setTimeout(function () {
          if (yy_meteor.parentNode) yy_meteor.parentNode.removeChild(yy_meteor);
          yy_meteorEl = null;
        }, 1300);
      }
      yy_scheduleMeteor();
    }, 6000 + Math.random() * 6000);
  }

  /* ==================== 5. 横向跟手拖动 ==================== */
  function yy_enableScroller(yy_el) {
    var yy_track = yy_el.firstElementChild;
    var yy_state = null;
    var yy_offset = 0;
    var yy_raf = 0;
    var yy_spring = 0;

    function yy_bounds() {
      var yy_min = Math.min(0, yy_el.clientWidth - yy_track.scrollWidth);
      return { min: yy_min, max: 0 };
    }

    function yy_apply() {
      yy_track.style.transform = 'translate3d(' + yy_offset.toFixed(2) + 'px,0,0)';
    }

    function yy_stopAnim() {
      if (yy_raf) {
        window.cancelAnimationFrame(yy_raf);
        yy_raf = 0;
      }
      if (yy_spring) {
        window.cancelAnimationFrame(yy_spring);
        yy_spring = 0;
      }
    }

    function yy_springTo(yy_target) {
      var yy_from = yy_offset;
      var yy_start = performance.now();
      var yy_dur = 260;
      if (yy_spring) window.cancelAnimationFrame(yy_spring);
      function yy_step(yy_now) {
        var yy_t = Math.min(1, (yy_now - yy_start) / yy_dur);
        var yy_ease = 1 - Math.pow(1 - yy_t, 3);
        yy_offset = yy_from + (yy_target - yy_from) * yy_ease;
        yy_apply();
        if (yy_t < 1) {
          yy_spring = window.requestAnimationFrame(yy_step);
        } else {
          yy_spring = 0;
        }
      }
      yy_spring = window.requestAnimationFrame(yy_step);
    }

    function yy_inertia(yy_velocity) {
      var yy_v = yy_velocity;
      var yy_b = yy_bounds();
      function yy_step() {
        if (Math.abs(yy_v) < 0.03) {
          yy_raf = 0;
          return;
        }
        yy_offset += yy_v * 16;
        yy_v *= 0.94;
        if (yy_offset > yy_b.max) {
          yy_offset = yy_b.max + (yy_offset - yy_b.max) * 0.3;
          yy_apply();
          yy_raf = 0;
          yy_springTo(yy_b.max);
          return;
        }
        if (yy_offset < yy_b.min) {
          yy_offset = yy_b.min + (yy_offset - yy_b.min) * 0.3;
          yy_apply();
          yy_raf = 0;
          yy_springTo(yy_b.min);
          return;
        }
        yy_apply();
        yy_raf = window.requestAnimationFrame(yy_step);
      }
      yy_raf = window.requestAnimationFrame(yy_step);
    }

    yy_el.addEventListener('pointerdown', function (yy_event) {
      if (yy_event.pointerType === 'mouse' && yy_event.button !== 0) return;
      yy_stopAnim();
      yy_state = {
        id: yy_event.pointerId,
        startX: yy_event.clientX,
        startY: yy_event.clientY,
        startOffset: yy_offset,
        axis: null,
        moved: false,
        lastX: yy_event.clientX,
        lastTime: performance.now(),
        vx: 0
      };
      window.addEventListener('pointermove', yy_onMove, { passive: false });
      window.addEventListener('pointerup', yy_onUp);
      window.addEventListener('pointercancel', yy_onUp);
    });

    function yy_onMove(yy_event) {
      if (!yy_state || yy_event.pointerId !== yy_state.id) return;
      var yy_dx = yy_event.clientX - yy_state.startX;
      var yy_dy = yy_event.clientY - yy_state.startY;

      if (!yy_state.axis) {
        if (Math.abs(yy_dx) < 6 && Math.abs(yy_dy) < 6) return;
        yy_state.axis = Math.abs(yy_dx) > Math.abs(yy_dy) ? 'x' : 'y';
        if (yy_state.axis === 'y') {
          yy_onUp();
          return;
        }
      }
      if (yy_state.axis !== 'x') return;

      yy_event.preventDefault();
      yy_state.moved = true;

      var yy_b = yy_bounds();
      var yy_next = yy_state.startOffset + yy_dx;
      if (yy_next > yy_b.max) {
        yy_next = yy_b.max + (yy_next - yy_b.max) * 0.3;
      } else if (yy_next < yy_b.min) {
        yy_next = yy_b.min + (yy_next - yy_b.min) * 0.3;
      }
      yy_offset = yy_next;
      yy_apply();

      var yy_now = performance.now();
      var yy_dt = yy_now - yy_state.lastTime;
      if (yy_dt > 0) {
        yy_state.vx = (yy_event.clientX - yy_state.lastX) / yy_dt;
        yy_state.lastX = yy_event.clientX;
        yy_state.lastTime = yy_now;
      }
    }

    function yy_onUp() {
      if (!yy_state) return;
      var yy_g = yy_state;
      yy_state = null;
      window.removeEventListener('pointermove', yy_onMove);
      window.removeEventListener('pointerup', yy_onUp);
      window.removeEventListener('pointercancel', yy_onUp);

      var yy_b = yy_bounds();
      if (yy_offset > yy_b.max || yy_offset < yy_b.min) {
        yy_springTo(Math.max(yy_b.min, Math.min(yy_b.max, yy_offset)));
      } else if (yy_g.axis === 'x' && Math.abs(yy_g.vx) > 0.05) {
        yy_inertia(yy_g.vx);
      }

      // 快速滑动后让整条轨道有极轻微的 scale 回落
      if (yy_g.axis === 'x' && Math.abs(yy_g.vx) > 0.55) {
        yy_track.classList.remove('yy_med-track--settle');
        void yy_track.offsetWidth;
        yy_track.classList.add('yy_med-track--settle');
        window.setTimeout(function () {
          yy_track.classList.remove('yy_med-track--settle');
        }, 340);
      }

      if (yy_g.moved) {
        yy_suppressClick = true;
        window.setTimeout(function () {
          yy_suppressClick = false;
        }, 60);
      }
    }

    window.addEventListener('resize', function () {
      var yy_b = yy_bounds();
      if (yy_offset < yy_b.min) {
        yy_offset = yy_b.min;
        yy_apply();
      }
    });
  }

  /* ==================== 6. 入场 / 视差 / 导航 ==================== */
  function yy_initReveal() {
    var yy_items = Array.prototype.slice.call(document.querySelectorAll('.yy_med-reveal'));
    if (yy_reduceMotion || !('IntersectionObserver' in window)) {
      yy_items.forEach(function (yy_item) {
        yy_item.classList.add('is-in');
      });
      return;
    }
    var yy_observer = new IntersectionObserver(function (yy_entries) {
      yy_entries.forEach(function (yy_entry, yy_index) {
        if (!yy_entry.isIntersecting) return;
        // 同一批进入视口的模块交错出现，间隔 55ms，整体控制在 700ms 内
        yy_entry.target.style.transitionDelay = Math.min(yy_index * 55, 150) + 'ms';
        yy_entry.target.classList.add('is-in');
        yy_observer.unobserve(yy_entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    yy_items.forEach(function (yy_item) {
      yy_observer.observe(yy_item);
    });

    // 兜底：首屏内已完整的模块直接入场，避免个别环境 IO 回调延迟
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

  function yy_initScroll() {
    var yy_ticking = false;
    var yy_nav = yy_$('yy_med-nav');
    var yy_shade = document.querySelector('.yy_med-hero-shade');
    function yy_update() {
      yy_ticking = false;
      var yy_y = window.scrollY || 0;
      if (!yy_reduceMotion) {
        var yy_shift = Math.min(yy_y * 0.12, 16);
        yy_heroBg.style.transform = 'translate3d(0,' + yy_shift.toFixed(1) + 'px,0) scale(1.02)';
        yy_starsWrap.style.transform = 'translate3d(0,' + (yy_shift * 0.6).toFixed(1) + 'px,0)';
        yy_shade.style.opacity = (1 - Math.min(yy_y / 900, 0.22)).toFixed(3);
      }
      yy_nav.classList.toggle('is-scrolled', yy_y > 12);
    }
    window.addEventListener('scroll', function () {
      if (yy_ticking) return;
      yy_ticking = true;
      window.requestAnimationFrame(yy_update);
    }, { passive: true });
  }

  var yy_toastEl = yy_$('yy_med-toast');
  var yy_toastTimer = 0;
  function yy_toast(yy_msg) {
    yy_toastEl.textContent = yy_msg;
    yy_toastEl.classList.add('is-show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('is-show');
    }, 1800);
  }

  function yy_initNav() {
    Array.prototype.forEach.call(document.querySelectorAll('.yy_med-nav-item'), function (yy_item) {
      yy_item.addEventListener('click', function () {
        var yy_label = yy_item.getAttribute('data-nav');
        if (yy_label === '此刻' || yy_label === '睡眠') return;
        if (yy_label === '冥想' || yy_label === '声音') return;
        yy_toast('「' + yy_label + '」页面暂未开放');
      });
    });
  }

  /* ==================== 7. 页面可见性 ==================== */
  function yy_initVisibility() {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.clearInterval(yy_quoteTimer);
        yy_hero.classList.add('yy_med-paused');
      } else {
        yy_hero.classList.remove('yy_med-paused');
        yy_restartQuoteTimer();
        yy_scheduleMeteor();
      }
    });
  }

  /* ==================== 7. 按压水波纹 ==================== */
  var yy_rippleHost = '.yy_med-why-card,.yy_med-big,.yy_med-tool,.yy_med-card,' +
    '.yy_med-rowcard,.yy_med-tile,.yy_med-album,.yy_med-science,.yy_med-plus-btn,' +
    '.yy_med-link,.yy_med-icon-btn,.yy_med-more,.yy_med-nav-item';

  function yy_initRipple() {
    if (yy_reduceMotion) return;
    document.addEventListener('pointerdown', function (yy_event) {
      var yy_host = yy_event.target.closest ? yy_event.target.closest(yy_rippleHost) : null;
      if (!yy_host) return;
      var yy_rect = yy_host.getBoundingClientRect();
      if (!yy_rect.width || !yy_rect.height) return;
      var yy_size = Math.max(yy_rect.width, yy_rect.height) * 1.5;
      var yy_ripple = document.createElement('span');
      yy_ripple.className = 'yy_med-ripple';
      yy_ripple.style.width = yy_size + 'px';
      yy_ripple.style.height = yy_size + 'px';
      yy_ripple.style.left = (yy_event.clientX - yy_rect.left - yy_size / 2) + 'px';
      yy_ripple.style.top = (yy_event.clientY - yy_rect.top - yy_size / 2) + 'px';
      yy_host.appendChild(yy_ripple);
      yy_ripple.addEventListener('animationend', function () {
        if (yy_ripple.parentNode) yy_ripple.parentNode.removeChild(yy_ripple);
      });
    }, { passive: true });
  }

  /* ==================== 8. 列表接口数据应用 ==================== */
  function yy_applyQuotes() {
    window.clearTimeout(yy_textTimer);
    window.clearInterval(yy_quoteTimer);
    yy_quoteWrap.classList.remove('is-out');
    yy_quoteIndex = 0;

    var yy_q = yy_quotes[0];
    if (!yy_q) return;
    yy_quoteText.textContent = yy_q.text;
    yy_quoteAuthor.textContent = yy_q.author;
    yy_quoteAvatar.className = 'yy_med-quote-avatar yy_med-quote-avatar--' + yy_q.avatarCls;
    yy_heroBg.className = 'yy_med-hero-bg yy_med-hero-bg--' + yy_q.bg;

    yy_dotsWrap.innerHTML = '';
    yy_buildDots();
    yy_updateDots();
    yy_restartQuoteTimer();
  }

  // 供 yy_med_api.js 在接口返回后调用：分类入口、引言、星空配置
  window.yy_med_applyApiData = function (yy_data) {
    if (!yy_data) return;

    if (Array.isArray(yy_data.categories) && yy_data.categories.length) {
      yy_why = yy_data.categories.map(function (yy_item) {
        return { label: yy_item.title, cls: yy_item.color || 'beige' };
      });
      yy_renderWhy();
    }

    if (Array.isArray(yy_data.quotes) && yy_data.quotes.length) {
      yy_quotes = yy_data.quotes.map(function (yy_item) {
        return {
          text: yy_item.text,
          author: yy_item.author,
          avatarCls: yy_item.avatar_class || 'a1',
          bg: yy_item.color || 'q1'
        };
      });
      yy_applyQuotes();
    }

    if (yy_data.stars && typeof yy_data.stars === 'object') {
      yy_starConfig = {
        total: yy_data.stars.total || 92,
        far: yy_data.stars.far || 56,
        mid: yy_data.stars.mid || 28,
        near: yy_data.stars.near || 8
      };
      yy_buildStars();
    }

    if (yy_data.sections && typeof yy_data.sections === 'object') {
      yy_renderSections(yy_data.sections);
    }
  };

  /* ==================== 9. 初始化 ==================== */
  function yy_init() {
    yy_renderWhy();
    yy_renderFeatured();
    yy_renderTools();
    yy_fill('yy_med-recent', yy_recent, yy_cardHTML);
    yy_fill('yy_med-release1', yy_release1, yy_rowHTML);
    yy_fill('yy_med-release2', yy_release2, yy_rowHTML);
    yy_fill('yy_med-emotion', yy_emotion, yy_tileHTML);
    yy_fill('yy_med-rest1', yy_rest1, yy_rowHTML);
    yy_fill('yy_med-rest2', yy_rest2, yy_rowHTML);
    yy_fill('yy_med-energy', yy_energy, yy_tileHTML);
    yy_fill('yy_med-albums', yy_albums, yy_albumHTML);
    yy_fill('yy_med-office', yy_office, yy_rowHTML);
    yy_fill('yy_med-study', yy_study, yy_rowHTML);
    yy_fill('yy_med-series', yy_series, yy_cardHTML);
    yy_fill('yy_med-cantonese', yy_cantonese, yy_cardHTML);

    yy_buildDots();
    yy_heroBg.classList.add('yy_med-hero-bg--q1');
    yy_restartQuoteTimer();
    yy_hero.addEventListener('pointerdown', yy_quoteDown);

    yy_buildStars();
    if (!yy_reduceMotion) yy_scheduleMeteor();

    if (!yy_reduceMotion) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-yy-med-scroll]'), function (yy_el) {
        yy_enableScroller(yy_el);
      });
    }

    yy_initReveal();
    yy_initScroll();
    yy_initNav();
    yy_initVisibility();
    yy_initRipple();

    yy_$('yy_med-search').addEventListener('click', function () {
      window.location.href = 'search.html';
    });
    yy_$('yy_med-avatar').addEventListener('click', function () {
      window.location.href = 'user.html';
    });
    document.querySelector('.yy_med-plus-btn').addEventListener('click', function () {
      yy_toast('潮汐 Plus 暂未开放');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.yy_med-link'), function (yy_link) {
      yy_link.addEventListener('click', function () {
        yy_toast('「' + yy_link.textContent.trim() + '」暂未开放');
      });
    });

    console.log('[冥想] 页面初始化完成', {
      引言数: yy_quotes.length,
      星星数: yy_starsWrap.children.length,
      横向滚动区: document.querySelectorAll('[data-yy-med-scroll]').length
    });
  }

  yy_init();
})();
