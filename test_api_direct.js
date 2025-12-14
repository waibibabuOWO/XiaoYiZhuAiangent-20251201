const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';
const TEST_CONVERSATION_ID = '693a50ae848e59a9e59f0be5'; // 从后端日志中获取的会话ID

// 创建axios实例
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 直接获取会话消息（不使用认证）
async function testGetConversationMessages() {
  try {
    const response = await apiClient.get(`/conversations/${TEST_CONVERSATION_ID}/messages`);
    console.log('获取会话消息成功，响应格式:', Object.keys(response.data));
    console.log('消息数量:', response.data.items?.length || response.data.length);
    console.log('完整响应:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('获取会话消息失败:', error.response?.data?.message || error.message);
    console.error('错误状态码:', error.response?.status);
    console.error('错误详情:', error.response?.data);
    throw error;
  }
}

// 获取会话列表（不使用认证）
async function testGetConversations() {
  try {
    const response = await apiClient.get('/conversations');
    console.log('获取会话列表成功，响应格式:', Object.keys(response.data));
    console.log('会话数量:', response.data.items?.length || response.data.length);
    return response.data;
  } catch (error) {
    console.error('获取会话列表失败:', error.response?.data?.message || error.message);
    console.error('错误状态码:', error.response?.status);
    console.error('错误详情:', error.response?.data);
    throw error;
  }
}

// 主测试函数
async function main() {
  try {
    console.log('=== 开始测试API响应格式 ===');
    
    // 测试获取会话列表
    console.log('\n1. 测试获取会话列表:');
    await testGetConversations();
    
    // 测试获取会话消息
    console.log('\n2. 测试获取会话消息:');
    await testGetConversationMessages();
    
    console.log('\n=== 测试完成 ===');
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 运行测试
main();