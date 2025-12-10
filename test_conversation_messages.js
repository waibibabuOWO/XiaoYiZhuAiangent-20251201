// 测试获取会话消息功能
const axios = require('axios');
const http = require('http');

// 设置请求默认超时
http.globalAgent.options.timeout = 5000;

// 测试配置
const BASE_URL = 'http://localhost:5000/api';
const TEST_EMAIL = '1234@1234.com';
const TEST_PASSWORD = '1234';

// 保存登录后的token
let authToken = '';

// 保存测试会话ID
let testConversationId = '';

// 辅助函数：延迟
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// 测试步骤：
// 1. 登录获取token
// 2. 获取会话列表
// 3. 获取指定会话的消息
async function runTests() {
  console.log('开始测试获取会话消息功能...\n');

  try {
    // 步骤1：登录
    console.log('步骤1: 登录系统');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: TEST_EMAIL,
      password: TEST_PASSWORD
    });
    
    if (loginResponse.status === 200 && loginResponse.data.access_token) {
      authToken = loginResponse.data.access_token;
      console.log('✅ 登录成功，获取到token');
      console.log('Token:', authToken.substring(0, 20) + '...');
    } else {
      console.error('❌ 登录失败:', loginResponse.data);
      return;
    }
    
    console.log('\n---\n');
    
    // 步骤2：获取会话列表
    console.log('步骤2: 获取会话列表');
    const conversationsResponse = await axios.get(`${BASE_URL}/conversations`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (conversationsResponse.status === 200) {
      console.log('✅ 获取会话列表成功');
      console.log('会话列表:', JSON.stringify(conversationsResponse.data, null, 2));
      
      if (Array.isArray(conversationsResponse.data) && conversationsResponse.data.length > 0) {
        testConversationId = conversationsResponse.data[0]._id || conversationsResponse.data[0].id;
        console.log('\n测试会话ID:', testConversationId);
      } else {
        console.warn('⚠️  会话列表为空，需要先创建会话');
        // 创建一个新会话
        console.log('\n创建新会话...');
        const createConversationResponse = await axios.post(`${BASE_URL}/conversations`, {
          category: 'general',
          title: '测试会话'
        }, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });
        
        if (createConversationResponse.status === 201) {
          testConversationId = createConversationResponse.data._id || createConversationResponse.data.id;
          console.log('✅ 创建会话成功，会话ID:', testConversationId);
        } else {
          console.error('❌ 创建会话失败:', createConversationResponse.data);
          return;
        }
      }
    } else {
      console.error('❌ 获取会话列表失败:', conversationsResponse.data);
      return;
    }
    
    console.log('\n---\n');
    
    // 步骤3：获取指定会话的消息
    console.log('步骤3: 获取指定会话的消息');
    console.log('会话ID:', testConversationId);
    
    const messagesResponse = await axios.get(`${BASE_URL}/conversations/${testConversationId}/messages`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (messagesResponse.status === 200) {
      console.log('✅ 获取会话消息成功');
      console.log('消息列表:', JSON.stringify(messagesResponse.data, null, 2));
      
      // 检查响应格式
      if (Array.isArray(messagesResponse.data)) {
        console.log('\n✅ 响应格式：直接返回消息数组');
      } else if (messagesResponse.data && messagesResponse.data.messages) {
        console.log('\n✅ 响应格式：返回包含messages属性的对象');
      } else {
        console.log('\n⚠️  响应格式：未知格式');
      }
      
      // 步骤4：发送一条测试消息
      console.log('\n步骤4: 发送一条测试消息');
      const sendMessageResponse = await axios.post(`${BASE_URL}/messages/send`, {
        conversation_id: testConversationId,
        content: '这是一条测试消息',
        content_type: 'text'
      }, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (sendMessageResponse.status === 201) {
        console.log('✅ 发送消息成功');
        console.log('发送的消息:', JSON.stringify(sendMessageResponse.data, null, 2));
        
        // 延迟一下再获取消息
        await delay(500);
        
        // 再次获取消息列表
        console.log('\n步骤5: 再次获取会话消息，验证新消息已添加');
        const updatedMessagesResponse = await axios.get(`${BASE_URL}/conversations/${testConversationId}/messages`, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });
        
        if (updatedMessagesResponse.status === 200) {
          console.log('✅ 再次获取会话消息成功');
          console.log('更新后的消息列表:', JSON.stringify(updatedMessagesResponse.data, null, 2));
        }
      } else {
        console.error('❌ 发送消息失败:', sendMessageResponse.data);
      }
      
    } else {
      console.error('❌ 获取会话消息失败:', messagesResponse.data);
    }
    
    console.log('\n---\n');
    console.log('🎉 所有测试完成！');
    
  } catch (error) {
    if (error.response) {
      console.error('❌ 测试失败 - 响应错误:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });
    } else if (error.request) {
      console.error('❌ 测试失败 - 请求错误:', error.request);
    } else {
      console.error('❌ 测试失败 - 其他错误:', error.message);
    }
    console.error('\n完整错误堆栈:', error);
  }
}

// 运行测试
runTests();