// 测试通用会话创建接口
const axios = require('axios');

// 配置
const API_URL = 'http://localhost:5000/api';
const TEST_EMAIL = '12345@12345.com'; // shop_owner角色用户
const TEST_PASSWORD = 'password123'; // 默认密码

async function testGenericConversation() {
  try {
    // 1. 登录获取令牌
    console.log('正在登录...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    
    const token = loginResponse.data.access_token;
    console.log('登录成功，获取令牌:', token);
    
    // 2. 创建通用会话
    console.log('\n正在创建通用会话...');
    const conversationResponse = await axios.post(`${API_URL}/conversations`, {
      user_name: '测试用户',
      initial_message: '你好，我想咨询一些问题',
      related: {
        product_id: 'prod123',
        product_name: '测试产品'
      }
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('会话创建成功:', conversationResponse.data);
    
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
    process.exit(1);
  }
}

testGenericConversation();