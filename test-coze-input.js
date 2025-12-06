// 测试Coze API输入内容传递
const axios = require('axios');
require('dotenv').config({ path: './server/.env' });

async function testCozeInput() {
  try {
    // 使用测试用户输入
    const testMessage = "你好，我想了解你们的产品价格";
    
    console.log('测试Coze API输入内容传递...');
    console.log('测试消息:', testMessage);
    console.log('');
    
    // 配置Coze API参数
    const apiKey = process.env.COZE_API_KEY;
    const botId = process.env.COZE_BOT_ID;
    const baseUrl = `https://api.coze.cn/v3/chat`;
    
    if (!apiKey || !botId) {
      console.error('缺少API密钥或机器人ID，请检查.env文件');
      return;
    }
    
    console.log('API配置:');
    console.log('API Key:', apiKey ? '已配置' : '未配置');
    console.log('Bot ID:', botId ? '已配置' : '未配置');
    console.log('Base URL:', baseUrl);
    console.log('');
    
    // 构造请求体，与coze.service.js中的格式一致
    const data = {
      bot_id: botId,
      query: testMessage,
      user_id: `user_test_${Date.now()}`,
      stream: false,
      // 添加额外的参数以确保兼容性
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: testMessage,
          message_id: `msg_test_${Date.now()}`
        }
      ]
    };
    
    console.log('请求体:');
    console.log(JSON.stringify(data, null, 2));
    console.log('');
    
    // 发送请求
    const headers = {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    };
    
    console.log('发送请求...');
    const response = await axios.post(baseUrl, data, { headers, timeout: 30000 });
    
    console.log('');
    console.log('响应状态码:', response.status);
    console.log('响应内容:');
    console.log(JSON.stringify(response.data, null, 2));
    
    console.log('');
    console.log('✅ 测试完成!');
    
    // 检查响应中是否有用户输入相关信息
    if (response.data && response.data.data) {
      console.log('');
      console.log('🔍 响应分析:');
      console.log('API请求ID:', response.data.data.id);
      console.log('会话ID:', response.data.data.conversation_id);
      console.log('是否包含用户输入信息:', response.data.data.query === testMessage ? '是' : '否');
    }
    
  } catch (error) {
    console.error('');
    console.error('❌ 测试失败:');
    console.error('错误信息:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCozeInput();
