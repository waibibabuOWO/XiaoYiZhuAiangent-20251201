// 真实前端环境测试脚本
// 这个脚本模拟Angular的HTTP客户端和localStorage环境，测试getCategories方法

const axios = require('axios');

// 模拟localStorage
const localStorage = {
  _data: {},
  getItem(key) {
    return this._data[key] || null;
  },
  setItem(key, value) {
    this._data[key] = String(value);
  },
  removeItem(key) {
    delete this._data[key];
  },
  clear() {
    this._data = {};
  }
};

// 提取API常量和存储键
const BASE_URL = 'http://localhost:5000/api/conversations';
const API_URL = 'http://localhost:5000/api';
const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info'
};

// 模拟AuthService
class MockAuthService {
  getAuthHeaders() {
    // 模拟HttpHeaders的基本功能
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  
  setAuthData(loginResponse) {
    // 模拟setAuthData方法
    const accessToken = loginResponse.access_token || loginResponse.token;
    const refreshToken = loginResponse.refresh_token;
    const expiresIn = loginResponse.expires_in || 3600;
    
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    
    // 存储用户信息
    if (loginResponse.user) {
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(loginResponse.user));
    }
  }
}

// 模拟ConversationService
class MockConversationService {
  constructor() {
    this.authService = new MockAuthService();
    this.baseUrl = BASE_URL;
    this.apiUrl = API_URL;
  }
  
  async getCategories() {
    try {
      const headers = this.authService.getAuthHeaders();
      console.log('发送请求的认证头:', headers);
      
      const response = await axios.get(`${this.apiUrl}/categories`, {
        headers: headers
      });
      
      console.log('获取分类成功，响应数据:', response.data);
      return response.data;
    } catch (error) {
      console.error('获取分类失败:', error.response ? error.response.data : error.message);
      throw error;
    }
  }
  
  async login(email, password) {
    try {
      const response = await axios.post(`${this.apiUrl}/auth/login`, {
        email,
        password
      });
      
      console.log('登录成功，响应数据:', response.data);
      this.authService.setAuthData(response.data);
      return response.data;
    } catch (error) {
      console.error('登录失败:', error.response ? error.response.data : error.message);
      throw error;
    }
  }
}

// 测试函数
async function runTests() {
  console.log('=== 真实前端环境测试 ===\n');
  
  const conversationService = new MockConversationService();
  
  // 1. 测试未登录状态下的请求
  console.log('1. 测试未登录状态下的请求...');
  try {
    await conversationService.getCategories();
    console.log('未登录状态下请求成功（这可能是一个问题）');
  } catch (error) {
    console.log('未登录状态下请求失败（预期行为）');
  }
  
  // 2. 测试登录功能
  console.log('\n2. 测试登录功能...');
  try {
    // 请使用实际的测试账号
    await conversationService.login('1234@1234.com', '12345678');
    console.log('登录成功');
    
    // 3. 测试登录后的请求
    console.log('\n3. 测试登录后的请求...');
    try {
      const categories = await conversationService.getCategories();
      console.log('获取分类成功，分类列表:', categories);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  } catch (error) {
    console.error('登录失败:', error);
    
    // 如果登录失败，我们可以手动设置一个token来测试
    console.log('\n4. 测试手动设置token后的请求...');
    try {
      // 手动设置token（请替换为实际有效的token）
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MzY5MTFiNGY3OWMyM2UxY2FjMDdmOSIsImVtYWlsIjoiMTIzNEAxMjM0LmNvbSIsInJvbGUiOiJzaG9wX293bmVyIiwic2hvcF9pZCI6IjY5MzY5MTFiNGY3OWMyM2UxY2FjMDdmNiIsImlhdCI6MTc2NTE5NjgxMiwiZXhwIjoxNzY1MjgzMjEyfQ.oLKfapftJwfLIImYgRCoB5rZ6CDTJbvNvccqztLlCxk');
      console.log('手动设置token成功');
      
      const categories = await conversationService.getCategories();
      console.log('获取分类成功，分类列表:', categories);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  }
  
  console.log('\n=== 所有测试完成 ===');
}

// 运行测试
runTests();
