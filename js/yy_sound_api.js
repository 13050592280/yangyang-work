/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：声音页内容列表接口接入脚本
  说明：请求 GET /api/sound/list，渲染最近 / 收藏切换列表与「最受欢迎」场景
        - 通过 yy_sound.js 暴露的 window.yy_sound_applyLists 复用原有渲染逻辑
        - 接口失败时保留页面原有静态列表，并移除加载提示
*/
(function () {
  'use strict';

  var YY_API = window.YY_API('/api/sound/list');

  function yy_hideLoading() {
    var yy_loading = document.getElementById('yy_snd-loading');
    if (yy_loading && yy_loading.parentNode) yy_loading.parentNode.removeChild(yy_loading);
  }

  function yy_start() {
    if (typeof window.fetch !== 'function') {
      console.error('[声音] 当前浏览器不支持 fetch，保留静态列表');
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
      if (typeof window.yy_sound_applyLists === 'function') {
        window.yy_sound_applyLists(yy_json.data);
      }
      console.log('[声音] 列表接口渲染完成');
    }).catch(function (yy_err) {
      window.clearTimeout(yy_timer);
      console.error('[声音] 列表接口请求失败，保留静态列表：', yy_err);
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
