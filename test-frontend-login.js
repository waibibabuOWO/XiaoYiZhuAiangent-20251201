const axios = require('axios');

// 模拟前端登录请求
async function simulateFrontendLogin() {
  try {
    // 模拟前端环境变量
    const environment = {
      apiUrl: 'http://localhost:5000'
    };
    
    // 模拟前端AuthService的baseUrl
    const baseUrl = `${environment.apiUrl}/api/auth`;
    
    console.log(`模拟前端登录请求，URL: ${baseUrl}/login`);
    
    const response = await axios.post(`${baseUrl}/login`, {
      email: '123@123.com',
      password: '123'
    });
    
    console.log('登录成功:', response.data);
  } catch (error) {
    console.error('登录失败:', error.response ? error.response.data : error.message);
  }
}

simulateFrontendLogin();