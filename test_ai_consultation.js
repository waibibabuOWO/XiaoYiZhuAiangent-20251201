// 测试AI在线咨询功能
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 加载环境变量
require('dotenv').config({ path: path.resolve(__dirname, './server/.env') });

// 测试常量
const BASE_URL = 'http://localhost:5000/api';
const TEST_MESSAGE = '你好，我想了解一下你们的产品';

// 使用新创建的测试用户信息
const USER_INFO = {
  username: 'test_ai_user',
  password: 'password123'
};

async function testAIConsultation() {
  try {
    console.log('=== 开始测试AI在线咨询功能 ===');
    
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, USER_INFO);
    const token = loginResponse.data.access_token;
    console.log('登录成功，token:', token);
    
    // 设置axios默认headers
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // 2. 创建新对话
    console.log('2. 创建新对话...');
    const createConversationResponse = await axios.post(`${BASE_URL}/conversations`, {
      title: 'AI咨询测试对话',
      type: 'customer_service'
    });
    const conversationId = createConversationResponse.data._id;
    console.log('对话创建成功，ID:', conversationId);
    
    // 3. 发送消息给AI
    console.log('3. 发送消息给AI...');
    const sendMessageResponse = await axios.post(`${BASE_URL}/ai/chat`, {
      message: TEST_MESSAGE,
      conversationId: conversationId
    });
    
    console.log('消息发送成功，响应:', JSON.stringify(sendMessageResponse.data, null, 2));
    
    // 4. 检查AI回复
    console.log('4. 检查AI回复...');
    const responseData = sendMessageResponse.data;
    
    // 添加最详细的调试信息
    console.log('完整响应数据:', JSON.stringify(responseData, null, 2));
    
    // 尝试多种方式查找messages数组
    let messages = null;
    
    // 方式1: 直接在responseData下查找
    if (responseData.messages) {
      messages = responseData.messages;
      console.log('方式1找到messages:', messages.length, '条');
    }
    // 方式2: 在responseData.data下查找
    else if (responseData.data && responseData.data.messages) {
      messages = responseData.data.messages;
      console.log('方式2找到messages:', messages.length, '条');
    }
    // 方式3: 在responseData.data.data下查找（有些API可能有多层包装）
    else if (responseData.data && responseData.data.data && responseData.data.data.messages) {
      messages = responseData.data.data.messages;
      console.log('方式3找到messages:', messages.length, '条');
    }
    // 方式4: 查找所有包含role字段的数组
    else {
      console.log('尝试查找所有包含role字段的数组...');
      // 递归查找包含role字段的数组
      function findMessages(obj) {
        if (Array.isArray(obj)) {
          if (obj.length > 0 && obj[0].role) {
            return obj;
          }
          for (let item of obj) {
            const result = findMessages(item);
            if (result) return result;
          }
        } else if (typeof obj === 'object' && obj !== null) {
          for (let key in obj) {
            const result = findMessages(obj[key]);
            if (result) return result;
          }
        }
        return null;
      }
      messages = findMessages(responseData);
      if (messages) {
        console.log('方式4找到messages:', messages.length, '条');
      }
    }
    
    // 验证AI回复存在
    if (!messages || messages.length === 0) {
      throw new Error('未获取到AI回复');
    }
    
    // 查找AI的回复
    // 输出所有assistant角色的消息，以便选择真正的AI回复
    console.log('所有assistant角色的消息:');
    const assistantMessages = messages.filter(msg => msg.role === 'assistant');
    assistantMessages.forEach((msg, index) => {
      console.log(`消息${index + 1} - type: ${msg.type || 'unknown'}`);
      console.log(`内容: ${JSON.stringify(msg.content, null, 2)}`);
    });
    
    // 查找type为"normal"或"answer"的AI回复，这通常是真正的回答
    let aiMessage = messages.find(msg => msg.role === 'assistant' && (msg.type === 'normal' || msg.type === 'answer'));
    
    // 如果找不到，就使用最后一条assistant消息
    if (!aiMessage && assistantMessages.length > 0) {
      console.log('未找到type为normal或answer的消息，使用最后一条assistant消息');
      aiMessage = assistantMessages[assistantMessages.length - 1];
    }
    if (!aiMessage || !aiMessage.content) {
      throw new Error('未找到AI的回复内容');
    }
    
    console.log('=== AI回复获取成功 ===');
    console.log('AI回复内容:', aiMessage.content);
    return aiMessage.content;
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
    return null;
  }
}

// 运行测试
testAIConsultation().then(result => {
  if (result) {
    console.log('=== 测试成功 ===');
  } else {
    console.log('=== 测试失败 ===');
  }
  process.exit(result ? 0 : 1);
});
