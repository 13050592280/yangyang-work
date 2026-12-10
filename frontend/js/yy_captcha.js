/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  登录 / 注册页图形验证码：
  - 原生 Canvas 绘制 4 位字符，带干扰线和噪点
  - 点击验证码或按 Enter / 空格刷新
  - 前端校验，不依赖第三方库
*/
(function () {
  'use strict';

  var yy_chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var yy_colors = ['#2f6b56', '#376b78', '#4f7d68', '#5b6f7a'];

  function yy_randomInt(yy_min, yy_max) {
    return Math.floor(Math.random() * (yy_max - yy_min + 1)) + yy_min;
  }

  function yy_createCaptcha(yy_options) {
    var yy_canvas = yy_options.canvas;
    var yy_input = yy_options.input;
    var yy_field = yy_options.field;
    var yy_error = yy_options.error;
    var yy_ctx = yy_canvas ? yy_canvas.getContext('2d') : null;
    var yy_code = '';
    var yy_dpr = Math.min(window.devicePixelRatio || 1, 2);
    var yy_width = 120;
    var yy_height = 44;

    function yy_generate() {
      var yy_value = '';
      for (var yy_i = 0; yy_i < 4; yy_i++) {
        yy_value += yy_chars.charAt(yy_randomInt(0, yy_chars.length - 1));
      }
      return yy_value;
    }

    function yy_draw() {
      if (!yy_ctx) return;

      yy_canvas.width = yy_width * yy_dpr;
      yy_canvas.height = yy_height * yy_dpr;
      yy_ctx.setTransform(yy_dpr, 0, 0, yy_dpr, 0, 0);
      yy_ctx.clearRect(0, 0, yy_width, yy_height);

      yy_ctx.fillStyle = '#f2f6f2';
      yy_ctx.fillRect(0, 0, yy_width, yy_height);

      /* 干扰线 */
      for (var yy_l = 0; yy_l < 3; yy_l++) {
        yy_ctx.beginPath();
        yy_ctx.moveTo(yy_randomInt(0, yy_width), yy_randomInt(0, yy_height));
        yy_ctx.lineTo(yy_randomInt(0, yy_width), yy_randomInt(0, yy_height));
        yy_ctx.strokeStyle = 'rgba(79, 154, 114, 0.2)';
        yy_ctx.lineWidth = 1;
        yy_ctx.stroke();
      }

      /* 4 位字符 */
      for (var yy_i = 0; yy_i < yy_code.length; yy_i++) {
        var yy_x = 16 + yy_i * 26 + yy_randomInt(-3, 3);
        var yy_y = 30 + yy_randomInt(-3, 3);
        var yy_angle = (Math.random() - 0.5) * 0.5;

        yy_ctx.save();
        yy_ctx.translate(yy_x, yy_y);
        yy_ctx.rotate(yy_angle);
        yy_ctx.font = 'bold 22px "PingFang SC", "Microsoft YaHei", sans-serif';
        yy_ctx.textBaseline = 'middle';
        yy_ctx.fillStyle = yy_colors[yy_randomInt(0, yy_colors.length - 1)];
        yy_ctx.fillText(yy_code.charAt(yy_i), 0, 0);
        yy_ctx.restore();
      }

      /* 噪点 */
      for (var yy_d = 0; yy_d < 26; yy_d++) {
        yy_ctx.fillStyle = 'rgba(90, 120, 110, 0.22)';
        yy_ctx.fillRect(yy_randomInt(0, yy_width), yy_randomInt(0, yy_height), 1.5, 1.5);
      }
    }

    function yy_clearError() {
      if (yy_field) yy_field.classList.remove('is-error');
      if (yy_error) {
        yy_error.textContent = '';
        yy_error.classList.remove('is-show');
      }
    }

    function yy_showError(yy_message) {
      if (yy_field) {
        yy_field.classList.remove('is-error');
        void yy_field.offsetWidth;
        yy_field.classList.add('is-error');
      }
      if (yy_error) {
        yy_error.textContent = yy_message;
        yy_error.classList.add('is-show');
      }
    }

    function yy_refresh() {
      yy_code = yy_generate();
      if (yy_input) yy_input.value = '';
      yy_clearError();
      yy_draw();
    }

    function yy_validate() {
      var yy_value = yy_input ? yy_input.value.trim().toUpperCase() : '';

      if (!yy_value) {
        yy_showError('请输入验证码');
        return false;
      }

      if (yy_value !== yy_code) {
        yy_refresh();
        yy_showError('验证码错误，请重试');
        return false;
      }

      yy_clearError();
      return true;
    }

    if (yy_canvas) {
      yy_canvas.addEventListener('click', yy_refresh);
      yy_canvas.addEventListener('keydown', function (yy_event) {
        if (yy_event.key === 'Enter' || yy_event.key === ' ') {
          yy_event.preventDefault();
          yy_refresh();
        }
      });
    }

    yy_refresh();

    return {
      refresh: yy_refresh,
      validate: yy_validate,
      getCode: function () { return yy_code; }
    };
  }

  window.yy_createCaptcha = yy_createCaptcha;
})();
