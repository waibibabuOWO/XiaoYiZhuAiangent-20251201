const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';
const TEST_EMAIL = '123@123.com';
const TEST_PASSWORD = '123';

// 创建axios实例
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 登录获取token
async function login() {
  try {
    const response = await apiClient.post('/auth/login', {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    console.log('登录成功，获取到token:', response.data.access_token);
    return response.data.access_token;
  } catch (error) {
    console.error('登录失败:', error.response?.data?.message || error.message);
    throw error;
  }
}

// 获取会话列表
async function getConversations(token) {
  try {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    const response = await apiClient.get('/conversations');
    console.log('获取会话列表成功，响应格式:', Object.keys(response.data));
    console.log('会话数量:', response.data.items?.length || response.data.length);
    return response.data;
  } catch (error) {
    console.error('获取会话列表失败:', error.response?.data?.message || error.message);
    throw error;
  }
}

// 获取会话消息
async function getConversationMessages(token, conversationId) {
  try {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    const response = await apiClient.get(`/conversations/${conversationId}/messages`);
    console.log('获取会话消息成功，响应格式:', Object.keys(response.data));
    console.log('消息数量:', response.data.items?.length || response.data.length);
    return response.data;
  } catch (error) {
    console.error('获取会话消息失败:', error.response?.data?.message || error.message);
    console.error('错误状态码:', error.response?.status);
    console.error('错误详情:', error.response?.data);
    throw error;
  }
}

// 主测试函数
async function main() {
  try {
    console.log('=== 开始测试消息API ===');
    
    // 登录
    const token = await login();
    
    // 获取会话列表
    const conversations = await getConversations(token);
    
    // 如果有会话，获取第一条会话的消息
    if (conversations.items && conversations.items.length > 0) {
      const firstConversationId = conversations.items[0].id;
      console.log(`\n测试获取会话 ${firstConversationId} 的消息:`);
      await getConversationMessages(token, firstConversationId);
    } else if (conversations.length > 0) {
      const firstConversationId = conversations[0].id;
      console.log(`\n测试获取会话 ${firstConversationId} 的消息:`);
      await getConversationMessages(token, firstConversationId);
    } else {
      console.log('没有找到会话，无法测试消息获取');
    }
    
    console.log('\n=== 测试完成 ===');
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 运行测试
main();