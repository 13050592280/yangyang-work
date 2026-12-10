/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  登录后统一替换各页面头像：
  - 未登录：保持页面原有的灰色占位头像
  - 已登录：使用 yy_user_login 中的用户头像图片
  - 冥想、声音页的 SVG 占位头像在登录后替换为图片
*/
(function () {
  'use strict';

  var yy_fallback = 'images/yy_user_avatar.jpg';

  function yy_readLogin() {
    try {
      var yy_raw = window.localStorage.getItem('yy_user_login');
      if (!yy_raw) return null;
      var yy_obj = JSON.parse(yy_raw);
      if (!yy_obj || !yy_obj.token || !yy_obj.user) return null;
      return yy_obj;
    } catch (yy_err) {
      return null;
    }
  }

  function yy_avatarSrc(yy_user) {
    var yy_src = (yy_user && yy_user.avatar) ? yy_user.avatar : '';
    if (!yy_src || yy_src.indexOf('yy_avatar.svg') >= 0) return yy_fallback;
    return yy_src;
  }

  function yy_setImg(yy_img, yy_src, yy_name) {
    if (!yy_img) return;
    yy_img.src = yy_src;
    yy_img.alt = (yy_name || '用户') + '的头像';
    yy_img.classList.add('yy_avatar-photo');
  }

  function yy_fillButton(yy_id, yy_class, yy_src, yy_name) {
    var yy_btn = document.getElementById(yy_id);
    if (!yy_btn) return;

    var yy_img = yy_btn.querySelector('img.' + yy_class);
    if (!yy_img) {
      yy_img = document.createElement('img');
      yy_img.className = yy_class;
      yy_btn.appendChild(yy_img);
    }

    yy_setImg(yy_img, yy_src, yy_name);
    yy_btn.classList.add('has-photo');
    yy_btn.setAttribute('aria-label', (yy_name || '用户') + '的个人中心');
  }

  var yy_login = yy_readLogin();
  if (!yy_login) return;

  var yy_user = yy_login.user || {};
  var yy_src = yy_avatarSrc(yy_user);
  var yy_name = yy_user.username || '用户';

  /* 此刻、睡眠、个人中心：本来就是 img */
  yy_setImg(document.querySelector('#yy_avatar img'), yy_src, yy_name);
  yy_setImg(document.querySelector('#yy_sleep-avatar img'), yy_src, yy_name);
  yy_setImg(document.getElementById('yy_user-avatar'), yy_src, yy_name);

  /* 冥想、声音：按钮内是 SVG 占位，登录后追加图片并隐藏 SVG */
  yy_fillButton('yy_med-avatar', 'yy_med-avatar-img', yy_src, yy_name);
  yy_fillButton('yy_snd-avatar', 'yy_snd-avatar-img', yy_src, yy_name);
})();
