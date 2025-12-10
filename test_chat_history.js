// 测试聊天记录的保存和查看功能
const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:3000/api';
const TEST_EMAIL = '1234@1234.com';
const TEST_PASSWORD = '1234';

// 全局变量
let authToken = '';
let testConversationId = '';

// 登录获取token
async function login() {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    authToken = response.data.access_token;
    console.log('✅ 登录成功，获取到token');
    return true;
  } catch (error) {
    console.error('❌ 登录失败:', error.response?.data || error.message);
    return false;
  }
}

// 创建新会话
async function createConversation() {
  try {
    const response = await axios.post(`${BASE_URL}/conversations`, {
      user_name: '测试用户',
      initial_message: '您好，我想了解一下你们的产品'
    }, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    testConversationId = response.data._id;
    console.log('✅ 创建会话成功，会话ID:', testConversationId);
    return true;
  } catch (error) {
    console.error('❌ 创建会话失败:', error.response?.data || error.message);
    return false;
  }
}

// 发送消息
async function sendMessage(message) {
  try {
    const response = await axios.post(`${BASE_URL}/ai/chat`, {
      message: message,
      conversation_id: testConversationId
    }, {
      headers: { 
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ 发送消息成功:', message);
    return true;
  } catch (error) {
    console.error('❌ 发送消息失败:', error.response?.data || error.message);
    return false;
  }
}

// 获取会话消息
async function getConversationMessages() {
  try {
    const response = await axios.get(`${BASE_URL}/conversations/${testConversationId}/messages`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    console.log('✅ 获取会话消息成功');
    console.log('消息列表:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ 获取会话消息失败:', error.response?.data || error.message);
    return [];
  }
}

// 获取会话列表
async function getConversations() {
  try {
    const response = await axios.get(`${BASE_URL}/conversations`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    console.log('✅ 获取会话列表成功');
    return response.data.conversations;
  } catch (error) {
    console.error('❌ 获取会话列表失败:', error.response?.data || error.message);
    return [];
  }
}

// 主测试函数
async function runTests() {
  console.log('开始测试聊天记录的保存和查看功能...');
  
  // 步骤1: 登录
  const loginSuccess = await login();
  if (!loginSuccess) return;
  
  // 步骤2: 创建会话
  const createSuccess = await createConversation();
  if (!createSuccess) return;
  
  // 步骤3: 发送多条消息
  const messages = [
    '您好，我想了解一下你们的产品',
    '这个产品有什么特点？',
    '价格是多少？'
  ];
  
  for (const message of messages) {
    await sendMessage(message);
    // 等待一下，避免请求过于频繁
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // 步骤4: 获取会话消息
  const messagesResult = await getConversationMessages();
  
  // 验证消息数量
  if (messagesResult.length > 0) {
    console.log(`✅ 验证成功: 会话中有 ${messagesResult.length} 条消息`);
    // 验证消息内容
    const hasUserMessage = messagesResult.some(msg => msg.sender_type === 'customer');
    const hasAiMessage = messagesResult.some(msg => msg.sender_type === 'ai');
    
    if (hasUserMessage && hasAiMessage) {
      console.log('✅ 验证成功: 会话中包含用户消息和AI消息');
    } else {
      console.error('❌ 验证失败: 会话中缺少用户消息或AI消息');
    }
  } else {
    console.error('❌ 验证失败: 会话中没有消息');
  }
  
  // 步骤5: 获取会话列表
  const conversations = await getConversations();
  const foundConversation = conversations.find(conv => conv._id === testConversationId);
  
  if (foundConversation) {
    console.log('✅ 验证成功: 会话列表中包含新创建的会话');
    console.log('会话信息:', foundConversation);
  } else {
    console.error('❌ 验证失败: 会话列表中未找到新创建的会话');
  }
  
  console.log('\n--- 测试完成 ---');
}

// 运行测试
runTests();