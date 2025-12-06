// 测试Coze API调用，验证用户输入是否正确传递
const axios = require('axios');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
const envPath = path.resolve(__dirname, 'server/.env');
dotenv.config({ path: envPath });

// Coze API配置
const COZE_API_KEY = process.env.COZE_API_KEY;
const COZE_BOT_ID = process.env.COZE_BOT_ID;
const COZE_BASE_URL = 'https://api.coze.cn/open_api/v2';

// 测试用户输入
const testUserInput = '你好，我想了解你们的产品';

async function testCozeAPI() {
  try {
    console.log('开始测试Coze API调用...');
    console.log('API Key:', COZE_API_KEY ? '已配置' : '未配置');
    console.log('Bot ID:', COZE_BOT_ID);
    console.log('测试用户输入:', testUserInput);
    
    // 创建请求数据
    const requestData = {
      bot_id: COZE_BOT_ID,
      query: testUserInput,
      user_id: `test_user_${Date.now()}`,
      stream: false,
      conversation_id: undefined
    };
    
    // 创建请求配置
    const config = {
      headers: {
        'Authorization': `Bearer ${COZE_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 30000
    };
    
    // 调用Coze API
    console.log('\n发送API请求...');
    console.log('URL:', `${COZE_BASE_URL}/chat/completions`);
    console.log('请求体:', JSON.stringify(requestData, null, 2));
    
    const response = await axios.post(
      `${COZE_BASE_URL}/chat/completions`,
      requestData,
      config
    );
    
    // 处理响应
    console.log('\nAPI响应成功!');
    console.log('状态码:', response.status);
    console.log('响应体:', JSON.stringify(response.data, null, 2));
    
    // 检查响应中是否包含用户输入
    if (response.data.data && response.data.data.messages) {
      console.log('\nAI回复:', response.data.data.messages[0].content);
    }
    
    console.log('\n测试完成!');
    return true;
  } catch (error) {
    console.error('\nAPI调用失败:');
    console.error('错误信息:', error.message);
    
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('请求已发送，但没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.message);
    }
    
    console.error('\n测试失败!');
    return false;
  }
}

// 执行测试
testCozeAPI();
