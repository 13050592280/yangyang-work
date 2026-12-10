/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  仿潮汐 App「声音」页内容模块接口接入脚本
  - 只负责 GET http://localhost:8323/api/sound/modules 的请求、渲染与失败兜底
  - 不修改头图轮播、粒子背景、分类胶囊、底部导航、迷你播放条与 SPA 路由
  - 渲染时复用声音页现有 class 与 DOM 层级，不重写布局
  - 渲染完成后调用 yy_sound.js 暴露的 yy_sound_rebindModules() 重新绑定手势
*/
(function () {
  'use strict';

  var YY_API_URL = 'http://localhost:8323/api/sound/modules';
  var YY_MORE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  /* ==================== 通用工具 ==================== */

  function yy_esc(yy_text) {
    return String(yy_text == null ? '' : yy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yy_badgeHTML(yy_badge) {
    if (!yy_badge) return '';
    var yy_cls = yy_badge === '免费' ? ' yy_snd-badge--free' : ' yy_snd-badge--trial';
    return '<span class="yy_snd-badge' + yy_cls + '">' + yy_esc(yy_badge) + '</span>';
  }

  /* ==================== 本地兜底数据 ==================== */
  /* 与后端 mock 数据保持一致；接口失败或 8323 未启动时使用 */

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

  function yy_module(yy_id, yy_title, yy_showMore, yy_layout, yy_rows) {
    return {
      id: yy_id,
      title: yy_title,
      showMore: !!yy_showMore,
      layout: yy_layout,
      list: yy_cards(yy_id, yy_rows)
    };
  }

  var YY_FALLBACK = [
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

  /* ==================== 渲染函数（复用现有 class） ==================== */

  function yy_cardHTML(yy_item) {
    var yy_cover = yy_item.cover
      ? '<img src="' + yy_esc(yy_item.cover) + '" alt="' + yy_esc(yy_item.name) + '" loading="lazy">'
      : '';
    return '<article class="yy_snd-card">' +
      '<div class="yy_snd-card-cover">' + yy_cover + yy_badgeHTML(yy_item.badge) + '</div>' +
      '<p class="yy_snd-card-name">' + yy_esc(yy_item.name) + '</p>' +
      '<p class="yy_snd-card-sub">' + yy_esc(yy_item.desc || '声音场景') + '</p>' +
      '</article>';
  }

  function yy_limitCardHTML(yy_item) {
    var yy_media = yy_item.cover
      ? '<img src="' + yy_esc(yy_item.cover) + '" alt="' + yy_esc(yy_item.name) + '">'
      : '<div style="aspect-ratio:5/4;background:#1c3138"></div>';
    return '<article class="yy_snd-limit-card">' +
      yy_media +
      '<span class="yy_snd-card-shade"></span>' +
      yy_badgeHTML(yy_item.badge) +
      '<div class="yy_snd-limit-body">' +
      '<h3>' + yy_esc(yy_item.name) + '</h3>' +
      '<p>' + yy_esc(yy_item.desc) + '</p>' +
      '</div>' +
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

  function yy_exploreCardHTML(yy_item, yy_index) {
    var yy_variants = ['mint', 'sky', 'sand'];
    var yy_icons = ['mix', 'wave', 'flask'];
    var yy_variant = yy_variants[yy_index % yy_variants.length];
    var yy_icon = yy_icons[yy_index % yy_icons.length];
    return '<article class="yy_snd-explore-card yy_snd-explore-card--' + yy_variant + '">' +
      yy_exploreIcon(yy_icon) +
      '<div><span>' + yy_esc(yy_item.name) + '</span><small>' + yy_esc(yy_item.desc) + '</small></div>' +
      '</article>';
  }

  /* 替换横滑容器：保留 section 与 reveal 状态，只重建 scroller / track */
  function yy_replaceScroller(yy_section, yy_trackId, yy_html) {
    if (!yy_section) return;
    var yy_old = yy_section.querySelector('.yy_snd-scroller');
    if (!yy_old) return;
    var yy_new = document.createElement('div');
    yy_new.className = 'yy_snd-scroller';
    yy_new.setAttribute('data-yy-scroll', '');
    yy_new.innerHTML = '<div class="yy_snd-track" id="' + yy_trackId + '">' + yy_html + '</div>';
    yy_old.parentNode.replaceChild(yy_new, yy_old);
  }

  function yy_setHead(yy_section, yy_title, yy_showMore) {
    if (!yy_section) return;
    var yy_h2 = yy_section.querySelector('.yy_snd-head h2');
    if (yy_h2 && yy_title) yy_h2.textContent = yy_title;
    var yy_more = yy_section.querySelector('.yy_snd-more');
    if (yy_more) yy_more.style.display = yy_showMore ? '' : 'none';
  }

  function yy_renderLimit(yy_mod) {
    var yy_sec = document.querySelector('.yy_snd-limit');
    if (!yy_sec) return;
    var yy_eyebrow = yy_sec.querySelector('.yy_snd-eyebrow');
    var yy_title = yy_sec.querySelector('.yy_snd-limit-title');
    var yy_first = (yy_mod.list || [])[0];
    if (yy_eyebrow && yy_mod.title) yy_eyebrow.textContent = yy_mod.title;
    if (yy_title && yy_first) yy_title.textContent = yy_first.name;

    var yy_html = (yy_mod.list || []).map(yy_limitCardHTML).join('');
    yy_replaceScroller(yy_sec, 'yy_snd-limit', yy_html);
  }

  function yy_renderExplore(yy_mod) {
    var yy_track = document.getElementById('yy_snd-explore');
    if (!yy_track) return;
    var yy_sec = yy_track.closest('.yy_snd-sec');
    yy_setHead(yy_sec, yy_mod.title, yy_mod.showMore);

    var yy_html = (yy_mod.list || []).map(function (yy_item, yy_index) {
      return yy_exploreCardHTML(yy_item, yy_index);
    }).join('');
    yy_replaceScroller(yy_sec, 'yy_snd-explore', yy_html);
  }

  function yy_renderHorizontal(yy_modules) {
    var yy_box = document.getElementById('yy_snd-modules');
    if (!yy_box) return;

    var yy_html = (yy_modules || []).map(function (yy_mod) {
      var yy_cardsHTML = (yy_mod.list || []).map(yy_cardHTML).join('');
      var yy_more = yy_mod.showMore
        ? '<button class="yy_snd-more" type="button" aria-label="查看更多">' + YY_MORE_SVG + '</button>'
        : '';
      return '<section class="yy_snd-sec yy_snd-module yy_snd-reveal">' +
        '<div class="yy_snd-head"><h2>' + yy_esc(yy_mod.title) + '</h2>' + yy_more + '</div>' +
        '<div class="yy_snd-scroller" data-yy-scroll><div class="yy_snd-track">' + yy_cardsHTML + '</div></div>' +
        '</section>';
    }).join('');

    yy_box.innerHTML = yy_html;
  }

  function yy_renderScience(yy_mod) {
    var yy_box = document.querySelector('.yy_snd-science');
    if (!yy_box) return;
    var yy_sec = yy_box.closest('.yy_snd-sec');
    yy_setHead(yy_sec, yy_mod.title, yy_mod.showMore);

    var yy_item = (yy_mod.list || [])[0];
    if (!yy_item) return;
    var yy_h3 = yy_box.querySelector('.yy_snd-science-body h3');
    var yy_p = yy_box.querySelector('.yy_snd-science-body p');
    if (yy_h3) yy_h3.textContent = yy_item.name;
    if (yy_p) yy_p.textContent = yy_item.desc;
  }

  function yy_renderPlus(yy_mod) {
    var yy_box = document.querySelector('.yy_snd-plus');
    if (!yy_box) return;
    var yy_item = (yy_mod.list || [])[0];
    if (!yy_item) return;

    var yy_h3 = yy_box.querySelector('h3');
    var yy_lead = yy_box.querySelector('.yy_snd-plus-lead');
    var yy_desc = yy_box.querySelector('.yy_snd-plus-desc');
    var yy_btn = yy_box.querySelector('.yy_snd-plus-btn');
    if (yy_h3) yy_h3.textContent = yy_mod.title;
    if (yy_lead) yy_lead.textContent = yy_item.name;
    if (yy_desc) yy_desc.textContent = yy_item.desc;
    if (yy_btn) yy_btn.textContent = yy_item.badge || '了解详情';
  }

  function yy_renderLinks(yy_mod) {
    var yy_box = document.querySelector('.yy_snd-links');
    if (!yy_box) return;
    var yy_sec = yy_box.closest('.yy_snd-sec');
    yy_setHead(yy_sec, yy_mod.title, yy_mod.showMore);

    var yy_html = (yy_mod.list || []).map(function (yy_item) {
      var yy_href = '#';
      var yy_attrs = ' data-yy-demo';
      if (yy_item.linkType === 'meditation') {
        yy_href = 'meditation.html';
        yy_attrs = ' data-yy-route';
      } else if (yy_item.linkType === 'sleep') {
        yy_href = 'sleep.html';
        yy_attrs = ' data-yy-route';
      }
      return '<a class="yy_snd-link" href="' + yy_href + '"' + yy_attrs + '>' +
        yy_esc(yy_item.name) +
        '<span class="yy_snd-arrow" aria-hidden="true">›</span>' +
        '</a>';
    }).join('');

    yy_box.innerHTML = yy_html;
  }

  /* 按接口顺序分发到原有容器 */
  function yy_renderModules(yy_modules) {
    var yy_list = Array.isArray(yy_modules) ? yy_modules : [];
    var yy_horizontal = [];

    for (var yy_i = 0; yy_i < yy_list.length; yy_i++) {
      var yy_mod = yy_list[yy_i];
      if (!yy_mod || !yy_mod.id) continue;

      if (yy_mod.id === 'limit') { yy_renderLimit(yy_mod); continue; }
      if (yy_mod.id === 'explore') { yy_renderExplore(yy_mod); continue; }
      if (yy_mod.id === 'science') { yy_renderScience(yy_mod); continue; }
      if (yy_mod.id === 'plus') { yy_renderPlus(yy_mod); continue; }
      if (yy_mod.id === 'more') { yy_renderLinks(yy_mod); continue; }
      if (yy_mod.layout === 'horizontal') yy_horizontal.push(yy_mod);
    }

    yy_renderHorizontal(yy_horizontal);
  }

  /* ==================== 请求接口 ==================== */

  function yy_fetchModules() {
    if (typeof window.fetch !== 'function') {
      console.error('[声音] 当前浏览器不支持 fetch，使用本地兜底数据');
      return Promise.resolve(null);
    }

    var yy_ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var yy_timer = window.setTimeout(function () {
      if (yy_ctrl) yy_ctrl.abort();
    }, 4000);

    return window.fetch(YY_API_URL, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: yy_ctrl ? yy_ctrl.signal : undefined
    }).then(function (yy_res) {
      window.clearTimeout(yy_timer);
      if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);
      return yy_res.json();
    }).then(function (yy_json) {
      if (!yy_json || yy_json.code !== 0 || !Array.isArray(yy_json.data)) {
        throw new Error('接口返回格式异常');
      }
      return yy_json.data;
    }).catch(function (yy_err) {
      window.clearTimeout(yy_timer);
      console.error('[声音] 内容模块接口请求失败，已使用本地兜底数据：', yy_err);
      return null;
    });
  }

  /* ==================== 初始化 ==================== */

  function yy_start() {
    yy_fetchModules().then(function (yy_apiModules) {
      var yy_useApi = Array.isArray(yy_apiModules) && yy_apiModules.length > 0;
      var yy_list = yy_useApi ? yy_apiModules : YY_FALLBACK;

      try {
        yy_renderModules(yy_list);
      } catch (yy_err) {
        console.error('[声音] 接口数据渲染失败，回退本地兜底数据：', yy_err);
        yy_useApi = false;
        yy_list = YY_FALLBACK;
        try {
          yy_renderModules(yy_list);
        } catch (yy_fallbackErr) {
          console.error('[声音] 本地兜底数据渲染失败：', yy_fallbackErr);
        }
      }

      // 渲染完成后再绑定原有横向手势与滚动入场
      if (typeof window.yy_sound_rebindModules === 'function') {
        try {
          window.yy_sound_rebindModules();
        } catch (yy_rebindErr) {
          console.error('[声音] 重新绑定交互失败：', yy_rebindErr);
        }
      }

      console.log('[声音] 内容模块渲染完成：' + yy_list.length + ' 个模块，来源：' + (yy_useApi ? '接口' : '本地兜底'));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_start);
  } else {
    yy_start();
  }
})();
