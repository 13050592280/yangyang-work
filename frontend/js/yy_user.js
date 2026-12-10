/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  潮汐 App 个人中心脚本：
  - 读取登录状态，未登录自动跳转 login.html
  - 请求 /api/user/info、/api/user/checkin、/api/user/collect、/api/user/recent
  - localStorage 缓存按用户 id 隔离，优先读取缓存渲染，再请求后端更新
  - 本地打卡、新增最近播放、每日提醒状态同步写入 localStorage
  - 缓存 6 小时过期；接口失败时使用本地缓存兜底
  - 原生 JavaScript，无第三方库
*/
(function () {
  'use strict';

  var yy_loginKey = 'yy_user_login';

  function yy_readLogin() {
    try {
      var yy_raw = window.localStorage.getItem(yy_loginKey);
      if (!yy_raw) return null;
      var yy_obj = JSON.parse(yy_raw);
      if (!yy_obj || !yy_obj.token || !yy_obj.user || !yy_obj.user.id) return null;
      return yy_obj;
    } catch (yy_err) {
      return null;
    }
  }

  /* 记录进入个人中心之前的页面，登录后返回时直接回到来源页 */
  function yy_storeReturn() {
    try {
      var yy_ref = document.referrer || '';
      if (!yy_ref) return;

      var yy_url = new URL(yy_ref);
      if (yy_url.origin !== location.origin) return;

      var yy_file = yy_url.pathname.split('/').pop();
      if (yy_file === 'login.html' || yy_file === 'register.html' || yy_file === 'user.html') {
        return;
      }

      sessionStorage.setItem('yy_user_return', yy_url.pathname + yy_url.search);
    } catch (yy_err) {
      /* 忽略无法解析的 referrer */
    }
  }

  var yy_login = yy_readLogin();
  if (!yy_login) {
    yy_storeReturn();
    window.location.replace('login.html');
    return;
  }

  yy_storeReturn();

  var yy_userId = parseInt(yy_login.user.id, 10) || 0;
  if (!yy_userId) {
    window.location.replace('login.html');
    return;
  }

  var yy_apiBase = 'http://localhost:8323/api/user';
  var yy_userQuery = '?user_id=' + encodeURIComponent(yy_userId);
  var yy_cacheTtl = 6 * 60 * 60 * 1000;
  var yy_cacheKeys = {
    info: 'yy_user_cache_info_' + yy_userId,
    checkin: 'yy_user_cache_checkin_' + yy_userId,
    collect: 'yy_user_cache_collect_' + yy_userId,
    recent: 'yy_user_cache_recent_' + yy_userId
  };
  var yy_localKeys = {
    checkin: 'yy_user_local_checkin_' + yy_userId,
    recent: 'yy_user_local_recent_' + yy_userId,
    reminder: 'yy_user_reminder_' + yy_userId
  };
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
  var yy_checkinBtnEl = document.getElementById('yy_user-checkin-btn');
  var yy_toastEl = document.getElementById('yy_user-toast');
  var yy_toastTimer = 0;

  var yy_checkinData = null;
  var yy_collectData = [];
  var yy_recentData = [];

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

  /* ==================== localStorage 读写 ==================== */

  function yy_storageGet(yy_key) {
    try {
      return window.localStorage.getItem(yy_key);
    } catch (yy_err) {
      return null;
    }
  }

  function yy_storageSet(yy_key, yy_value) {
    try {
      window.localStorage.setItem(yy_key, yy_value);
      return true;
    } catch (yy_err) {
      return false;
    }
  }

  function yy_cacheSet(yy_key, yy_data) {
    yy_storageSet(yy_key, JSON.stringify({
      savedAt: Date.now(),
      data: yy_data
    }));
  }

  /* 返回 { data, savedAt, expired }；数据格式异常时返回 null */
  function yy_cacheGet(yy_key, yy_ttl) {
    var yy_raw = yy_storageGet(yy_key);
    if (!yy_raw) return null;

    try {
      var yy_obj = JSON.parse(yy_raw);
      if (!yy_obj || typeof yy_obj.savedAt !== 'number' || !('data' in yy_obj)) {
        return null;
      }
      return {
        data: yy_obj.data,
        savedAt: yy_obj.savedAt,
        expired: (Date.now() - yy_obj.savedAt) > yy_ttl
      };
    } catch (yy_err) {
      return null;
    }
  }

  /* 离线兜底：忽略过期时间，直接取缓存数据 */
  function yy_cacheGetRaw(yy_key) {
    var yy_cache = yy_cacheGet(yy_key, Infinity);
    return yy_cache ? yy_cache.data : null;
  }

  function yy_localDatesGet() {
    var yy_raw = yy_storageGet(yy_localKeys.checkin);
    if (!yy_raw) return [];
    try {
      var yy_arr = JSON.parse(yy_raw);
      return Array.isArray(yy_arr) ? yy_arr : [];
    } catch (yy_err) {
      return [];
    }
  }

  function yy_localDatesSet(yy_arr) {
    yy_storageSet(yy_localKeys.checkin, JSON.stringify(yy_arr));
  }

  function yy_localRecentGet() {
    var yy_raw = yy_storageGet(yy_localKeys.recent);
    if (!yy_raw) return [];
    try {
      var yy_arr = JSON.parse(yy_raw);
      return Array.isArray(yy_arr) ? yy_arr : [];
    } catch (yy_err) {
      return [];
    }
  }

  function yy_localRecentSet(yy_arr) {
    yy_storageSet(yy_localKeys.recent, JSON.stringify(yy_arr.slice(0, 20)));
  }

  /* ==================== 日期与合并 ==================== */

  function yy_pad2(yy_number) {
    return yy_number < 10 ? '0' + yy_number : String(yy_number);
  }

  function yy_dateStr(yy_date) {
    return yy_date.getFullYear() + '-' +
      yy_pad2(yy_date.getMonth() + 1) + '-' +
      yy_pad2(yy_date.getDate());
  }

  function yy_nowStr() {
    var yy_date = new Date();
    return yy_dateStr(yy_date) + ' ' +
      yy_pad2(yy_date.getHours()) + ':' +
      yy_pad2(yy_date.getMinutes());
  }

  function yy_calcContinuous(yy_dates) {
    if (!yy_dates || !yy_dates.length) return 0;

    var yy_sorted = yy_dates.slice().sort();
    var yy_count = 1;
    for (var yy_i = yy_sorted.length - 1; yy_i > 0; yy_i--) {
      var yy_curr = new Date(yy_sorted[yy_i] + 'T00:00:00');
      var yy_prev = new Date(yy_sorted[yy_i - 1] + 'T00:00:00');
      if (Math.round((yy_curr - yy_prev) / 86400000) === 1) {
        yy_count++;
      } else {
        break;
      }
    }
    return yy_count;
  }

  /* 后端/缓存打卡数据 + 本地打卡日期 */
  function yy_mergeLocalCheckin(yy_data) {
    var yy_info = yy_data || {};
    var yy_month = yy_info.month;
    if (!yy_month) {
      var yy_now = new Date();
      yy_month = yy_now.getFullYear() + '-' + yy_pad2(yy_now.getMonth() + 1);
    }

    var yy_dates = Array.isArray(yy_info.checkin_dates)
      ? yy_info.checkin_dates.slice()
      : [];

    yy_localDatesGet().forEach(function (yy_date) {
      if (yy_date.slice(0, 7) === yy_month && yy_dates.indexOf(yy_date) < 0) {
        yy_dates.push(yy_date);
      }
    });

    yy_dates.sort();

    return {
      month: yy_month,
      checkin_dates: yy_dates,
      continuous_days: yy_calcContinuous(yy_dates),
      total_days: yy_dates.length
    };
  }

  /* 后端/缓存最近播放 + 本地新增的最近播放 */
  function yy_mergeLocalRecent(yy_list) {
    var yy_map = {};

    function yy_put(yy_item) {
      if (!yy_item || yy_item.sound_id == null) return;
      var yy_key = String(yy_item.sound_id);
      if (!yy_map[yy_key] ||
          String(yy_item.played_at || '') > String(yy_map[yy_key].played_at || '')) {
        yy_map[yy_key] = yy_item;
      }
    }

    (Array.isArray(yy_list) ? yy_list : []).forEach(yy_put);
    yy_localRecentGet().forEach(yy_put);

    var yy_rows = Object.keys(yy_map).map(function (yy_key) {
      return yy_map[yy_key];
    });

    yy_rows.sort(function (yy_a, yy_b) {
      return String(yy_b.played_at || '').localeCompare(String(yy_a.played_at || ''));
    });

    return yy_rows.slice(0, 20);
  }

  /* ==================== 渲染 ==================== */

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

    var yy_avatarSrc = yy_info.avatar || 'images/yy_user_avatar.jpg';
    if (yy_avatarSrc.indexOf('yy_avatar.svg') >= 0) {
      yy_avatarSrc = 'images/yy_user_avatar.jpg';
    }
    yy_avatarEl.src = yy_avatarSrc;
    yy_avatarEl.alt = (yy_info.username || '用户') + '的头像';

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
    yy_collectData = yy_rows;
    yy_collectCountEl.textContent = yy_rows.length;
    yy_collectMetaEl.textContent = yy_rows.length ? '共 ' + yy_rows.length + ' 个' : '';

    if (!yy_rows.length) {
      yy_collectEl.innerHTML = '<p class="yy_user-empty">还没有收藏内容</p>';
      return;
    }

    yy_collectEl.innerHTML = yy_rows.map(function (yy_item) {
      return '<article class="yy_user-collect-card" data-sound-id="' +
        yy_escapeHtml(yy_item.sound_id) + '">' +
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
    yy_recentData = yy_rows;
    yy_recentCountEl.textContent = yy_rows.length;
    yy_recentMetaEl.textContent = yy_rows.length ? '共 ' + yy_rows.length + ' 条' : '';

    if (!yy_rows.length) {
      yy_recentEl.innerHTML = '<p class="yy_user-empty">还没有播放记录</p>';
      return;
    }

    yy_recentEl.innerHTML = yy_rows.map(function (yy_item) {
      return '<article class="yy_user-recent-item" data-sound-id="' +
        yy_escapeHtml(yy_item.sound_id) + '">' +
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

  function yy_buildCalendar(yy_data) {
    var yy_merged = yy_mergeLocalCheckin(yy_data);
    yy_checkinData = yy_merged;

    var yy_continuous = parseInt(yy_merged.continuous_days, 10) || 0;
    var yy_total = parseInt(yy_merged.total_days, 10) || 0;

    yy_continuousEl.textContent = yy_continuous;
    yy_totalEl.textContent = yy_total;
    yy_checkinMetaEl.textContent = '连续打卡 ' + yy_continuous + ' 天';

    var yy_month = yy_merged.month || '';
    var yy_parts = yy_month.split('-');
    var yy_year = parseInt(yy_parts[0], 10);
    var yy_mon = parseInt(yy_parts[1], 10);

    var yy_today = new Date();
    var yy_todayStr = yy_dateStr(yy_today);

    if (yy_checkinBtnEl) {
      var yy_hasToday = (yy_merged.checkin_dates || []).indexOf(yy_todayStr) >= 0;
      yy_checkinBtnEl.textContent = yy_hasToday ? '今日已打卡' : '今日打卡';
      yy_checkinBtnEl.classList.toggle('is-done', yy_hasToday);
      yy_checkinBtnEl.disabled = yy_hasToday;
    }

    if (!yy_year || !yy_mon) {
      yy_calendarTitleEl.textContent = '';
      yy_calendarEl.innerHTML = '';
      return;
    }

    yy_calendarTitleEl.textContent = yy_year + ' 年 ' + yy_mon + ' 月';

    var yy_checked = {};
    (yy_merged.checkin_dates || []).forEach(function (yy_date) {
      yy_checked[yy_date] = true;
    });

    var yy_firstDay = new Date(yy_year, yy_mon - 1, 1).getDay();
    var yy_daysInMonth = new Date(yy_year, yy_mon, 0).getDate();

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
      var yy_dateStrValue = yy_year + '-' + yy_pad2(yy_mon) + '-' + yy_pad2(yy_d);
      var yy_cls = 'yy_user-calendar-cell';
      if (yy_checked[yy_dateStrValue]) yy_cls += ' is-checked';
      if (yy_dateStrValue === yy_todayStr) yy_cls += ' is-today';
      yy_html += '<span class="' + yy_cls + '">' + yy_d + '</span>';
    }

    yy_html += '</div>';
    yy_calendarEl.innerHTML = yy_html;
  }

  function yy_applyRecent(yy_list) {
    yy_renderRecent(yy_mergeLocalRecent(yy_list));
  }

  /* ==================== 本地打卡 / 最近播放 ==================== */

  function yy_checkinToday() {
    if (!yy_checkinData) {
      yy_toast('打卡数据加载中');
      return;
    }

    var yy_today = yy_dateStr(new Date());
    var yy_local = yy_localDatesGet();

    if (yy_local.indexOf(yy_today) >= 0 ||
        (yy_checkinData.checkin_dates || []).indexOf(yy_today) >= 0) {
      yy_toast('今天已经打卡了');
      return;
    }

    yy_local.push(yy_today);
    yy_localDatesSet(yy_local);

    yy_buildCalendar(yy_checkinData);
    yy_cacheSet(yy_cacheKeys.checkin, yy_checkinData);
    yy_toast('打卡成功，连续 ' + yy_checkinData.continuous_days + ' 天');
  }

  function yy_addRecentLocal(yy_item, yy_message) {
    if (!yy_item || yy_item.sound_id == null) return;

    var yy_row = {
      id: 'local-' + yy_item.sound_id,
      sound_id: yy_item.sound_id,
      title: yy_item.title || '声音',
      type: yy_item.type || '声音',
      cover_img: yy_item.cover_img || '',
      desc: yy_item.desc || '',
      played_at: yy_nowStr()
    };

    var yy_local = yy_localRecentGet().filter(function (yy_record) {
      return String(yy_record.sound_id) !== String(yy_row.sound_id);
    });
    yy_local.unshift(yy_row);
    yy_localRecentSet(yy_local);

    var yy_merged = yy_mergeLocalRecent(yy_recentData);
    yy_renderRecent(yy_merged);
    yy_cacheSet(yy_cacheKeys.recent, yy_merged);

    yy_toast(yy_message || ('已加入最近播放：' + yy_row.title));
  }

  /* ==================== 顶部与列表交互 ==================== */

  function yy_logout() {
    try {
      var yy_keys = [];
      for (var yy_i = 0; yy_i < window.localStorage.length; yy_i++) {
        var yy_key = window.localStorage.key(yy_i);
        if (yy_key && yy_key.indexOf('yy_user_') === 0) {
          yy_keys.push(yy_key);
        }
      }
      yy_keys.forEach(function (yy_key) {
        window.localStorage.removeItem(yy_key);
      });
      window.sessionStorage.removeItem('yy_user_return');
    } catch (yy_err) {
      /* 存储不可用时仍然跳转登录页 */
    }
    window.location.replace('login.html?logout=1');
  }

  function yy_initTop() {
    var yyLogoutBtn = document.getElementById('yy_user-logout');
    if (yyLogoutBtn) {
      yyLogoutBtn.addEventListener('click', yy_logout);
    }

    document.getElementById('yy_user-back').addEventListener('click', function () {      var yy_return = '';
      try {
        yy_return = sessionStorage.getItem('yy_user_return') || '';
      } catch (yy_err) {
        yy_return = '';
      }

      if (yy_return) {
        try {
          sessionStorage.removeItem('yy_user_return');
        } catch (yy_err) {
          /* 忽略 */
        }
        window.location.href = yy_return;
        return;
      }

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

    if (yy_checkinBtnEl) {
      yy_checkinBtnEl.addEventListener('click', yy_checkinToday);
    }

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

      var yy_id = yy_card.getAttribute('data-sound-id');
      var yy_item = null;
      for (var yy_i = 0; yy_i < yy_collectData.length; yy_i++) {
        if (String(yy_collectData[yy_i].sound_id) === String(yy_id)) {
          yy_item = yy_collectData[yy_i];
          break;
        }
      }

      if (yy_item) yy_addRecentLocal(yy_item);
    });

    yy_recentEl.addEventListener('click', function (yy_event) {
      var yy_itemEl = yy_event.target.closest ? yy_event.target.closest('.yy_user-recent-item') : null;
      if (!yy_itemEl) return;

      var yy_id = yy_itemEl.getAttribute('data-sound-id');
      var yy_item = null;
      for (var yy_i = 0; yy_i < yy_recentData.length; yy_i++) {
        if (String(yy_recentData[yy_i].sound_id) === String(yy_id)) {
          yy_item = yy_recentData[yy_i];
          break;
        }
      }

      if (yy_item) yy_addRecentLocal(yy_item, '继续播放：' + yy_item.title);
    });
  }

  function yy_initOptions() {
    var yy_reminderSwitch = document.querySelector(
      '.yy_user-option[data-option="reminder"] .yy_user-switch'
    );
    if (yy_reminderSwitch && yy_storageGet(yy_localKeys.reminder) === '1') {
      yy_reminderSwitch.classList.add('is-on');
      yy_reminderSwitch.setAttribute('aria-checked', 'true');
    }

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

          if (yy_option.getAttribute('data-option') === 'reminder') {
            yy_storageSet(yy_localKeys.reminder, yy_on ? '1' : '0');
          }

          yy_toast(yy_label + (yy_on ? '已开启' : '已关闭'));
        } else {
          yy_toast(yy_label + '暂未开放');
        }
      });
    });
  }

  /* ==================== 缓存优先渲染 ==================== */

  function yy_renderFromCache() {
    var yy_info = yy_cacheGet(yy_cacheKeys.info, yy_cacheTtl);
    if (yy_info && !yy_info.expired) yy_renderInfo(yy_info.data);

    var yy_checkin = yy_cacheGet(yy_cacheKeys.checkin, yy_cacheTtl);
    if (yy_checkin && !yy_checkin.expired) yy_buildCalendar(yy_checkin.data);

    var yy_collect = yy_cacheGet(yy_cacheKeys.collect, yy_cacheTtl);
    if (yy_collect && !yy_collect.expired) yy_renderCollect(yy_collect.data);

    var yy_recent = yy_cacheGet(yy_cacheKeys.recent, yy_cacheTtl);
    if (yy_recent && !yy_recent.expired) yy_applyRecent(yy_recent.data);
  }

  /* ==================== 请求接口 ==================== */

  async function yy_loadAll() {
    var yy_usedCache = false;

    try {
      var yy_results = await Promise.allSettled([
        yy_fetchJson(yy_apiBase + '/info' + yy_userQuery),
        yy_fetchJson(yy_apiBase + '/checkin' + yy_userQuery),
        yy_fetchJson(yy_apiBase + '/collect' + yy_userQuery),
        yy_fetchJson(yy_apiBase + '/recent' + yy_userQuery)
      ]);

      /* 用户信息 */
      if (yy_results[0].status === 'fulfilled') {
        yy_renderInfo(yy_results[0].value);
        yy_cacheSet(yy_cacheKeys.info, yy_results[0].value);
      } else {
        console.error('[个人中心] 用户信息加载失败：', yy_results[0].reason);
        var yy_infoCache = yy_cacheGetRaw(yy_cacheKeys.info);
        if (yy_infoCache) {
          yy_renderInfo(yy_infoCache);
          yy_usedCache = true;
        } else {
          yy_toast('用户信息加载失败');
        }
      }

      /* 打卡日历 */
      if (yy_results[1].status === 'fulfilled') {
        yy_buildCalendar(yy_results[1].value);
        yy_cacheSet(yy_cacheKeys.checkin, yy_checkinData);
      } else {
        console.error('[个人中心] 打卡数据加载失败：', yy_results[1].reason);
        var yy_checkinCache = yy_cacheGetRaw(yy_cacheKeys.checkin);
        if (yy_checkinCache) {
          yy_buildCalendar(yy_checkinCache);
          yy_usedCache = true;
        } else {
          yy_checkinMetaEl.textContent = '打卡数据加载失败';
        }
      }

      /* 收藏列表 */
      if (yy_results[2].status === 'fulfilled') {
        yy_renderCollect(yy_results[2].value);
        yy_cacheSet(yy_cacheKeys.collect, yy_results[2].value);
      } else {
        console.error('[个人中心] 收藏列表加载失败：', yy_results[2].reason);
        var yy_collectCache = yy_cacheGetRaw(yy_cacheKeys.collect);
        if (yy_collectCache) {
          yy_renderCollect(yy_collectCache);
          yy_usedCache = true;
        } else {
          yy_collectMetaEl.textContent = '加载失败';
        }
      }

      /* 最近播放 */
      if (yy_results[3].status === 'fulfilled') {
        var yy_recentMerged = yy_mergeLocalRecent(yy_results[3].value);
        yy_renderRecent(yy_recentMerged);
        yy_cacheSet(yy_cacheKeys.recent, yy_recentMerged);
      } else {
        console.error('[个人中心] 最近播放加载失败：', yy_results[3].reason);
        var yy_recentCache = yy_cacheGetRaw(yy_cacheKeys.recent);
        if (yy_recentCache) {
          yy_renderRecent(yy_mergeLocalRecent(yy_recentCache));
          yy_usedCache = true;
        } else {
          yy_recentMetaEl.textContent = '加载失败';
        }
      }

      if (yy_usedCache) {
        yy_toast('网络异常，部分数据来自本地缓存');
      }
    } catch (yy_err) {
      console.error('[个人中心] 页面数据加载失败：', yy_err);
      yy_toast('个人中心加载失败');
    }
  }

  function yy_init() {
    yy_initTop();
    yy_initOptions();
    yy_renderFromCache();
    yy_loadAll();
  }

  yy_init();
})();
