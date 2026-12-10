/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
  文件：前端统一 API 基地址配置
  说明：
  - 本地开发默认同源（空字符串），即 http://localhost:8323
  - GitHub Pages 等静态部署时，把 YY_API_PUBLIC_BASE 改为已部署的公网后端地址
  - 也可在浏览器控制台执行 localStorage.setItem('yy_api_base', 'https://你的后端地址') 临时覆盖
*/
(function () {
  'use strict';

  /* 公网后端地址：部署 Node 后端后在这里填写，例如 https://api.example.com */
  var YY_API_PUBLIC_BASE = '';

  var yy_host = window.location.hostname || '';
  var yy_isLocal = yy_host === 'localhost' ||
    yy_host === '127.0.0.1' ||
    /^192\.168\./.test(yy_host) ||
    /^10\./.test(yy_host);

  var yy_saved = '';
  try {
    yy_saved = window.localStorage.getItem('yy_api_base') || '';
  } catch (yy_err) {
    yy_saved = '';
  }

  var yy_base = yy_saved || (yy_isLocal ? '' : YY_API_PUBLIC_BASE);
  yy_base = String(yy_base || '').replace(/\/+$/, '');

  window.YY_API_BASE = yy_base;

  window.YY_API = function (yy_path) {
    var yy_value = String(yy_path || '');
    if (!yy_value) return yy_base;
    if (/^https?:\/\//i.test(yy_value)) return yy_value;
    return yy_base + (yy_value.charAt(0) === '/' ? yy_value : '/' + yy_value);
  };

  if (!yy_isLocal && !yy_base) {
    console.warn('[API] 当前为静态部署，尚未配置公网后端地址。' +
      '请修改 js/yy_api_config.js 的 YY_API_PUBLIC_BASE，或设置 localStorage.yy_api_base。');
  }
})();
