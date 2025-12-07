const axios = require('axios');

// 模拟前端环境变量
const environment = {
  apiUrl: 'http://localhost:5000'
};

// 模拟前端AuthService的baseUrl和userUrl
const baseUrl = `${environment.apiUrl}/api/auth`;
const userUrl = `${environment.apiUrl}/api/users`;

// 测试用户凭据（使用数据库中存在的用户）
const testUser = {
  email: '123@123.com',
  password: '123'
};

// 模拟前端localStorage
const localStorage = {
  data: {},
  setItem(key, value) {
    this.data[key] = value;
  },
  getItem(key) {
    return this.data[key] || null;
  }
};

// 模拟前端登录流程
async function simulateFrontendLogin() {
  try {
    console.log('=== 开始模拟前端登录流程 ===');
    
    // 1. 发送登录请求
    console.log(`1. 发送登录请求到: ${baseUrl}/login`);
    const loginResponse = await axios.post(`${baseUrl}/login`, {
      email: testUser.email,
      password: testUser.password
    });
    
    console.log('2. 登录成功，后端返回数据:', loginResponse.data);
    
    // 2. 模拟前端处理登录响应
    const token = loginResponse.data.access_token;
    const refreshToken = loginResponse.data.refresh_token;
    const user = loginResponse.data.user;
    
    console.log('3. 前端处理登录响应:');
    console.log('   - 提取的token:', token ? '✓ 已获取' : '✗ 未获取');
    console.log('   - 提取的refresh_token:', refreshToken ? '✓ 已获取' : '✗ 未获取');
    console.log('   - 提取的用户信息:', user ? '✓ 已获取' : '✗ 未获取');
    
    // 3. 模拟前端存储认证信息到localStorage
    localStorage.setItem('auth_token', token);
    localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('user_info', JSON.stringify(user));
    
    console.log('4. 认证信息已存储到localStorage');
    
    // 4. 模拟前端发送获取用户信息请求
    console.log(`5. 发送获取用户信息请求到: ${userUrl}/profile`);
    const profileResponse = await axios.get(`${userUrl}/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('6. 获取用户信息成功:', profileResponse.data);
    
    console.log('=== 测试完成: 登录和获取用户信息流程正常 ===');
    
  } catch (error) {
    console.error('=== 测试失败 ===');
    console.error('错误信息:', error.response ? error.response.data : error.message);
  }
}

// 运行测试
simulateFrontendLogin();