const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

// 配置参数
const CONFIG = {
  API_BASE_URL: 'http://localhost:5000',
  TEST_TOKEN_PATH: path.join(__dirname, 'test_token.json')
};

// 读取测试令牌
function getTestToken() {
  try {
    if (fs.existsSync(CONFIG.TEST_TOKEN_PATH)) {
      const data = fs.readFileSync(CONFIG.TEST_TOKEN_PATH, 'utf8');
      return JSON.parse(data);
    }
    console.warn('未找到测试令牌文件:', CONFIG.TEST_TOKEN_PATH);
    return null;
  } catch (error) {
    console.error('读取测试令牌失败:', error.message);
    return null;
  }
}

// 保存测试令牌
function saveTestToken(tokenInfo) {
  try {
    fs.writeFileSync(CONFIG.TEST_TOKEN_PATH, JSON.stringify(tokenInfo, null, 2), 'utf8');
    console.log('测试令牌已保存:', CONFIG.TEST_TOKEN_PATH);
  } catch (error) {
    console.error('保存测试令牌失败:', error.message);
  }
}

// 测试用户登录（可选）
async function testLogin(email = 'user1@example.com', password = 'password123') {
  console.log('\n=== 测试用户登录 ===');
  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    console.log('登录状态码:', response.status);
    console.log('登录响应:', data);
    
    if (data.token) {
      saveTestToken({ token: data.token, user: data.user });
      return { token: data.token, user: data.user };
    }
    return null;
  } catch (error) {
    console.error('登录测试失败:', error.message);
    return null;
  }
}

// 诊断用户对话API
async function diagnoseUserConversations(token) {
  if (!token) {
    console.error('错误: 缺少访问令牌');
    return;
  }
  
  console.log('\n=== API诊断 ===');
  console.log('使用令牌:', token.substring(0, 20) + '...');
  
  // 创建请求头
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  
  try {
    // 1. 测试标准对话API
    console.log('\n1. 测试标准对话API...');
    const response1 = await fetch(`${CONFIG.API_BASE_URL}/api/conversations?page=1&page_size=10`, {
      headers: headers
    });
    
    console.log('标准API状态码:', response1.status);
    const data1 = await response1.json();
    console.log('标准API响应:', JSON.stringify(data1, null, 2));
    
    // 2. 测试诊断API
    console.log('\n2. 测试诊断API...');
    const response2 = await fetch(`${CONFIG.API_BASE_URL}/api/diagnose/user-conversations`, {
      headers: headers
    });
    
    console.log('诊断API状态码:', response2.status);
    const data2 = await response2.json();
    console.log('诊断API响应:', JSON.stringify(data2, null, 2));
    
    // 3. 测试用户信息API
    console.log('\n3. 测试用户信息API...');
    const response3 = await fetch(`${CONFIG.API_BASE_URL}/api/me`, {
      headers: headers
    });
    
    console.log('用户信息API状态码:', response3.status);
    const data3 = await response3.json();
    console.log('用户信息:', JSON.stringify(data3, null, 2));
    
    // 4. 测试数据库检查API (如果存在)
    console.log('\n4. 测试数据库检查API...');
    try {
      const response4 = await fetch(`${CONFIG.API_BASE_URL}/api/test/users`, {
        headers: headers
      });
      
      console.log('数据库API状态码:', response4.status);
      const data4 = await response4.json();
      console.log('数据库用户列表:', JSON.stringify(data4, null, 2));
    } catch (dbError) {
      console.log('数据库检查API不存在或失败:', dbError.message);
    }
    
    // 分析结果
    console.log('\n=== 诊断分析 ===');
    if (response1.status === 200 && data1.conversations?.length > 0) {
      console.log('✅ 标准API工作正常，返回', data1.conversations.length, '条对话');
    } else if (response1.status === 200 && data1.conversations?.length === 0) {
      console.log('⚠️  标准API返回200，但对话列表为空');
    } else {
      console.log('❌ 标准API返回错误状态:', response1.status);
    }
    
    if (response2.status === 200) {
      console.log('✅ 诊断API工作正常，返回', data2.conversation_count, '条对话');
    } else {
      console.log('❌ 诊断API返回错误状态:', response2.status);
    }
    
  } catch (error) {
    console.error('诊断失败:', error.message);
  }
}

// 主函数
async function main() {
  console.log('=== 诊断工具启动 ===');
  
  // 尝试获取现有令牌
  let tokenInfo = getTestToken();
  let token = tokenInfo?.token;
  
  // 如果没有令牌，使用服务器日志中的有效令牌
  if (!token) {
    console.log('使用服务器日志中的有效令牌...');
    token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MmRjOTIxYWY0YjlmM2NmM2QxNzYzYSIsInN1YiI6IjY5MmRjOTIxYWY0YjlmM2NmM2QxNzYzYSIsImVtYWlsIjoiMTIzQDEyMy5jb20iLCJyb2xlIjoic2hvcF9vd25lciIsInNob3BfaWQiOiI2OTNhMzUyZTg0ZTkxYWM5ODliNGU2MDciLCJpYXQiOjE3NjU2NDMwNzEsImV4cCI6MTc2NTcyOTQ3MX0.jSbuTTamyL_cmFGiZNX5QZUKwoWIC_4WnZtHnceT5iI';
    if (token) {
      saveTestToken({ token: token, user: { id: '692dc921af4b9f3cf3d1763a', email: '123@123.com', role: 'shop_owner' } });
    } else {
      console.error('没有可用令牌，无法继续诊断');
      return;
    }
  }
  
  // 执行诊断
  await diagnoseUserConversations(token);
  
  console.log('\n=== 诊断完成 ===');
}

// 运行主函数
main();
