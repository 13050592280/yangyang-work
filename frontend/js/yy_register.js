/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  潮汐 App 注册页脚本：
  - 前端校验账号、手机号、密码长度、确认密码
  - 输入框 focus / blur 监听
  - 注册成功后跳转登录页
  - 原生 JavaScript，无第三方库
*/
(function () {
  'use strict';

  var yy_api = 'http://localhost:8323/api/user/register';

  var yyForm = document.getElementById('yy_register_form');
  var yySubmit = document.getElementById('yy_register_submit');
  var yyFormError = document.getElementById('yy_register_error');
  var yySuccess = document.getElementById('yy_register_success');
  var yySuccessText = document.getElementById('yy_register_success_text');
  var yyUsername = document.getElementById('yy_register_username');
  var yyPhone = document.getElementById('yy_register_phone');
  var yyPassword = document.getElementById('yy_register_password');
  var yyConfirm = document.getElementById('yy_register_confirm');
  var yyCaptcha = null;

  var yyFields = {
    username: {
      field: document.getElementById('yy_register_username_field'),
      error: document.getElementById('yy_register_username_error')
    },
    phone: {
      field: document.getElementById('yy_register_phone_field'),
      error: document.getElementById('yy_register_phone_error')
    },
    password: {
      field: document.getElementById('yy_register_password_field'),
      error: document.getElementById('yy_register_password_error')
    },
    confirm: {
      field: document.getElementById('yy_register_confirm_field'),
      error: document.getElementById('yy_register_confirm_error')
    }
  };

  function yy_setFieldError(yy_key, yy_message) {
    var yy_item = yyFields[yy_key];
    if (!yy_item) return;
    yy_item.field.classList.remove('is-error');
    void yy_item.field.offsetWidth;
    yy_item.field.classList.add('is-error');
    yy_item.error.textContent = yy_message;
    yy_item.error.classList.add('is-show');
  }

  function yy_clearFieldError(yy_key) {
    var yy_item = yyFields[yy_key];
    if (!yy_item) return;
    yy_item.field.classList.remove('is-error');
    yy_item.error.textContent = '';
    yy_item.error.classList.remove('is-show');
  }

  function yy_clearAllFieldErrors() {
    Object.keys(yyFields).forEach(yy_clearFieldError);
  }

  function yy_setFormError(yy_message) {
    yyFormError.textContent = yy_message;
    yyFormError.classList.remove('is-show');
    void yyFormError.offsetWidth;
    yyFormError.classList.add('is-show');
  }

  function yy_clearFormError() {
    yyFormError.textContent = '';
    yyFormError.classList.remove('is-show');
  }

  function yy_setLoading(yy_on) {
    yySubmit.disabled = yy_on;
    yySubmit.textContent = yy_on ? '注册中…' : '注册';
  }

  function yy_showSuccess(yy_message) {
    yySuccessText.textContent = yy_message;
    yySuccess.classList.remove('is-show');
    void yySuccess.offsetWidth;
    yySuccess.classList.add('is-show');
  }

  function yy_validate() {
    yy_clearAllFieldErrors();

    var yy_ok = true;
    var yy_name = yyUsername.value.trim();
    var yy_phone = yyPhone.value.trim();
    var yy_pwd = yyPassword.value;
    var yy_confirm = yyConfirm.value;

    if (!yy_name) {
      yy_setFieldError('username', '请输入账号');
      yy_ok = false;
    } else if (yy_name.length < 2 || yy_name.length > 20) {
      yy_setFieldError('username', '账号长度需为 2-20 个字符');
      yy_ok = false;
    }

    if (!yy_phone) {
      yy_setFieldError('phone', '请输入手机号');
      yy_ok = false;
    } else if (!/^1[3-9]\d{9}$/.test(yy_phone)) {
      yy_setFieldError('phone', '手机号格式不正确');
      yy_ok = false;
    }

    if (!yy_pwd) {
      yy_setFieldError('password', '请输入密码');
      yy_ok = false;
    } else if (yy_pwd.length < 6 || yy_pwd.length > 32) {
      yy_setFieldError('password', '密码长度需为 6-32 个字符');
      yy_ok = false;
    }

    if (!yy_confirm) {
      yy_setFieldError('confirm', '请再次输入密码');
      yy_ok = false;
    } else if (yy_confirm !== yy_pwd) {
      yy_setFieldError('confirm', '两次输入的密码不一致');
      yy_ok = false;
    }

    if (yyCaptcha && !yyCaptcha.validate()) {
      yy_ok = false;
    }

    if (!yy_ok) {
      var yy_first = document.querySelector('.yy_auth-field.is-error .yy_auth-input');
      if (yy_first) yy_first.focus();
    }
    return yy_ok;
  }

  function yy_initFocus() {
    Array.prototype.forEach.call(document.querySelectorAll('.yy_auth-field'), function (yy_field) {
      var yy_input = yy_field.querySelector('.yy_auth-input');
      if (!yy_input) return;

      yy_input.addEventListener('focus', function () {
        yy_field.classList.add('is-focus');
      });

      yy_input.addEventListener('blur', function () {
        yy_field.classList.remove('is-focus');
      });

      yy_input.addEventListener('input', function () {
        yy_field.classList.remove('is-error');
        var yy_error = yy_field.querySelector('.yy_auth-error');
        if (yy_error) {
          yy_error.textContent = '';
          yy_error.classList.remove('is-show');
        }
        yy_clearFormError();
      });
    });
  }

  async function yy_submit(yy_event) {
    yy_event.preventDefault();
    yy_clearFormError();

    if (!yy_validate()) return;

    yy_setLoading(true);

    try {
      var yy_res = await fetch(yy_api, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          username: yyUsername.value.trim(),
          phone: yyPhone.value.trim(),
          password: yyPassword.value
        })
      });

      var yy_json = await yy_res.json();

      if (yy_json && yy_json.code === 0) {
        yy_showSuccess('注册成功，正在前往登录');
        window.setTimeout(function () {
          window.location.replace('login.html?registered=1');
        }, 900);
        return;
      }

      yy_setFormError((yy_json && yy_json.message) || '注册失败，请稍后重试');
      if (yyCaptcha) yyCaptcha.refresh();
      yy_setLoading(false);
    } catch (yy_err) {
      console.error('[注册] 请求失败：', yy_err);
      yy_setFormError('网络异常，请稍后重试');
      yy_setLoading(false);
    }
  }

  function yy_init() {
    yyForm.addEventListener('submit', yy_submit);

    if (typeof window.yy_createCaptcha === 'function') {
      yyCaptcha = window.yy_createCaptcha({
        canvas: document.getElementById('yy_register_captcha_canvas'),
        input: document.getElementById('yy_register_captcha'),
        field: document.getElementById('yy_register_captcha_field'),
        error: document.getElementById('yy_register_captcha_error')
      });
    }

    yy_initFocus();

    document.getElementById('yy_register_back').addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = 'index.html';
      }
    });
  }

  yy_init();
})();
