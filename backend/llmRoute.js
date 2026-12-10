/*
  姓名：【杨阳】 | 学号：【24002120323】 |
  时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash

  AI 睡眠冥想智能推荐接口：
  - POST /api/llm/recommend
  - 接收 user_input，转发硅基流动大模型（OpenAI 兼容 chat/completions）
  - LLM_SWITCH_MOCK=true 时直接返回模拟文案，不请求大模型
  - 统一返回格式：{ code, msg, data: { content } }
*/

const yy_express = require('express');
const yy_path = require('path');
const yy_axios = require('axios');

require('dotenv').config({ path: yy_path.join(__dirname, '.env') });

const yy_router = yy_express.Router();

const YY_TIMEOUT = 20000;

function yy_success(yy_res, yy_content) {
  yy_res.json({
    code: 0,
    message: 'ok',
    msg: 'ok',
    data: { content: yy_content }
  });
}

function yy_fail(yy_res, yy_status, yy_msg) {
  yy_res.status(yy_status).json({
    code: yy_status,
    message: yy_msg,
    msg: yy_msg,
    data: { content: yy_msg }
  });
}

/* 模拟模式文案：针对常见状态给出温柔简短的推荐 */
function yy_mockContent(yy_input) {
  const yy_text = String(yy_input || '').toLowerCase();
  let yy_scene = '让身体慢慢松下来';

  if (/焦虑|紧张|心慌|不安/.test(yy_text)) {
    yy_scene = '先把注意力放回呼吸，让紧绷的肩膀松一松';
  } else if (/失眠|睡不着|清醒|入睡/.test(yy_text)) {
    yy_scene = '不必强迫自己入睡，先让房间和呼吸一起慢下来';
  } else if (/疲惫|累|没力气|困/.test(yy_text)) {
    yy_scene = '今天的你已经很努力了，先允许自己休息一会儿';
  } else if (/压力|烦|崩溃|难受/.test(yy_text)) {
    yy_scene = '把暂时解决不了的事先放在一边，今晚只照顾自己';
  }

  return '先轻轻呼一口气，' + yy_scene + '。\n\n' +
    '给你今晚的小推荐：\n' +
    '· 冥想：10 分钟「呼吸放松」，跟着呼吸慢慢数到十；\n' +
    '· 睡眠故事：《一棵杉树》，让温柔的声音陪你躺下；\n' +
    '· 白噪音：雨落屋檐，音量调低一点，像雨在窗外。\n\n' +
    '不用急着睡着，愿你先安心下来。晚安。';
}

function yy_config() {
  return {
    apiKey: String(process.env.LLM_API_KEY || '').trim(),
    baseUrl: String(process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, ''),
    model: String(process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash').trim(),
    mock: String(process.env.LLM_SWITCH_MOCK || '').toLowerCase() === 'true'
  };
}

yy_router.post('/recommend', async function (yy_req, yy_res) {
  const yy_userInput = String((yy_req.body && yy_req.body.user_input) || '').trim();

  if (!yy_userInput) {
    return yy_fail(yy_res, 400, '先告诉我你现在的状态吧，比如焦虑、失眠、疲惫或压力大。');
  }
  if (yy_userInput.length > 300) {
    return yy_fail(yy_res, 400, '描述有点长，试着用一两句话说说现在的感受吧。');
  }

  const yy_cfg = yy_config();

  /* 模拟开关：额度不足或演示时直接返回固定推荐文案 */
  if (yy_cfg.mock) {
    console.log('[LLM接口] 当前为模拟模式，不请求大模型');
    return yy_success(yy_res, yy_mockContent(yy_userInput));
  }

  if (!yy_cfg.apiKey) {
    return yy_fail(yy_res, 401, '还没有配置大模型密钥，请检查 .env 中的 LLM_API_KEY。');
  }

  const yy_messages = [
    {
      role: 'system',
      content: '你是潮汐 App 的睡眠与冥想推荐助手。请先用一句温柔的话接住用户的状态，' +
        '再分别推荐 1 个冥想练习、1 个睡眠故事、1 种白噪音，语言简短、柔软、适合睡前阅读。' +
        '总字数控制在 160 字以内，不要使用夸张营销语气，不要提供医疗诊断。'
    },
    {
      role: 'user',
      content: '我现在的状态是：' + yy_userInput
    }
  ];

  try {
    const yy_response = await yy_axios.post(
      yy_cfg.baseUrl + '/chat/completions',
      {
        model: yy_cfg.model,
        messages: yy_messages,
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 400,
        stream: false
      },
      {
        headers: {
          Authorization: 'Bearer ' + yy_cfg.apiKey,
          'Content-Type': 'application/json'
        },
        timeout: YY_TIMEOUT
      }
    );

    const yy_choices = yy_response && yy_response.data && yy_response.data.choices;
    const yy_content = yy_choices && yy_choices[0] && yy_choices[0].message && yy_choices[0].message.content;

    if (!yy_content || !String(yy_content).trim()) {
      console.error('[LLM接口] 返回格式异常：', JSON.stringify(yy_response && yy_response.data).slice(0, 300));
      return yy_fail(yy_res, 502, '大模型返回内容格式异常，请稍后再试一次。');
    }

    console.log('[LLM接口] 推荐生成成功，输入长度：' + yy_userInput.length);
    return yy_success(yy_res, String(yy_content).trim());
  } catch (yy_error) {
    const yy_status = yy_error && yy_error.response && yy_error.response.status;
    const yy_errorCode = yy_error && yy_error.code;

    console.error('[LLM接口] 请求失败：', {
      status: yy_status || '',
      code: yy_errorCode || '',
      message: yy_error && yy_error.message
    });

    if (yy_status === 401 || yy_status === 403) {
      return yy_fail(yy_res, 401, '大模型密钥无效或已失效，请检查 .env 中的 LLM_API_KEY。');
    }
    if (yy_status === 429) {
      return yy_fail(yy_res, 429, '大模型今日额度已用完，请稍后再试，或先开启模拟模式演示。');
    }
    if (yy_errorCode === 'ECONNABORTED' || /timeout/i.test(String(yy_error && yy_error.message))) {
      return yy_fail(yy_res, 504, '大模型响应超时了，请稍后再试一次。');
    }
    if (!yy_error || !yy_error.response) {
      return yy_fail(yy_res, 502, '网络连接失败，请检查网络后再试一次。');
    }
    return yy_fail(yy_res, 502, '大模型服务暂时不可用，请稍后再试一次。');
  }
});

module.exports = yy_router;
