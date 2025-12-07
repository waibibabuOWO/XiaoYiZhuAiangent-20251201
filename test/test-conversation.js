const axios = require('axios');

// 配置
const API_URL = 'http://localhost:5000/api';

// 测试创建会话
const testCreateConversation = async () => {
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
    console.log('会话数据:', JSON.stringify(conversationResponse.data, null, 2));
    
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('状态码:', error.response.status);
    }
    if (error.response?.data?.stack) {
      console.error('错误堆栈:', error.response.data.stack);
    }
  }
};

// 运行测试
testCreateConversation();