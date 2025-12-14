const axios = require('axios');

// 使用从登录响应中获取的有效令牌
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MmRjOTIxYWY0YjlmM2NmM2QxNzYzYSIsInN1YiI6IjY5MmRjOTIxYWY0YjlmM2NmM2QxNzYzYSIsImVtYWlsIjoiMTIzQDEyMy5jb20iLCJyb2xlIjoic2hvcF9vd25lciIsInNob3BfaWQiOiI2OTNhMzUyZTg0ZTkxYWM5ODliNGU2MDciLCJpYXQiOjE3NjU2MjgyMzcsImV4cCI6MTc2NTcxNDYzN30.cvYeE2fIxUBaxeDiOBrynlaN-gUSVWVpD5vcOf245Hg';

// 调用日志API
async function testLogApi() {
  try {
    console.log('Testing log API...');
    console.log('Using token:', token);
    const response = await axios.get('http://localhost:5000/api/logs/latest', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('API response status:', response.status);
    console.log('API response data:', response.data);
    console.log('Log API test successful!');
  } catch (error) {
    console.error('Log API test failed:');
    if (error.response) {
      // 请求成功发出且服务器返回了状态码，但状态码超出了 2xx 的范围
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      console.error('Response headers:', error.response.headers);
    } else if (error.request) {
      // 请求已经成功发出，但没有收到响应
      console.error('Request made but no response received:', error.request);
    } else {
      // 发送请求时出了点问题
      console.error('Error setting up request:', error.message);
    }
  }
}

// 调用测试函数
testLogApi();