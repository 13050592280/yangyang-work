/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  文件：后台管理登录页脚本
  说明：管理员账号密码登录，成功后保存 token 并跳转仪表盘
*/
(function () {
  'use strict';

  var yy_form = document.getElementById('yy_admin-login-form');
  var yy_username = document.getElementById('yy_admin-username');
  var yy_password = document.getElementById('yy_admin-password');
  var yy_error = document.getElementById('yy_admin-login-error');
  var yy_btn = document.getElementById('yy_admin-login-btn');

  // 已登录则直接进入仪表盘（token 失效时由仪表盘统一拦截）
  var yy_login = window.YY_ADMIN.getLogin();
  if (yy_login && yy_login.token) {
    window.location.href = 'admin-dashboard.html';
    return;
  }

  function yy_showError(yy_message) {
    yy_error.textContent = yy_message || '';
  }

  yy_form.addEventListener('submit', async function (yy_event) {
    yy_event.preventDefault();
    yy_showError('');

    var yy_name = yy_username.value.trim();
    var yy_pwd = yy_password.value;
    if (!yy_name) {
      yy_showError('请输入管理员账号');
      yy_username.focus();
      return;
    }
    if (!yy_pwd) {
      yy_showError('请输入登录密码');
      yy_password.focus();
      return;
    }

    yy_btn.disabled = true;
    yy_btn.textContent = '登录中…';

    var yy_res = await window.YY_ADMIN.request('/login', {
      method: 'POST',
      body: { username: yy_name, password: yy_pwd }
    });

    yy_btn.disabled = false;
    yy_btn.textContent = '登录后台';

    if (yy_res.ok && yy_res.json && yy_res.json.code === 0) {
      window.YY_ADMIN.setLogin({
        token: yy_res.json.data.token,
        admin: yy_res.json.data.admin
      });
      console.log('[后台] 登录成功：', yy_res.json.data.admin);
      window.location.href = 'admin-dashboard.html';
      return;
    }

    var yy_msg = yy_res.json && yy_res.json.message ? yy_res.json.message : '登录失败，请稍后重试';
    console.error('[后台] 登录失败：', yy_res.json);
    yy_showError(yy_msg);
  });
})();
