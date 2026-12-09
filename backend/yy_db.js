/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  睡眠页轮播图数据库连接池：
  - 使用 dotenv 读取 backend/.env 中的 DB_USER、DB_PASSWORD、DB_HOST、DB_NAME
  - 使用 mysql2/promise，供路由复用
*/

const yy_path = require('path');
const yy_mysql = require('mysql2/promise');

// 明确读取 backend/.env，避免受启动目录影响
require('dotenv').config({ path: yy_path.join(__dirname, '.env') });

const yy_pool = yy_mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'yy_project3',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

module.exports = yy_pool;
