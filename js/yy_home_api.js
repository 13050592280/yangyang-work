/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：此刻页内容列表接口接入脚本
  说明：请求 GET /api/home/list，按 type 动态渲染「高效休息术 / 深度修复身心 / 更专注，更高效」卡片
        - 接口失败时保留页面原有静态卡片，不影响布局与上拉手势
        - 渲染使用淡入过渡，并移除加载提示
*/
(function () {
  'use strict';

  var YY_API = window.YY_API('/api/home/list');

  function yy_esc(yy_text) {
    return String(yy_text == null ? '' : yy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 单张卡片：复用原有 .yy_media 结构与样式 */
  function yy_cardHTML(yy_item) {
    var yy_meta = [yy_item.duration, yy_item.sub_title].filter(Boolean).join(' · ');
    return '<article class="yy_media yy_home-fade">' +
      '<img src="' + yy_esc(yy_item.cover_img) + '" alt="' + yy_esc(yy_item.title) + '" loading="lazy">' +
      '<h3>' + yy_esc(yy_item.title) + '</h3>' +
      '<p>' + yy_esc(yy_meta) + '</p>' +
      '</article>';
  }

  /* 依次淡入，形成轻微交错动画 */
  function yy_fadeIn(yy_box) {
    Array.prototype.forEach.call(yy_box.children, function (yy_el, yy_i) {
      yy_el.style.transitionDelay = (yy_i * 60) + 'ms';
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          yy_el.classList.add('is-in');
        });
      });
    });
  }

  function yy_render(yy_list) {
    var yy_groups = { rest: [], repair: [], focus: [] };
    yy_list.forEach(function (yy_item) {
      var yy_type = yy_item.type;
      if (yy_groups[yy_type]) yy_groups[yy_type].push(yy_item);
    });

    Object.keys(yy_groups).forEach(function (yy_type) {
      var yy_box = document.querySelector('.yy_row[data-home-type="' + yy_type + '"]');
      if (!yy_box || !yy_groups[yy_type].length) return;
      yy_box.innerHTML = yy_groups[yy_type].map(yy_cardHTML).join('');
      yy_fadeIn(yy_box);
    });
  }

  function yy_hideLoading() {
    var yy_loading = document.getElementById('yy_home-loading');
    if (yy_loading && yy_loading.parentNode) yy_loading.parentNode.removeChild(yy_loading);
  }

  function yy_start() {
    if (typeof window.fetch !== 'function') {
      console.error('[此刻] 当前浏览器不支持 fetch，保留静态卡片');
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
      if (!yy_json || yy_json.code !== 0 || !Array.isArray(yy_json.data)) {
        throw new Error('接口返回格式异常');
      }
      yy_render(yy_json.data);
      console.log('[此刻] 列表接口渲染完成：' + yy_json.data.length + ' 条');
    }).catch(function (yy_err) {
      window.clearTimeout(yy_timer);
      console.error('[此刻] 列表接口请求失败，保留静态卡片：', yy_err);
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
