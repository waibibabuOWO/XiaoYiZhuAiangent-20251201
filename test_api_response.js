const axios = require('axios');

// 配置
const BASE_URL = 'http://localhost:5000/api';

// 硬编码的测试会话ID（从之前的调试中获取）
const TEST_CONVERSATION_ID = '693a50ae848e59a9e59f0be5';

// 测试用户凭证（根据后端日志）
const TEST_USERNAME = '123@123.com';
const TEST_PASSWORD = '123456'; // 尝试不同的密码

// 获取认证令牌（从登录接口获取）
async function getAuthToken() {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_USERNAME,  // 使用email字段而不是username
      password: TEST_PASSWORD
    });
    console.log('登录成功，响应:', response.data);
    return response.data.access_token;
  } catch (error) {
    console.error('登录失败:', error.response ? error.response.data : error.message);
    console.log('登录请求详情:', { email: TEST_USERNAME, password: TEST_PASSWORD });
    console.log('完整错误:', error);
    return null;
  }
}

// 测试获取会话消息API
// 测试获取会话列表API
const testGetConversations = async (token) => {
  if (!token) {
    console.error('没有认证令牌，无法测试获取会话列表API');
    return null;
  }

  try {
    console.log('\n测试获取会话列表...');
    
    const response = await axios.get(`${BASE_URL}/conversations?page=1&page_size=10&with_last_message=true`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('获取会话列表成功！');
    console.log('响应格式:', typeof response.data);
    console.log('响应数据:', response.data);
    
    // 返回会话列表数据
    return response.data;
  } catch (error) {
    console.error('测试获取会话列表API失败:', error.response ? error.response.data : error.message);
    console.error('错误状态码:', error.response ? error.response.status : null);
    return null;
  }
};

// 测试获取会话消息API
const testConversationMessages = async (token, conversationId) => {
  if (!token || !conversationId) {
    console.error('没有认证令牌或会话ID，无法测试获取会话消息API');
    return;
  }

  try {
    console.log(`\n测试获取会话 ${conversationId} 的消息...`);
    
    const response = await axios.get(`${BASE_URL}/conversations/${conversationId}/messages`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('获取会话消息成功！');
    console.log('响应格式:', typeof response.data);
    console.log('响应数据:', response.data);
    
    // 检查响应格式是否符合前端预期
    if (Array.isArray(response.data)) {
      console.log('响应是数组格式，前端可以直接使用');
      console.log('消息数量:', response.data.length);
    } else if (response.data.items) {
      console.log('响应是items格式，前端需要从items中获取数据');
      console.log('消息数量:', response.data.items.length);
      console.log('items内容:', response.data.items);
    } else if (response.data.messages) {
      console.log('响应是messages格式，前端需要从messages中获取数据');
      console.log('消息数量:', response.data.messages.length);
    } else {
      console.log('响应格式不符合预期:', response.data);
    }
  } catch (error) {
    console.error('测试获取会话消息API失败:', error.response ? error.response.data : error.message);
    console.error('错误状态码:', error.response ? error.response.status : null);
  }
};

// 运行测试
async function runTests() {
  const token = await getAuthToken();
  
  if (!token) {
    console.error('获取认证令牌失败，无法继续测试');
    return;
  }
  
  // 获取会话列表
  const conversations = await testGetConversations(token);
  
  if (!conversations) {
    console.error('获取会话列表失败，无法继续测试消息获取');
    return;
  }
  
  // 选择第一个会话来测试消息获取
  if (Array.isArray(conversations)) {
    if (conversations.length > 0) {
      const firstConversationId = conversations[0].id;
      await testConversationMessages(token, firstConversationId);
    } else {
      console.log('没有找到会话，无法测试消息获取');
    }
  } else if (conversations.items && Array.isArray(conversations.items)) {
    if (conversations.items.length > 0) {
      const firstConversationId = conversations.items[0].id;
      await testConversationMessages(token, firstConversationId);
    } else {
      console.log('没有找到会话，无法测试消息获取');
    }
  } else {
    console.log('会话列表格式不符合预期，无法测试消息获取:', conversations);
  }
}

runTests();