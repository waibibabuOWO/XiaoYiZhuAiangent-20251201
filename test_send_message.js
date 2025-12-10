const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';
const TEST_EMAIL = '123456@123456.com';
const TEST_PASSWORD = '123456';
let ACCESS_TOKEN = '';

// 登录获取JWT令牌
async function login() {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    console.log('✅ 成功登录');
    ACCESS_TOKEN = response.data.access_token;
    return ACCESS_TOKEN;
  } catch (error) {
    console.error('❌ 登录失败:', error.response?.data || error.message);
    throw error;
  }
}

// 创建会话
async function createConversation() {
  try {
    const response = await axios.post(`${BASE_URL}/conversations`, {
      user_name: '测试用户',
      initial_message: '你好，我想咨询一下产品'
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    console.log('✅ 成功创建会话，完整响应:', JSON.stringify(response.data, null, 2));
    return response.data.id || response.data.conversation?.id || response.data;
  } catch (error) {
    console.error('❌ 创建会话失败:', error.response?.data || error.message);
    throw error;
  }
}

// 直接测试发送消息API
async function testSendMessage() {
  try {
    // 1. 登录获取令牌
    await login();
    
    // 2. 创建会话
    console.log('📝 准备创建会话...');
    const response = await axios.post(`${BASE_URL}/conversations`, {
      user_name: '测试用户'
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    
    console.log('✅ 创建会话成功，完整响应:', JSON.stringify(response.data, null, 2));
    
    // 3. 提取会话ID
    let conversationId = response.data._id; // MongoDB使用_id作为默认ID字段
    if (!conversationId) {
      // 尝试从其他可能的路径获取会话ID
      conversationId = response.data.conversation?._id || response.data.id;
      if (!conversationId) {
        console.error('❌ 无法从响应中提取会话ID');
        return;
      }
    }
    
    console.log('🔍 提取到会话ID:', conversationId);
    
    // 4. 使用会话ID发送消息
    const content = '测试消息内容 - ' + new Date().toISOString();
    
    console.log('📝 准备发送消息...');
    console.log('   会话ID:', conversationId);
    console.log('   消息内容:', content);
    
    // 5. 发送消息
    const sendResponse = await axios.post(`${BASE_URL}/messages/send`, {
      conversation_id: conversationId,
      content: content,
      content_type: 'text'
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    
    console.log('✅ 发送消息成功，响应:', JSON.stringify(sendResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ 测试失败:', error.response?.data || error.message);
    if (error.response) {
      console.error('🔍 错误状态:', error.response.status);
      console.error('🔍 错误数据:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

// 运行测试
testSendMessage();