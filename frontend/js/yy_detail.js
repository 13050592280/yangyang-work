/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  潮汐 App 睡眠故事详情页：
  - 从 URL 读取 id
  - 请求 GET /api/story/:id
  - 动态渲染背景、标题、时长、标签、在线人数、正文、朗读者、解锁按钮
  - 原生 JavaScript，无第三方库
*/
(function () {
  'use strict';

  var yy_api = 'http://localhost:8323/api/story/';
  var yy_params = new URLSearchParams(location.search);
  var yy_id = (yy_params.get('id') || '').trim();

  var yy_app = document.getElementById('yy_detail-app');
  var yy_bg = document.getElementById('yy_detail-bg');
  var yy_title = document.getElementById('yy_detail-title');
  var yy_duration = document.getElementById('yy_detail-duration');
  var yy_tags = document.getElementById('yy_detail-tags');
  var yy_online = document.getElementById('yy_detail-online');
  var yy_intro = document.getElementById('yy_detail-intro');
  var yy_body = document.getElementById('yy_detail-body');
  var yy_readerRow = document.getElementById('yy_detail-reader-row');
  var yy_reader = document.getElementById('yy_detail-reader');
  var yy_readerAvatar = document.getElementById('yy_detail-reader-avatar');
  var yy_action = document.getElementById('yy_detail-action');
  var yy_actionHint = document.getElementById('yy_detail-action-hint');
  var yy_error = document.getElementById('yy_detail-error');
  var yy_actions = document.getElementById('yy_detail-actions');
  var yy_toastEl = document.getElementById('yy_detail-toast');
  var yy_toastTimer = 0;
  var yy_story = null;

  function yy_toast(yy_message) {
    if (!yy_toastEl) return;
    yy_toastEl.textContent = yy_message;
    yy_toastEl.classList.add('is-show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('is-show');
    }, 1800);
  }

  function yy_renderTags(yy_data) {
    yy_tags.innerHTML = '';

    if (yy_data.is_lock) {
      var yy_plus = document.createElement('span');
      yy_plus.className = 'yy_detail-tag yy_detail-tag--plus';
      yy_plus.textContent = 'plus';
      yy_tags.appendChild(yy_plus);
    }

    String(yy_data.tag || '').split('·').forEach(function (yy_part) {
      var yy_text = yy_part.trim();
      if (!yy_text) return;
      var yy_tag = document.createElement('span');
      yy_tag.className = 'yy_detail-tag';
      yy_tag.textContent = yy_text;
      yy_tags.appendChild(yy_tag);
    });
  }

  function yy_renderStory(yy_data) {
    yy_story = yy_data;

    document.title = (yy_data.title || '睡眠故事') + ' · 潮汐';
    yy_bg.style.backgroundImage = 'url("' + (yy_data.cover_img || 'images/scene-forest.jpg') + '")';

    yy_title.textContent = yy_data.title || '睡眠故事';
    yy_duration.textContent = yy_data.duration || '';
    yy_renderTags(yy_data);

    var yy_onlineCount = 28 + ((parseInt(yy_data.id, 10) || 1) * 37) % 120;
    yy_online.textContent = yy_onlineCount + ' 人在这里';

    yy_intro.textContent = yy_data.intro || '';

    yy_body.innerHTML = '';
    String(yy_data.content || '').split(/\n+/).forEach(function (yy_text) {
      var yy_value = yy_text.trim();
      if (!yy_value) return;
      var yy_p = document.createElement('p');
      yy_p.textContent = yy_value;
      yy_body.appendChild(yy_p);
    });

    var yy_readerName = yy_data.reader || '潮汐';
    yy_reader.textContent = yy_readerName;
    yy_readerAvatar.textContent = yy_readerName.charAt(0);

    if (yy_data.is_lock) {
      yy_action.textContent = '解锁内容';
      yy_actionHint.textContent = '解锁后可畅听全部内容 · 演示占位';
    } else {
      yy_action.textContent = '开始聆听';
      yy_actionHint.textContent = '演示内容 · 暂未开放真实播放';
    }

    yy_readerRow.hidden = false;
    yy_actions.hidden = false;
    yy_error.hidden = true;
    yy_app.classList.add('is-ready');
  }

  function yy_showError() {
    document.title = '故事暂时找不到 · 潮汐';
    yy_title.textContent = '故事暂时找不到';
    yy_duration.textContent = '';
    yy_tags.innerHTML = '';
    yy_online.textContent = '';
    yy_intro.textContent = '请返回睡眠页重新选择一则故事。';
    yy_body.innerHTML = '';
    yy_readerRow.hidden = true;
    yy_actions.hidden = true;
    yy_error.hidden = false;
    yy_app.classList.add('is-ready');
  }

  async function yy_loadStory() {
    if (!yy_id) {
      yy_showError();
      return;
    }

    try {
      var yy_res = await fetch(yy_api + encodeURIComponent(yy_id), {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);

      var yy_json = await yy_res.json();
      if (!yy_json || yy_json.code !== 0 || !yy_json.data) {
        throw new Error('接口返回格式异常');
      }

      yy_renderStory(yy_json.data);
    } catch (yy_err) {
      console.error('[故事详情] 加载失败：', yy_err);
      yy_showError();
    }
  }

  function yy_init() {
    document.getElementById('yy_detail-back').addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'sleep.html';
      }
    });

    document.getElementById('yy_detail-like').addEventListener('click', function () {
      yy_toast('收藏功能为演示占位');
    });

    document.getElementById('yy_detail-share').addEventListener('click', function () {
      yy_toast('分享功能为演示占位');
    });

    document.getElementById('yy_detail-overview').addEventListener('click', function () {
      yy_toast('概览功能为演示占位');
    });

    yy_action.addEventListener('click', function () {
      if (!yy_story) {
        yy_toast('故事加载中');
        return;
      }
      yy_toast(yy_story.is_lock ? '解锁功能为演示占位' : '播放功能为演示占位');
    });

    yy_loadStory();
  }

  yy_init();
})();
