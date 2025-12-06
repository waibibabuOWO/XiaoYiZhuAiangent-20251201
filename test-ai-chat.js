const axios = require('axios');

// 配置
const API_URL = 'http://localhost:5000/api';

// 测试AI聊天功能
const testAIChat = async () => {
  try {
    console.log('开始测试登录...');
    
    // 首先登录获取有效令牌
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: '123@123.com',
      password: '123'
    });
    
    const token = loginResponse.data.access_token;
    console.log('登录成功! 令牌:', token.substring(0, 50) + '...');
    
    console.log('开始测试创建会话...');
    
    // 使用获取的令牌发送创建会话请求
    const conversationResponse = await axios.post(`${API_URL}/conversations`, {
      user_name: '测试用户',
      initial_message: '你好，我想咨询一些问题',
      customer_info: {
        name: '测试用户',
        email: 'test_customer@example.com'
      }
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('创建会话成功!');
    console.log('会话ID:', conversationResponse.data._id);
    
    // 测试AI聊天
    console.log('\n开始测试AI聊天...');
    
    // 直接调用AI聊天接口（不需要认证）
    const aiChatResponse = await axios.post(`${API_URL}/ai/chat`, {
      message: '你好，我想了解你们的产品',
      conversation_id: conversationResponse.data._id
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('AI聊天请求成功!');
    console.log('AI响应:', JSON.stringify(aiChatResponse.data, null, 2));
    
  } catch (error) {
    console.error('测试失败:', error);
    console.error('错误名称:', error.name);
    console.error('错误消息:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('请求发送了但没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.config);
    }
    console.error('错误堆栈:', error.stack);
  }
};

// 运行测试
testAIChat();