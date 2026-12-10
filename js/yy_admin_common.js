/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：后台管理公共脚本
  说明：管理员登录状态读写、统一请求封装、401 拦截、资料校验、退出登录与提示条
*/
(function () {
  'use strict';

  var YY_API = window.YY_API('/api/admin');
  var YY_KEY = 'yy_admin_login';

  function yy_getLogin() {
    try {
      var yy_raw = window.localStorage.getItem(YY_KEY);
      if (!yy_raw) return null;
      var yy_obj = JSON.parse(yy_raw);
      if (!yy_obj || !yy_obj.token) return null;
      return yy_obj;
    } catch (yy_err) {
      return null;
    }
  }

  function yy_setLogin(yy_data) {
    window.localStorage.setItem(YY_KEY, JSON.stringify(yy_data));
  }

  function yy_clearLogin() {
    window.localStorage.removeItem(YY_KEY);
  }

  function yy_token() {
    var yy_login = yy_getLogin();
    return yy_login && yy_login.token ? yy_login.token : '';
  }

  function yy_isLoginPage() {
    return /(^|\/)admin\.html$/i.test(window.location.pathname);
  }

  function yy_redirectLogin() {
    yy_clearLogin();
    if (!yy_isLoginPage()) window.location.href = 'admin.html';
  }

  /* 统一请求：自动携带 token，返回 { ok, status, json } */
  async function yy_request(yy_path, yy_options) {
    var yy_opts = yy_options || {};
    var yy_headers = { 'Accept': 'application/json' };
    var yy_adminToken = yy_token();
    if (yy_adminToken) yy_headers['Authorization'] = 'Bearer ' + yy_adminToken;

    var yy_fetchOpts = {
      method: yy_opts.method || 'GET',
      headers: yy_headers
    };

    if (yy_opts.body !== undefined) {
      yy_headers['Content-Type'] = 'application/json; charset=utf-8';
      yy_fetchOpts.body = typeof yy_opts.body === 'string' ? yy_opts.body : JSON.stringify(yy_opts.body);
    }

    try {
      var yy_res = await fetch(YY_API + yy_path, yy_fetchOpts);
      var yy_json = null;
      try {
        yy_json = await yy_res.json();
      } catch (yy_parseErr) {
        yy_json = null;
      }
      return { ok: yy_res.ok, status: yy_res.status, json: yy_json };
    } catch (yy_netErr) {
      console.error('[后台] 请求失败：', yy_netErr);
      return {
        ok: false,
        status: 0,
        json: { code: -1, message: '网络请求失败，请确认后端已启动', data: null }
      };
    }
  }

  /* 校验管理员登录状态；失败时跳转登录页并返回 null */
  async function yy_requireAdmin() {
    var yy_login = yy_getLogin();
    if (!yy_login || !yy_login.token) {
      yy_redirectLogin();
      return null;
    }

    var yy_res = await yy_request('/profile');
    if (!yy_res.ok || !yy_res.json || yy_res.json.code !== 0) {
      console.warn('[后台] 登录状态无效：', yy_res.json);
      yy_redirectLogin();
      return null;
    }
    return yy_res.json.data;
  }

  async function yy_logout() {
    try {
      await yy_request('/logout', { method: 'POST' });
    } catch (yy_err) {
      console.error('[后台] 退出登录请求失败：', yy_err);
    }
    yy_clearLogin();
    window.location.href = 'admin.html';
  }

  function yy_toast(yy_message) {
    var yy_el = document.getElementById('yy_admin-toast');
    if (!yy_el) return;
    yy_el.textContent = yy_message;
    yy_el.classList.add('is-show');
    window.clearTimeout(yy_toast._timer);
    yy_toast._timer = window.setTimeout(function () {
      yy_el.classList.remove('is-show');
    }, 2000);
  }

  function yy_esc(yy_text) {
    return String(yy_text == null ? '' : yy_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function yy_bindNav() {
    var yy_logoutBtn = document.getElementById('yy_admin-logout');
    if (yy_logoutBtn) {
      yy_logoutBtn.addEventListener('click', function () {
        yy_logout();
      });
    }
  }

  window.YY_ADMIN = {
    API: YY_API,
    getLogin: yy_getLogin,
    setLogin: yy_setLogin,
    clearLogin: yy_clearLogin,
    token: yy_token,
    request: yy_request,
    requireAdmin: yy_requireAdmin,
    logout: yy_logout,
    toast: yy_toast,
    esc: yy_esc,
    bindNav: yy_bindNav
  };
})();
