/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  文件：后台接口测试页脚本
  说明：预设公开接口与后台管理接口，支持自定义路径、Query、JSON 请求体，
        自动携带管理员 Token，展示 HTTP 状态、耗时、响应大小与格式化 JSON。
*/
(function () {
  'use strict';

  var yy_presets = [
    { group: '公开接口', name: '此刻页列表', method: 'GET', path: '/api/home/list', query: '', body: '' },
    { group: '公开接口', name: '睡眠页列表', method: 'GET', path: '/api/sleep/list', query: '', body: '' },
    { group: '公开接口', name: '冥想页列表', method: 'GET', path: '/api/med/list', query: '', body: '' },
    { group: '公开接口', name: '声音页列表', method: 'GET', path: '/api/sound/list', query: '', body: '' },
    { group: '公开接口', name: '声音内容模块', method: 'GET', path: '/api/sound/modules', query: '', body: '' },
    { group: '公开接口', name: '故事列表', method: 'GET', path: '/api/story/list', query: '', body: '' },
    { group: '公开接口', name: '故事详情', method: 'GET', path: '/api/story/1', query: '', body: '' },
    { group: '公开接口', name: '搜索声音', method: 'GET', path: '/api/sounds/search', query: 'keyword=雨', body: '' },
    {
      group: '公开接口', name: '用户登录', method: 'POST', path: '/api/user/login', query: '',
      body: '{\n  "username": "杨阳",\n  "password": "123456"\n}'
    },
    {
      group: '公开接口', name: 'AI 睡前推荐', method: 'POST', path: '/api/llm/recommend', query: '',
      body: '{\n  "user_input": "我有点焦虑，躺在床上睡不着"\n}'
    },

    { group: '后台管理', name: '管理员资料', method: 'GET', path: '/api/admin/profile', query: '', body: '' },
    { group: '后台管理', name: '仪表盘统计', method: 'GET', path: '/api/admin/dashboard', query: '', body: '' },
    {
      group: '后台管理', name: '管理员登录（editor 演示）', method: 'POST', path: '/api/admin/login', query: '',
      body: '{\n  "username": "analyst",\n  "password": "admin123"\n}'
    },
    { group: '后台管理', name: '故事列表', method: 'GET', path: '/api/admin/story', query: 'page=1&page_size=8', body: '' },
    {
      group: '后台管理', name: '新增故事', method: 'POST', path: '/api/admin/story', query: '',
      body: '{\n  "title": "接口测试故事",\n  "cover_img": "images/scene-night.jpg",\n  "duration": "10 分钟",\n  "tag": "测试",\n  "intro": "接口测试简介",\n  "content": "接口测试正文",\n  "reader": "测试员",\n  "is_lock": 0,\n  "sort": 99,\n  "is_show": 1\n}'
    },
    {
      group: '后台管理', name: '修改故事（ID 999）', method: 'PUT', path: '/api/admin/story/999', query: '',
      body: '{\n  "title": "接口测试故事-已修改",\n  "cover_img": "images/scene-night.jpg",\n  "duration": "12 分钟",\n  "tag": "测试",\n  "intro": "接口测试简介",\n  "content": "接口测试正文",\n  "reader": "测试员",\n  "is_lock": 0,\n  "sort": 99,\n  "is_show": 1\n}'
    },
    { group: '后台管理', name: '删除故事（ID 999）', method: 'DELETE', path: '/api/admin/story/999', query: '', body: '' },

    { group: '后台管理', name: '冥想内容列表', method: 'GET', path: '/api/admin/med', query: 'page=1&page_size=8', body: '' },
    {
      group: '后台管理', name: '新增冥想内容', method: 'POST', path: '/api/admin/med', query: '',
      body: '{\n  "section": "category",\n  "title": "接口测试分类",\n  "sub_title": "接口测试副标题",\n  "color": "beige",\n  "quote_text": "",\n  "author": "",\n  "avatar_class": "",\n  "sort": 99,\n  "is_show": 1\n}'
    },
    {
      group: '后台管理', name: '修改冥想内容（ID 999）', method: 'PUT', path: '/api/admin/med/999', query: '',
      body: '{\n  "section": "category",\n  "title": "接口测试分类-已修改",\n  "sub_title": "接口测试副标题",\n  "color": "green",\n  "quote_text": "",\n  "author": "",\n  "avatar_class": "",\n  "sort": 99,\n  "is_show": 1\n}'
    },
    { group: '后台管理', name: '删除冥想内容（ID 999）', method: 'DELETE', path: '/api/admin/med/999', query: '', body: '' },

    { group: '后台管理', name: '声音场景列表', method: 'GET', path: '/api/admin/sound', query: 'page=1&page_size=8', body: '' },
    {
      group: '后台管理', name: '新增声音场景', method: 'POST', path: '/api/admin/sound', query: '',
      body: '{\n  "section": "recent",\n  "title": "接口测试声音",\n  "cover_img": "images/scene-rain.jpg",\n  "label": "声音场景",\n  "is_free": 1,\n  "is_vip": 0,\n  "sort": 99,\n  "is_show": 1\n}'
    },
    {
      group: '后台管理', name: '修改声音场景（ID 999）', method: 'PUT', path: '/api/admin/sound/999', query: '',
      body: '{\n  "section": "recent",\n  "title": "接口测试声音-已修改",\n  "cover_img": "images/scene-rain.jpg",\n  "label": "声音场景",\n  "is_free": 1,\n  "is_vip": 0,\n  "sort": 99,\n  "is_show": 1\n}'
    },
    { group: '后台管理', name: '删除声音场景（ID 999）', method: 'DELETE', path: '/api/admin/sound/999', query: '', body: '' },

    { group: '后台管理', name: '此刻页卡片列表', method: 'GET', path: '/api/admin/home', query: 'page=1&page_size=8', body: '' },
    {
      group: '后台管理', name: '新增此刻页卡片', method: 'POST', path: '/api/admin/home', query: '',
      body: '{\n  "title": "接口测试卡片",\n  "sub_title": "轻休息",\n  "cover_img": "images/scene-ocean.jpg",\n  "tag": "测试",\n  "duration": "10 分钟",\n  "type": "rest",\n  "sort": 99,\n  "is_show": 1\n}'
    },
    {
      group: '后台管理', name: '修改此刻页卡片（ID 999）', method: 'PUT', path: '/api/admin/home/999', query: '',
      body: '{\n  "title": "接口测试卡片-已修改",\n  "sub_title": "轻休息",\n  "cover_img": "images/scene-ocean.jpg",\n  "tag": "测试",\n  "duration": "12 分钟",\n  "type": "rest",\n  "sort": 99,\n  "is_show": 1\n}'
    },
    { group: '后台管理', name: '删除此刻页卡片（ID 999）', method: 'DELETE', path: '/api/admin/home/999', query: '', body: '' }
  ];

  var yy_el = {
    user: document.getElementById('yy_admin-user-name'),
    preset: document.getElementById('yy_admin-test-preset'),
    method: document.getElementById('yy_admin-test-method'),
    path: document.getElementById('yy_admin-test-path'),
    query: document.getElementById('yy_admin-test-query'),
    bodyWrap: document.getElementById('yy_admin-test-body-wrap'),
    body: document.getElementById('yy_admin-test-body'),
    token: document.getElementById('yy_admin-test-token'),
    send: document.getElementById('yy_admin-test-send'),
    reset: document.getElementById('yy_admin-test-reset'),
    clear: document.getElementById('yy_admin-test-clear'),
    status: document.getElementById('yy_admin-test-status'),
    time: document.getElementById('yy_admin-test-time'),
    size: document.getElementById('yy_admin-test-size'),
    response: document.getElementById('yy_admin-test-response')
  };

  function yy_esc(yy_text) {
    return window.YY_ADMIN.esc(yy_text);
  }

  function yy_buildPresets() {
    var yy_groups = {};
    yy_presets.forEach(function (yy_item, yy_index) {
      if (!yy_groups[yy_item.group]) yy_groups[yy_item.group] = [];
      yy_groups[yy_item.group].push({ item: yy_item, index: yy_index });
    });

    var yy_html = '';
    Object.keys(yy_groups).forEach(function (yy_group) {
      yy_html += '<optgroup label="' + yy_esc(yy_group) + '">';
      yy_groups[yy_group].forEach(function (yy_entry) {
        yy_html += '<option value="' + yy_entry.index + '">' + yy_esc(yy_entry.item.name) + '</option>';
      });
      yy_html += '</optgroup>';
    });
    yy_el.preset.innerHTML = yy_html;
  }

  function yy_syncBodyState() {
    var yy_noBody = yy_el.method.value === 'GET' || yy_el.method.value === 'DELETE';
    yy_el.body.disabled = yy_noBody;
    yy_el.bodyWrap.style.opacity = yy_noBody ? '0.55' : '1';
  }

  function yy_applyPreset(yy_index) {
    var yy_item = yy_presets[yy_index];
    if (!yy_item) return;
    yy_el.method.value = yy_item.method;
    yy_el.path.value = yy_item.path;
    yy_el.query.value = yy_item.query || '';
    yy_el.body.value = yy_item.body || '';
    yy_syncBodyState();
  }

  function yy_setStatus(yy_kind, yy_text) {
    yy_el.status.className = 'yy_admin-status' + (yy_kind ? ' yy_admin-status--' + yy_kind : '');
    yy_el.status.textContent = yy_text;
  }

  function yy_clearResponse() {
    yy_setStatus('', '未请求');
    yy_el.time.textContent = '等待发送';
    yy_el.size.textContent = '';
    yy_el.response.textContent = '点击「发送请求」查看接口返回。';
  }

  async function yy_send() {
    var yy_method = yy_el.method.value;
    var yy_path = yy_el.path.value.trim();
    var yy_query = yy_el.query.value.trim();

    if (!yy_path) {
      window.YY_ADMIN.toast('请填写请求路径');
      yy_el.path.focus();
      return;
    }

    if (yy_method !== 'GET') {
      var yy_ok = window.confirm('该请求可能真实写入或修改数据库，确定继续发送吗？');
      if (!yy_ok) return;
    }

    var yy_payload = null;
    if (yy_method === 'POST' || yy_method === 'PUT') {
      var yy_bodyText = yy_el.body.value.trim();
      if (yy_bodyText) {
        try {
          yy_payload = JSON.parse(yy_bodyText);
        } catch (yy_parseErr) {
          window.YY_ADMIN.toast('请求体不是合法的 JSON');
          yy_el.body.focus();
          return;
        }
      }
    }

    var yy_url = window.YY_API(yy_path);
    if (yy_query) {
      yy_url += (yy_path.indexOf('?') >= 0 ? '&' : '?') + yy_query;
    }

    var yy_headers = { 'Accept': 'application/json' };
    if (yy_el.token.checked && window.YY_ADMIN.token()) {
      yy_headers['Authorization'] = 'Bearer ' + window.YY_ADMIN.token();
    }
    if (yy_payload !== null) {
      yy_headers['Content-Type'] = 'application/json; charset=utf-8';
    }

    yy_el.send.disabled = true;
    yy_el.send.textContent = '请求中…';
    yy_setStatus('loading', '请求中…');
    yy_el.time.textContent = '正在等待响应';
    yy_el.size.textContent = '';

    var yy_ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var yy_timer = window.setTimeout(function () {
      if (yy_ctrl) yy_ctrl.abort();
    }, 30000);

    var yy_start = performance.now();

    try {
      var yy_res = await fetch(yy_url, {
        method: yy_method,
        headers: yy_headers,
        body: yy_payload !== null ? JSON.stringify(yy_payload) : undefined,
        signal: yy_ctrl ? yy_ctrl.signal : undefined
      });

      var yy_text = await yy_res.text();
      var yy_cost = Math.round(performance.now() - yy_start);
      var yy_pretty = yy_text;

      try {
        yy_pretty = JSON.stringify(JSON.parse(yy_text), null, 2);
      } catch (yy_jsonErr) {
        yy_pretty = yy_text;
      }

      yy_el.response.textContent = yy_pretty || '（响应体为空）';
      yy_el.time.textContent = '耗时 ' + yy_cost + ' ms';
      yy_el.size.textContent = yy_text.length + ' 字符';
      yy_setStatus(yy_res.ok ? 'ok' : 'err', 'HTTP ' + yy_res.status);

      console.log('[接口测试] ' + yy_method + ' ' + yy_url, {
        status: yy_res.status,
        cost: yy_cost + 'ms',
        response: yy_text
      });
    } catch (yy_err) {
      var yy_failCost = Math.round(performance.now() - yy_start);
      var yy_message = yy_err && yy_err.name === 'AbortError'
        ? '请求超时（30 秒）'
        : '网络请求失败：' + (yy_err && yy_err.message ? yy_err.message : '未知错误');

      yy_el.response.textContent = yy_message;
      yy_el.time.textContent = '耗时 ' + yy_failCost + ' ms';
      yy_el.size.textContent = '';
      yy_setStatus('err', '请求失败');
      console.error('[接口测试] 请求失败：', yy_err);
    } finally {
      window.clearTimeout(yy_timer);
      yy_el.send.disabled = false;
      yy_el.send.textContent = '发送请求';
    }
  }

  function yy_bind() {
    yy_el.preset.addEventListener('change', function () {
      yy_applyPreset(parseInt(yy_el.preset.value, 10));
    });

    yy_el.method.addEventListener('change', yy_syncBodyState);

    yy_el.send.addEventListener('click', yy_send);

    yy_el.reset.addEventListener('click', function () {
      yy_applyPreset(parseInt(yy_el.preset.value, 10));
      window.YY_ADMIN.toast('已填充当前接口示例');
    });

    yy_el.clear.addEventListener('click', yy_clearResponse);

    yy_el.path.addEventListener('keydown', function (yy_event) {
      if (yy_event.key === 'Enter') {
        yy_event.preventDefault();
        yy_send();
      }
    });
  }

  async function yy_init() {
    var yy_admin = await window.YY_ADMIN.requireAdmin();
    if (!yy_admin) return;

    yy_el.user.textContent = yy_admin.real_name || yy_admin.username || '管理员';
    window.YY_ADMIN.bindNav();
    yy_buildPresets();
    yy_applyPreset(0);
    yy_bind();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', yy_init);
  } else {
    yy_init();
  }
})();
