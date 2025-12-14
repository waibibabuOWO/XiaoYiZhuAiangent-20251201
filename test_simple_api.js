const axios = require('axios');
const jwt = require('jsonwebtoken');

// 创建JWT令牌
const createJWT = (userId, role) => {
  return jwt.sign(
    { sub: userId, role: role },
    process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    { expiresIn: '1h' }
  );
};

// 测试API连接
const testApiConnection = async () => {
  try {
    // 使用测试用户ID
    const testUserId = '6934640835e45441e64fddc3';
    const token = createJWT(testUserId, 'user');
    
    console.log('测试用户ID:', testUserId);
    console.log('生成的token:', token);
    
    // 测试API连接
    const response = await axios.post('http://localhost:5000/api/ai/chat',
      { message: '测试API连接' },
      { 
        headers: { 'Authorization': `Bearer ${token}` },
        timeout: 10000 // 设置超时时间为10秒
      }
    );
    
    console.log('API响应状态:', response.status);
    console.log('API响应数据:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('API测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    } else if (error.request) {
      console.error('没有收到响应:', error.request);
    }
  }
};

testApiConnection();