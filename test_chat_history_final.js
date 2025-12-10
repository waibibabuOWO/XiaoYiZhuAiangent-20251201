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

// 创建测试会话
async function createTestConversation() {
  try {
    console.log('🔍 开始创建会话，使用的token:', ACCESS_TOKEN.substring(0, 20) + '...');
    const response = await axios.post(`${BASE_URL}/conversations`, {
      user_name: '测试用户',
      initial_message: '你好，我想咨询一下产品'
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    console.log('✅ 成功创建会话:', JSON.stringify(response.data, null, 2));
    // 从MongoDB的_id字段提取会话ID
    return response.data._id;
  } catch (error) {
    console.error('❌ 创建会话失败:', error.response?.data || error.message);
    console.error('🔍 错误详情:', JSON.stringify(error.response, null, 2));
    throw error;
  }
}

// 发送测试消息
async function sendTestMessage(conversationId, content) {
  try {
    console.log('💬 发送消息:', content);
    const response = await axios.post(`${BASE_URL}/messages/send`, {
      conversation_id: conversationId,
      content: content,
      content_type: 'text'
    }, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    console.log('✅ 发送消息成功:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ 发送消息失败:', error.response?.data || error.message);
    console.error('🔍 错误详情:', JSON.stringify(error.response, null, 2));
    throw error;
  }
}

// 获取会话消息
async function getConversationMessages(conversationId) {
  try {
    const response = await axios.get(`${BASE_URL}/conversations/${conversationId}/messages`, {
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`
      }
    });
    console.log(`✅ 成功获取会话消息，共 ${response.data.messages.length} 条`);
    return response.data.messages;
  } catch (error) {
    console.error('❌ 获取会话消息失败:', error.response?.data || error.message);
    throw error;
  }
}

// 主测试函数
async function runTest() {
  console.log('🚀 开始测试聊天记录功能...');
  
  try {
    // 1. 登录获取令牌
    await login();
    
    // 2. 创建会话
    const conversationId = await createTestConversation();
    console.log('🔍 调试信息：conversationId =', conversationId);
    console.log('🔍 调试信息：conversationId类型 =', typeof conversationId);
    
    // 3. 发送几条测试消息
    console.log('🔍 调试信息：发送消息时使用的conversationId =', conversationId);
    await sendTestMessage(conversationId, '你好，我想咨询一下产品的价格');
    await sendTestMessage(conversationId, '这款产品有什么颜色可选？');
    await sendTestMessage(conversationId, '可以发一个详细的产品介绍吗？');
    
    // 4. 获取会话消息
    const messages = await getConversationMessages(conversationId);
    
    // 5. 验证消息
    console.log('\n📋 消息列表:');
    messages.forEach((message, index) => {
      console.log(`${index + 1}. [${message.sender_name}] ${message.content} (${message.created_at})`);
    });
    
    // 6. 检查消息数量
    if (messages.length >= 4) {
      console.log('\n✅ 测试通过！聊天记录功能正常工作');
    } else {
      console.log(`\n❌ 测试失败！预期至少4条消息，实际只有${messages.length}条`);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error);
    process.exit(1);
  }
}

// 运行测试
runTest();