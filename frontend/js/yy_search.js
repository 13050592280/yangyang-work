/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  潮汐 App 公共搜索页脚本：
  - 读取地址栏 keyword 参数
  - 请求 GET /api/sounds/search?keyword=...
  - 渲染结果；保留输入框，可重新输入关键词再次搜索
  - 全程原生 JavaScript，无第三方库
*/
(function () {
  'use strict';

  var yy_searchApi = 'http://localhost:8323/api/sounds/search';
  var yy_resultsEl = document.getElementById('yy_search-results');
  var yy_metaEl = document.getElementById('yy_search-meta');
  var yy_emptyEl = document.getElementById('yy_search-empty');
  var yy_inputEl = document.getElementById('yy_search-input');
  var yy_formEl = document.getElementById('yy_search-form');
  var yy_backEl = document.getElementById('yy_search-back');
  var yy_requestSeq = 0;

  function yy_escapeHtml(yy_value) {
    return String(yy_value == null ? '' : yy_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yy_typeClass(yy_type) {
    if (yy_type === '冥想') return 'meditation';
    if (yy_type === '睡眠') return 'sleep';
    return 'sound';
  }

  function yy_renderResults(yy_rows, yy_keyword) {
    yy_metaEl.classList.remove('is-error');

    if (!yy_rows.length) {
      yy_resultsEl.innerHTML = '';
      yy_emptyEl.hidden = false;
      yy_metaEl.textContent = yy_keyword
        ? '没有找到“' + yy_keyword + '”相关的内容'
        : '暂无可见内容';
      return;
    }

    yy_emptyEl.hidden = true;
    yy_metaEl.textContent = yy_keyword
      ? '找到 ' + yy_rows.length + ' 条与“' + yy_keyword + '”相关的内容'
      : '全部内容 · ' + yy_rows.length + ' 条';

    yy_resultsEl.innerHTML = yy_rows.map(function (yy_item) {
      var yy_cover = yy_item.cover_img
        ? '<img src="' + yy_escapeHtml(yy_item.cover_img) + '" alt="' + yy_escapeHtml(yy_item.title) + '" loading="lazy">'
        : '<span class="yy_search-cover-fallback">' + yy_escapeHtml((yy_item.title || '声').charAt(0)) + '</span>';

      return '<article class="yy_search-card">' +
        '<div class="yy_search-cover">' + yy_cover + '</div>' +
        '<div class="yy_search-card-body">' +
        '<div class="yy_search-card-top">' +
        '<h2 class="yy_search-card-title">' + yy_escapeHtml(yy_item.title) + '</h2>' +
        '<span class="yy_search-type yy_search-type--' + yy_typeClass(yy_item.type) + '">' +
        yy_escapeHtml(yy_item.type) +
        '</span>' +
        '</div>' +
        '<p class="yy_search-card-desc">' + yy_escapeHtml(yy_item.desc || '') + '</p>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  function yy_setLoading(yy_keyword) {
    yy_metaEl.classList.remove('is-error');
    yy_emptyEl.hidden = true;
    yy_metaEl.textContent = yy_keyword
      ? '正在搜索“' + yy_keyword + '”…'
      : '正在加载全部内容…';
    yy_resultsEl.innerHTML =
      '<div class="yy_search-skeleton"></div>' +
      '<div class="yy_search-skeleton"></div>' +
      '<div class="yy_search-skeleton"></div>';
  }

  function yy_syncUrl(yy_keyword) {
    try {
      var yy_next = yy_keyword
        ? '?keyword=' + encodeURIComponent(yy_keyword)
        : location.pathname;
      history.replaceState(null, '', yy_next);
    } catch (yy_err) {
      // 某些本地预览环境不允许修改地址栏，忽略即可
    }
  }

  async function yy_search(yy_keyword) {
    var yy_seq = ++yy_requestSeq;
    yy_syncUrl(yy_keyword);
    yy_setLoading(yy_keyword);

    try {
      var yy_res = await fetch(yy_searchApi + '?keyword=' + encodeURIComponent(yy_keyword), {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);

      var yy_json = await yy_res.json();
      if (!yy_json || yy_json.code !== 0 || !Array.isArray(yy_json.data)) {
        throw new Error('接口返回格式异常');
      }

      // 快速连续搜索时，只让最后一次请求渲染结果
      if (yy_seq !== yy_requestSeq) return;
      yy_renderResults(yy_json.data, yy_keyword);
    } catch (yy_err) {
      if (yy_seq !== yy_requestSeq) return;
      console.error('[搜索] 请求失败：', yy_err);
      yy_resultsEl.innerHTML = '';
      yy_emptyEl.hidden = true;
      yy_metaEl.textContent = '搜索失败，请确认后端 8323 已启动';
      yy_metaEl.classList.add('is-error');
    }
  }

  function yy_init() {
    var yy_params = new URLSearchParams(location.search);
    var yy_keyword = (yy_params.get('keyword') || '').trim();
    yy_inputEl.value = yy_keyword;

    yy_formEl.addEventListener('submit', function (yy_event) {
      yy_event.preventDefault();
      var yy_value = yy_inputEl.value.trim();
      yy_search(yy_value);
      yy_inputEl.blur();
    });

    // 点击搜索框自带的清除按钮时，回到全部内容
    yy_inputEl.addEventListener('search', function () {
      yy_search(yy_inputEl.value.trim());
    });

    yy_backEl.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'index.html';
      }
    });

    yy_search(yy_keyword);
  }

  yy_init();
})();
