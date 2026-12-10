/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：睡眠页内容列表接口接入脚本
  说明：请求 GET /api/sleep/list，动态渲染睡眠工具、最近 / 收藏、小憩一下、快速入睡
        - 轮播故事由 yy_sleep.js 请求同接口渲染，本脚本只负责内容列表
        - 接口失败时保留原有静态列表
        - 渲染完成后重新绑定卡片点击，并移除加载提示
*/
(function () {
  'use strict';

  var YY_API = window.YY_API('/api/sleep/list');

  function yy_esc(yy_text) {
    return String(yy_text == null ? '' : yy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yy_fill(yy_id, yy_html) {
    var yy_box = document.getElementById(yy_id);
    if (!yy_box) return;
    yy_box.innerHTML = yy_html;
    Array.prototype.forEach.call(yy_box.children, function (yy_el, yy_i) {
      yy_el.style.transitionDelay = (yy_i * 50) + 'ms';
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          yy_el.classList.add('is-in');
        });
      });
    });
  }

  /* 睡眠工具图标 */
  function yy_toolIcon(yy_kind) {
    if (yy_kind === 'moon') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.4A8.3 8.3 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/></svg>';
    }
    if (yy_kind === 'wave') {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 12h4l2-4 3 8 2-5 2 3h5"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.4"/><path d="M4 19h16"/></svg>';
  }

  function yy_toolHTML(yy_item) {
    return '<button class="yy_sleep-tool yy_sleep-tool--' + yy_esc(yy_item.color || 'blue') + ' yy_sleep-fade" type="button">' +
      '<span class="yy_sleep-tool-icon">' + yy_toolIcon(yy_item.icon) + '</span>' +
      '<span class="yy_sleep-tool-label">' + yy_esc(yy_item.title) + '</span>' +
      '</button>';
  }

  function yy_soundHTML(yy_item) {
    var yy_free = yy_item.tag ? '<span class="yy_sleep-free">' + yy_esc(yy_item.tag) + '</span>' : '';
    return '<article class="yy_sleep-sound yy_sleep-fade">' +
      '<div class="yy_sleep-cover">' +
      '<img src="' + yy_esc(yy_item.cover_img) + '" alt="' + yy_esc(yy_item.title) + '">' +
      yy_free + '</div>' +
      '<h3>' + yy_esc(yy_item.title) + '</h3>' +
      '<p>' + yy_esc(yy_item.sub_title || '声音场景') + '</p>' +
      '</article>';
  }

  function yy_metaText(yy_item) {
    return [yy_item.duration, yy_item.sub_title].filter(Boolean).join(' · ');
  }

  function yy_mediaHTML(yy_item) {
    return '<article class="yy_sleep-media yy_sleep-fade">' +
      '<img src="' + yy_esc(yy_item.cover_img) + '" alt="' + yy_esc(yy_item.title) + '">' +
      '<h3>' + yy_esc(yy_item.title) + '</h3>' +
      '<p>' + yy_esc(yy_metaText(yy_item)) + '</p>' +
      '</article>';
  }

  function yy_gridHTML(yy_item) {
    return '<article class="yy_sleep-grid-card yy_sleep-fade">' +
      '<img src="' + yy_esc(yy_item.cover_img) + '" alt="' + yy_esc(yy_item.title) + '">' +
      '<h3>' + yy_esc(yy_item.title) + '</h3>' +
      '<p>' + yy_esc(yy_metaText(yy_item)) + '</p>' +
      '</article>';
  }

  function yy_render(yy_data) {
    if (!yy_data) return;
    if (Array.isArray(yy_data.tools) && yy_data.tools.length) {
      yy_fill('yy_sleep-tools', yy_data.tools.map(yy_toolHTML).join(''));
    }
    if (Array.isArray(yy_data.recent) && yy_data.recent.length) {
      yy_fill('yy_sleep-recent', yy_data.recent.map(yy_soundHTML).join(''));
    }
    if (Array.isArray(yy_data.fav) && yy_data.fav.length) {
      yy_fill('yy_sleep-fav', yy_data.fav.map(yy_soundHTML).join(''));
    }
    if (Array.isArray(yy_data.nap) && yy_data.nap.length) {
      yy_fill('yy_sleep-nap', yy_data.nap.map(yy_mediaHTML).join(''));
    }
    if (Array.isArray(yy_data.quick) && yy_data.quick.length) {
      yy_fill('yy_sleep-quick', yy_data.quick.map(yy_gridHTML).join(''));
    }
  }

  function yy_hideLoading() {
    var yy_loading = document.getElementById('yy_sleep-loading');
    if (yy_loading && yy_loading.parentNode) yy_loading.parentNode.removeChild(yy_loading);
  }

  function yy_start() {
    if (typeof window.fetch !== 'function') {
      console.error('[睡眠] 当前浏览器不支持 fetch，保留静态列表');
      yy_hideLoading();
      return;
    }

    var yy_ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var yy_timer = window.setTimeout(function () {
      if (yy_ctrl) yy_ctrl.abort();
    }, 5000);

    window.fetch(YY_API, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: yy_ctrl ? yy_ctrl.signal : undefined
    }).then(function (yy_res) {
      window.clearTimeout(yy_timer);
      if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);
      return yy_res.json();
    }).then(function (yy_json) {
      if (!yy_json || yy_json.code !== 0 || !yy_json.data) {
        throw new Error('接口返回格式异常');
      }
      yy_render(yy_json.data);
      if (typeof window.yy_sleep_rebindCards === 'function') {
        window.yy_sleep_rebindCards();
      }
      console.log('[睡眠] 内容列表渲染完成');
    }).catch(function (yy_err) {
      window.clearTimeout(yy_timer);
      console.error('[睡眠] 内容列表接口请求失败，保留静态列表：', yy_err);
    }).then(function () {
      yy_hideLoading();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_start);
  } else {
    yy_start();
  }
})();
