/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  潮汐 App 个人中心脚本：
  - 请求 /api/user/info、/api/user/checkin、/api/user/collect、/api/user/recent
  - 动态渲染用户信息、收藏、最近播放、打卡日历
  - 原生 JavaScript，无第三方库
*/
(function () {
  'use strict';

  var yy_apiBase = 'http://localhost:8323/api/user';
  var yy_reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yy_avatarEl = document.getElementById('yy_user-avatar');
  var yy_nameEl = document.getElementById('yy_user-name');
  var yy_daysEl = document.getElementById('yy_user-days');
  var yy_plusStatusEl = document.getElementById('yy_user-plus-status');
  var yy_plusBtnEl = document.getElementById('yy_user-plus-btn');
  var yy_collectCountEl = document.getElementById('yy_user-collect-count');
  var yy_collectMetaEl = document.getElementById('yy_user-collect-meta');
  var yy_collectEl = document.getElementById('yy_user-collect');
  var yy_recentCountEl = document.getElementById('yy_user-recent-count');
  var yy_recentMetaEl = document.getElementById('yy_user-recent-meta');
  var yy_recentEl = document.getElementById('yy_user-recent');
  var yy_continuousEl = document.getElementById('yy_user-continuous');
  var yy_totalEl = document.getElementById('yy_user-total');
  var yy_checkinMetaEl = document.getElementById('yy_user-checkin-meta');
  var yy_calendarTitleEl = document.getElementById('yy_user-calendar-title');
  var yy_calendarEl = document.getElementById('yy_user-calendar');
  var yy_toastEl = document.getElementById('yy_user-toast');
  var yy_toastTimer = 0;

  function yy_escapeHtml(yy_value) {
    return String(yy_value == null ? '' : yy_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yy_toast(yy_message) {
    if (!yy_toastEl) return;
    yy_toastEl.textContent = yy_message;
    yy_toastEl.classList.add('is-show');
    window.clearTimeout(yy_toastTimer);
    yy_toastTimer = window.setTimeout(function () {
      yy_toastEl.classList.remove('is-show');
    }, 1800);
  }

  async function yy_fetchJson(yy_url) {
    var yy_res = await fetch(yy_url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (!yy_res.ok) throw new Error('HTTP ' + yy_res.status);

    var yy_json = await yy_res.json();
    if (!yy_json || yy_json.code !== 0) {
      throw new Error(yy_json && yy_json.message ? yy_json.message : '接口返回异常');
    }
    return yy_json.data;
  }

  function yy_typeClass(yy_type) {
    if (yy_type === '冥想') return 'meditation';
    if (yy_type === '睡眠') return 'sleep';
    return 'sound';
  }

  function yy_coverHtml(yy_item) {
    if (yy_item.cover_img) {
      return '<img src="' + yy_escapeHtml(yy_item.cover_img) + '" alt="' +
        yy_escapeHtml(yy_item.title) + '" loading="lazy">';
    }
    return '<span class="yy_user-cover-fallback">' +
      yy_escapeHtml((yy_item.title || '声').charAt(0)) + '</span>';
  }

  function yy_renderInfo(yy_info) {
    if (!yy_info) return;

    if (yy_info.avatar) {
      yy_avatarEl.src = yy_info.avatar;
      yy_avatarEl.alt = (yy_info.username || '用户') + '的头像';
    }

    yy_nameEl.textContent = yy_info.username || '潮汐用户';

    var yy_days = parseInt(yy_info.register_days, 10);
    if (!yy_days || yy_days < 1) yy_days = 1;
    yy_daysEl.textContent = '与潮汐相遇第 ' + yy_days + ' 天';

    if (yy_info.is_plus && yy_info.plus_expire) {
      yy_plusStatusEl.textContent = '会员有效期至 ' + yy_info.plus_expire;
      yy_plusBtnEl.textContent = '查看权益';
    } else if (yy_info.plus_expire) {
      yy_plusStatusEl.textContent = 'Plus 已于 ' + yy_info.plus_expire + ' 到期';
      yy_plusBtnEl.textContent = '续费 Plus';
    } else {
      yy_plusStatusEl.textContent = '尚未开通 TIDE Plus';
      yy_plusBtnEl.textContent = '开通 Plus';
    }
  }

  function yy_renderCollect(yy_list) {
    var yy_rows = Array.isArray(yy_list) ? yy_list : [];
    yy_collectCountEl.textContent = yy_rows.length;
    yy_collectMetaEl.textContent = yy_rows.length ? '共 ' + yy_rows.length + ' 个' : '';

    if (!yy_rows.length) {
      yy_collectEl.innerHTML = '<p class="yy_user-empty">还没有收藏内容</p>';
      return;
    }

    yy_collectEl.innerHTML = yy_rows.map(function (yy_item) {
      return '<article class="yy_user-collect-card">' +
        '<div class="yy_user-cover">' +
        yy_coverHtml(yy_item) +
        '<span class="yy_user-cover-badge yy_user-cover-badge--' + yy_typeClass(yy_item.type) + '">' +
        yy_escapeHtml(yy_item.type) +
        '</span>' +
        '</div>' +
        '<p class="yy_user-collect-title">' + yy_escapeHtml(yy_item.title) + '</p>' +
        '<p class="yy_user-collect-sub">' + yy_escapeHtml(yy_item.collected_at || '') + '</p>' +
        '</article>';
    }).join('');
  }

  function yy_renderRecent(yy_list) {
    var yy_rows = Array.isArray(yy_list) ? yy_list : [];
    yy_recentCountEl.textContent = yy_rows.length;
    yy_recentMetaEl.textContent = yy_rows.length ? '共 ' + yy_rows.length + ' 条' : '';

    if (!yy_rows.length) {
      yy_recentEl.innerHTML = '<p class="yy_user-empty">还没有播放记录</p>';
      return;
    }

    yy_recentEl.innerHTML = yy_rows.map(function (yy_item) {
      return '<article class="yy_user-recent-item">' +
        '<div class="yy_user-recent-cover">' + yy_coverHtml(yy_item) + '</div>' +
        '<div class="yy_user-recent-body">' +
        '<p class="yy_user-recent-title">' + yy_escapeHtml(yy_item.title) + '</p>' +
        '<p class="yy_user-recent-sub">' + yy_escapeHtml(yy_item.type) + ' · ' +
        yy_escapeHtml(yy_item.played_at || '') + '</p>' +
        '</div>' +
        '<span class="yy_user-recent-play" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5l10 6.5-10 6.5z"/></svg>' +
        '</span>' +
        '</article>';
    }).join('');
  }

  function yy_pad2(yy_number) {
    return yy_number < 10 ? '0' + yy_number : String(yy_number);
  }

  function yy_buildCalendar(yy_data) {
    var yy_info = yy_data || {};
    var yy_continuous = parseInt(yy_info.continuous_days, 10) || 0;
    var yy_total = parseInt(yy_info.total_days, 10) || 0;

    yy_continuousEl.textContent = yy_continuous;
    yy_totalEl.textContent = yy_total;
    yy_checkinMetaEl.textContent = '连续打卡 ' + yy_continuous + ' 天';

    var yy_month = yy_info.month || '';
    var yy_parts = yy_month.split('-');
    var yy_year = parseInt(yy_parts[0], 10);
    var yy_mon = parseInt(yy_parts[1], 10);

    if (!yy_year || !yy_mon) {
      yy_calendarTitleEl.textContent = '';
      yy_calendarEl.innerHTML = '';
      return;
    }

    yy_calendarTitleEl.textContent = yy_year + ' 年 ' + yy_mon + ' 月';

    var yy_checked = {};
    (yy_info.checkin_dates || []).forEach(function (yy_date) {
      yy_checked[yy_date] = true;
    });

    var yy_firstDay = new Date(yy_year, yy_mon - 1, 1).getDay();
    var yy_daysInMonth = new Date(yy_year, yy_mon, 0).getDate();
    var yy_today = new Date();
    var yy_todayStr = yy_today.getFullYear() + '-' +
      yy_pad2(yy_today.getMonth() + 1) + '-' +
      yy_pad2(yy_today.getDate());

    var yy_week = ['日', '一', '二', '三', '四', '五', '六'];
    var yy_html = '<div class="yy_user-calendar-week">' +
      yy_week.map(function (yy_w) {
        return '<span>' + yy_w + '</span>';
      }).join('') +
      '</div><div class="yy_user-calendar-grid">';

    for (var yy_i = 0; yy_i < yy_firstDay; yy_i++) {
      yy_html += '<span class="yy_user-calendar-cell is-empty"></span>';
    }

    for (var yy_d = 1; yy_d <= yy_daysInMonth; yy_d++) {
      var yy_dateStr = yy_year + '-' + yy_pad2(yy_mon) + '-' + yy_pad2(yy_d);
      var yy_cls = 'yy_user-calendar-cell';
      if (yy_checked[yy_dateStr]) yy_cls += ' is-checked';
      if (yy_dateStr === yy_todayStr) yy_cls += ' is-today';
      yy_html += '<span class="' + yy_cls + '">' + yy_d + '</span>';
    }

    yy_html += '</div>';
    yy_calendarEl.innerHTML = yy_html;
  }

  function yy_initTop() {
    document.getElementById('yy_user-back').addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'index.html';
      }
    });

    document.getElementById('yy_user-message').addEventListener('click', function () {
      yy_toast('消息中心暂未开放');
    });

    document.getElementById('yy_user-settings').addEventListener('click', function () {
      yy_toast('设置暂未开放');
    });

    yy_plusBtnEl.addEventListener('click', function () {
      yy_toast('TIDE Plus 详情暂未开放');
    });

    Array.prototype.forEach.call(document.querySelectorAll('.yy_user-feature'), function (yy_btn) {
      yy_btn.addEventListener('click', function () {
        var yy_target = document.getElementById(yy_btn.getAttribute('data-target'));
        if (!yy_target) return;
        yy_target.scrollIntoView({
          behavior: yy_reduceMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    });

    yy_collectEl.addEventListener('click', function (yy_event) {
      var yy_card = yy_event.target.closest ? yy_event.target.closest('.yy_user-collect-card') : null;
      if (!yy_card) return;
      var yy_title = yy_card.querySelector('.yy_user-collect-title');
      yy_toast('「' + (yy_title ? yy_title.textContent : '收藏内容') + '」详情暂未开放');
    });

    yy_recentEl.addEventListener('click', function (yy_event) {
      var yy_item = yy_event.target.closest ? yy_event.target.closest('.yy_user-recent-item') : null;
      if (!yy_item) return;
      var yy_title = yy_item.querySelector('.yy_user-recent-title');
      yy_toast('继续播放：' + (yy_title ? yy_title.textContent : '最近内容'));
    });
  }

  function yy_initOptions() {
    Array.prototype.forEach.call(document.querySelectorAll('.yy_user-option'), function (yy_option) {
      yy_option.addEventListener('click', function () {
        var yy_labelEl = yy_option.querySelector('.yy_user-option-label');
        var yy_label = yy_labelEl ? yy_labelEl.textContent : '该功能';

        if (yy_option.getAttribute('data-toggle') === 'true') {
          var yy_switch = yy_option.querySelector('.yy_user-switch');
          if (!yy_switch) return;
          var yy_on = !yy_switch.classList.contains('is-on');
          yy_switch.classList.toggle('is-on', yy_on);
          yy_switch.setAttribute('aria-checked', yy_on ? 'true' : 'false');
          yy_toast(yy_label + (yy_on ? '已开启' : '已关闭'));
        } else {
          yy_toast(yy_label + '暂未开放');
        }
      });
    });
  }

  async function yy_loadAll() {
    try {
      var yy_results = await Promise.allSettled([
        yy_fetchJson(yy_apiBase + '/info'),
        yy_fetchJson(yy_apiBase + '/checkin'),
        yy_fetchJson(yy_apiBase + '/collect'),
        yy_fetchJson(yy_apiBase + '/recent')
      ]);

      if (yy_results[0].status === 'fulfilled') {
        yy_renderInfo(yy_results[0].value);
      } else {
        console.error('[个人中心] 用户信息加载失败：', yy_results[0].reason);
        yy_toast('用户信息加载失败');
      }

      if (yy_results[1].status === 'fulfilled') {
        yy_buildCalendar(yy_results[1].value);
      } else {
        console.error('[个人中心] 打卡数据加载失败：', yy_results[1].reason);
        yy_checkinMetaEl.textContent = '打卡数据加载失败';
      }

      if (yy_results[2].status === 'fulfilled') {
        yy_renderCollect(yy_results[2].value);
      } else {
        console.error('[个人中心] 收藏列表加载失败：', yy_results[2].reason);
        yy_collectMetaEl.textContent = '加载失败';
      }

      if (yy_results[3].status === 'fulfilled') {
        yy_renderRecent(yy_results[3].value);
      } else {
        console.error('[个人中心] 最近播放加载失败：', yy_results[3].reason);
        yy_recentMetaEl.textContent = '加载失败';
      }
    } catch (yy_err) {
      console.error('[个人中心] 页面数据加载失败：', yy_err);
      yy_toast('个人中心加载失败');
    }
  }

  function yy_init() {
    yy_initTop();
    yy_initOptions();
    yy_loadAll();
  }

  yy_init();
})();
