// 测试删除对话API
const axios = require('axios');
const API_BASE = 'http://localhost:5000/api';

// 测试用户登录
async function login() {
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    return response.data.access_token;
  } catch (error) {
    console.error('登录失败:', error.response?.data || error.message);
    throw error;
  }
}

// 测试获取对话列表
async function getConversations(token) {
  try {
    const response = await axios.get(`${API_BASE}/conversations`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('获取对话列表失败:', error.response?.data || error.message);
    throw error;
  }
}

// 测试创建对话
async function createConversation(token) {
  try {
    const response = await axios.post(`${API_BASE}/conversations`, {
      title: '测试对话',
      category_id: null,
      type: 'normal'
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('创建对话失败:', error.response?.data || error.message);
    throw error;
  }
}

// 测试删除对话
async function deleteConversation(token, conversationId) {
  try {
    const response = await axios.delete(`${API_BASE}/conversations/${conversationId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('删除对话失败:', error.response?.data || error.message);
    throw error;
  }
}

// 主函数
async function main() {
  try {
    console.log('开始测试删除对话API...');
    
    // 登录获取token
    const token = await login();
    console.log('登录成功，获取到token:', token);
    
    // 获取对话列表
    const conversations = await getConversations(token);
    console.log('获取到对话列表:', conversations.conversations.length, '个对话');
    
    // 检查是否有对话可以删除
    let conversationToDelete;
    if (conversations.conversations.length === 0) {
      console.log('没有可用的对话可以删除，先创建一个测试对话');
      const newConversation = await createConversation(token);
      console.log('创建对话成功:', newConversation);
      conversationToDelete = newConversation;
    } else {
      // 选择第一个对话进行删除
      conversationToDelete = conversations.conversations[0];
    }
    // 使用正确的ID字段名
    const conversationId = conversationToDelete._id;
    console.log('选择删除的对话:', conversationId, conversationToDelete.title || '无标题');
    
    // 删除对话
    const deleteResult = await deleteConversation(token, conversationId);
    console.log('删除对话成功:', deleteResult);
    
    console.log('测试完成，删除对话API工作正常！');
  } catch (error) {
    console.error('测试失败:', error.message);
  }
}

main();