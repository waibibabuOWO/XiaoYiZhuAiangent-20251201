const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 从.env文件读取配置
require('dotenv').config();

// 测试配置
const API_BASE_URL = 'http://localhost:5000/api';

// 获取所有用户（测试用）
async function getAllUsers() {
  try {
    const response = await axios.get(`${API_BASE_URL}/test/users`);
    console.log('\n数据库中的用户列表:');
    response.data.forEach(user => {
      console.log(`- ${user.email || user.username} (${user.password_hash ? '[密码已加密]' : '[无密码]'})`);
    });
    return response.data;
  } catch (error) {
    console.error('获取用户列表失败:', error.response?.data?.message || error.message);
    return [];
  }
}

// 登录获取JWT令牌
async function login(email, password) {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: email,
      password: password
    });
    console.log(`登录成功(${email})，获取到令牌`);
    return response.data.access_token;
  } catch (error) {
    console.error(`登录失败(${email}):`, error.response?.data?.message || error.message);
    return null;
  }
}

// 获取会话列表
async function getConversations(token) {
  try {
    const response = await axios.get(`${API_BASE_URL}/conversations`, {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { page: 1, page_size: 10 }
    });
    console.log('\n会话列表API响应格式:');
    console.log('是否包含conversations字段:', 'conversations' in response.data);
    console.log('是否包含items字段:', 'items' in response.data);
    console.log('是否包含分页信息:', 'total' in response.data && 'limit' in response.data && 'offset' in response.data);
    return response.data.conversations || response.data.items || [];
  } catch (error) {
    console.error('获取会话列表失败:', error.response?.data?.message || error.message);
    return [];
  }
}

// 获取消息列表
async function getMessages(token, conversationId) {
  try {
    const response = await axios.get(`${API_BASE_URL}/messages`, {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { conversation_id: conversationId, page: 1, page_size: 20 }
    });
    console.log('\n消息列表API响应格式:');
    console.log('是否包含items字段:', 'items' in response.data);
    console.log('是否包含messages字段:', 'messages' in response.data);
    console.log('是否包含分页信息:', 'total' in response.data && 'limit' in response.data && 'offset' in response.data);
    
    const messages = response.data.items || response.data.messages || [];
    console.log(`获取到 ${messages.length} 条消息`);
    return messages;
  } catch (error) {
    console.error('获取消息列表失败:', error.response?.data?.message || error.message);
    return [];
  }
}

// 主测试函数
async function runTests() {
  console.log('开始测试消息API...');
  
  // 1. 获取所有用户
  const users = await getAllUsers();
  
  // 2. 尝试登录普通用户
  let token = await login('123@123.com', '123');
  
  // 如果普通用户登录失败，尝试登录商家用户
  if (!token) {
    token = await login('1234@1234.com', '1234');
  }
  
  // 如果登录仍然失败，退出测试
  if (!token) {
    console.error('\n无法登录任何用户，测试终止');
    process.exit(1);
  }
  
  // 3. 获取会话列表
  const conversations = await getConversations(token);
  
  if (conversations.length === 0) {
    console.log('\n没有找到会话，无法测试消息加载');
    console.log('\n测试完成!');
    return;
  }
  
  // 4. 选择第一个会话测试消息加载
  const firstConversation = conversations[0];
  console.log(`\n测试会话: ${firstConversation.title || firstConversation._id}`);
  
  // 5. 获取消息列表
  const messages = await getMessages(token, firstConversation._id);
  
  console.log('\n测试完成!');
}

// 执行测试
runTests().catch(console.error);