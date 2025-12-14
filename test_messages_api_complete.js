// 完整的消息API测试脚本
const fetch = require('node-fetch');

// 配置
const API_URL = 'http://localhost:5000/api';
const USER_CREDENTIALS = {
  email: 'test_ai_user@example.com',  // 使用现有的测试用户邮箱
  password: 'password123'     // 已知的测试用户密码
};

// 存储认证信息
let authToken = '';
let testConversationId = '';

// 步骤1: 登录获取JWT令牌
async function login() {
  try {
    console.log('=== 步骤1: 登录获取JWT令牌 ===');
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(USER_CREDENTIALS)
    });

    console.log('登录响应状态:', response.status, response.statusText);
    const data = await response.json();
    console.log('登录响应数据:', JSON.stringify(data, null, 2));

    if (!response.ok) {
      throw new Error(`登录失败: ${response.status} ${response.statusText}`);
    }

    // 检查响应中是否有token字段
    if (data.token) {
      authToken = data.token;
      console.log('✅ 登录成功');
      console.log('令牌:', authToken.substring(0, 20) + '...');
      return true;
    } else if (data.access_token) {
      authToken = data.access_token;
      console.log('✅ 登录成功 (使用access_token)');
      console.log('令牌:', authToken.substring(0, 20) + '...');
      return true;
    } else {
      throw new Error('登录响应中没有token或access_token字段');
    }
  } catch (error) {
    console.error('❌ 登录失败:', error.message);
    return false;
  }
}

// 步骤2: 获取对话列表
async function getConversations() {
  try {
    console.log('\n=== 步骤2: 获取对话列表 ===');
    const response = await fetch(`${API_URL}/conversations`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!response.ok) {
      throw new Error(`获取对话列表失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ 获取对话列表成功，共找到 ${data.conversations?.length || 0} 条对话`);
    
    if (data.conversations && data.conversations.length > 0) {
      // 选择第一个对话作为测试对象
      testConversationId = data.conversations[0].id || data.conversations[0]._id;
      console.log('选择的测试对话ID:', testConversationId);
      return true;
    } else {
      console.warn('⚠️  未找到任何对话');
      return false;
    }
  } catch (error) {
    console.error('❌ 获取对话列表失败:', error.message);
    return false;
  }
}

// 步骤3: 测试获取对话消息的不同API端点
async function testMessageEndpoints() {
  if (!testConversationId) {
    console.error('❌ 没有可用的对话ID，无法测试消息API');
    return;
  }

  console.log('\n=== 步骤3: 测试消息API端点 ===');
  console.log('测试对话ID:', testConversationId);

  // 定义要测试的API端点
  const endpoints = [
    { name: '查询参数方式', url: `${API_URL}/messages?conversation_id=${testConversationId}` },
    { name: '路径参数方式', url: `${API_URL}/messages/conversation/${testConversationId}` }
  ];

  // 测试每个端点
  for (const endpoint of endpoints) {
    try {
      console.log(`\n🔍 测试 ${endpoint.name}:`);
      console.log(`   URL: ${endpoint.url}`);
      
      const response = await fetch(endpoint.url, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      console.log(`   状态码: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`   ✅ 请求成功`);
        console.log(`   消息数量: ${data.items?.length || data.count || data.messages?.length || 0}`);
        
        // 显示前几条消息的摘要
        const messages = data.items || data.messages;
        if (messages && messages.length > 0) {
          console.log(`   前3条消息:`);
          messages.slice(0, 3).forEach((msg, index) => {
            console.log(`   ${index + 1}. [${msg.sender_type}] ${msg.content.substring(0, 50)}${msg.content.length > 50 ? '...' : ''}`);
          });
        }
      } else {
        console.log(`   ❌ 请求失败: ${response.statusText}`);
        const errorData = await response.json().catch(() => ({}));
        if (errorData.message) {
          console.log(`   错误信息: ${errorData.message}`);
        }
      }
    } catch (error) {
      console.error(`   ❌ 测试 ${endpoint.name} 时发生错误:`, error.message);
    }
  }
}

// 执行完整测试流程
async function runCompleteTest() {
  try {
    console.log('开始完整的消息API测试流程\n');
    
    // 步骤1: 登录
    const loginSuccess = await login();
    if (!loginSuccess) {
      console.error('\n❌ 测试失败: 无法登录获取令牌');
      return;
    }
    
    // 步骤2: 获取对话列表
    const conversationsSuccess = await getConversations();
    if (!conversationsSuccess) {
      console.error('\n❌ 测试失败: 无法获取对话列表');
      return;
    }
    
    // 步骤3: 测试消息API
    await testMessageEndpoints();
    
    console.log('\n=== 测试流程完成 ===');
  } catch (error) {
    console.error('\n❌ 测试流程发生错误:', error.message);
  }
}

// 执行测试
runCompleteTest();