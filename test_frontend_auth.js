// 前端认证测试脚本
// 这个脚本模拟前端的认证流程，测试token的存储和API请求

const fs = require('fs');
const path = require('path');
const axios = require('axios');

// 读取常量文件
const constantsPath = path.join(__dirname, 'src', 'shared', 'constants.ts');
const constantsContent = fs.readFileSync(constantsPath, 'utf8');

// 提取API常量和存储键
const BASE_URL = 'http://localhost:5000/api';
const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info'
};

// 模拟localStorage
const localStorage = {
  data: {},
  getItem(key) {
    return this.data[key];
  },
  setItem(key, value) {
    this.data[key] = value;
  },
  removeItem(key) {
    delete this.data[key];
  },
  clear() {
    this.data = {};
  }
};

// 测试函数
async function runTests() {
  console.log('=== 前端认证流程测试 ===\n');
  
  // 1. 测试登录
  console.log('1. 测试登录...');
  try {
    // 首先获取所有用户，找到一个测试用户
    console.log('   - 获取所有用户...');
    const usersResponse = await axios.get(`${BASE_URL}/test/users`);
    console.log('   - 所有用户:', usersResponse.data);
    
    if (usersResponse.data.length === 0) {
      console.error('   - 错误: 数据库中没有用户');
      return;
    }
    
    // 使用第一个用户进行测试
    const testUser = usersResponse.data[0];
    const testEmail = testUser.email || testUser.username;
    
    // 假设密码都是 'password123'，如果不是可以修改
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: testEmail,
      password: 'password123'
    });
    
    console.log('   - 登录成功:', loginResponse.data);
    
    // 2. 测试token存储
    console.log('\n2. 测试token存储...');
    const accessToken = loginResponse.data.access_token;
    const userInfo = loginResponse.data.user;
    
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
    
    console.log('   - Token存储成功:', localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN));
    console.log('   - 用户信息存储成功:', JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_INFO)));
    
    // 3. 测试API请求（带认证头）
    console.log('\n3. 测试API请求（带认证头）...');
    
    // 模拟前端的getAuthHeaders方法
    function getAuthHeaders() {
      const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      return {
        'Authorization': `Bearer ${token}`
      };
    }
    
    // 测试获取分类列表
    console.log('   - 测试获取分类列表...');
    try {
      const categoriesResponse = await axios.get(`${BASE_URL}/categories`, {
        headers: getAuthHeaders()
      });
      console.log('   - 获取分类列表成功:', categoriesResponse.data);
    } catch (error) {
      console.error('   - 获取分类列表失败:', error.message);
      if (error.response) {
        console.error('   - 响应数据:', error.response.data);
        console.error('   - 状态码:', error.response.status);
      }
    }
    
    // 测试获取会话列表
    console.log('   - 测试获取会话列表...');
    try {
      const conversationsResponse = await axios.get(`${BASE_URL}/conversations`, {
        headers: getAuthHeaders()
      });
      console.log('   - 获取会话列表成功:', conversationsResponse.data);
    } catch (error) {
      console.error('   - 获取会话列表失败:', error.message);
      if (error.response) {
        console.error('   - 响应数据:', error.response.data);
        console.error('   - 状态码:', error.response.status);
      }
    }
    
    // 4. 测试无效token
    console.log('\n4. 测试无效token...');
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'invalid-token');
    
    try {
      await axios.get(`${BASE_URL}/categories`, {
        headers: getAuthHeaders()
      });
      console.log('   - ERROR: 无效token应该返回401错误');
    } catch (error) {
      console.log('   - 预期的401错误:', error.response?.data?.message || error.message);
    }
    
    console.log('\n=== 所有测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    if (error.response) {
      console.error('响应数据:', error.response.data);
      console.error('状态码:', error.response.status);
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('请求发送了但没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.message);
    }
  }
}

// 运行测试
runTests();
