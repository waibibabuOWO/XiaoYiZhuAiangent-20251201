const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function createTestUser() {
  try {
    console.log('创建测试用户...');
    
    // 创建新用户
    const registerRes = await axios.post(`${API_BASE}/auth/register`, {
      email: 'test@example.com',
      password: 'password123',
      name: '测试用户',
      username: 'testuser',
      role: 'user'
    });
    
    console.log('测试用户创建成功:', registerRes.data);
    console.log('用户ID:', registerRes.data.user.id);
    console.log('邮箱:', registerRes.data.user.email);
    
    return registerRes.data;
  } catch (error) {
    console.error('创建测试用户失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
      if (error.response.status === 400 && error.response.data.message === '该邮箱已被注册') {
        console.log('测试用户已存在');
        return null;
      }
    }
    process.exit(1);
  }
}

createTestUser().then(() => {
  console.log('操作完成');
  process.exit(0);
});