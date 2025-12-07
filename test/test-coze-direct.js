// 直接测试Coze API的脚本
const axios = require('axios');
require('dotenv').config({ path: './server/.env' });

async function testCozeAPI() {
  const apiKey = process.env.COZE_API_KEY;
  const botId = process.env.COZE_BOT_ID;
  const endpoint = 'https://api.coze.cn/open_api/v2/chat';
  
  console.log('测试Coze API配置：');
  console.log('API Key:', apiKey ? '已配置' : '未配置');
  console.log('Bot ID:', botId ? '已配置' : '未配置');
  console.log('Endpoint:', endpoint);
  
  if (!apiKey || !botId) {
    console.error('API配置不完整，无法测试');
    return;
  }
  
  try {
    console.log('\n正在调用Coze API...');
    const response = await axios.post(endpoint, {
      "conversation_id": `conv_${Date.now()}`,
      "bot_id": botId,
      "user": "123456789",
      "query": "你好，测试一下",
      "stream": false
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
      }
    });
    
    console.log('API调用成功！');
    console.log('状态码:', response.status);
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('API调用失败：');
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('错误数据:', JSON.stringify(error.response.data, null, 2));
      console.error('响应头:', JSON.stringify(error.response.headers, null, 2));
    } else if (error.request) {
      console.error('没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.message);
    }
    console.error('完整错误:', error);
  }
}

testCozeAPI();