const axios = require('axios');

// 配置
const API_URL = 'http://localhost:5000/api';

// 简单测试AI聊天功能
const testSimpleAIChat = async () => {
  try {
    console.log('开始测试AI聊天功能...');
    
    // 直接调用AI聊天接口（不需要认证）
    const aiChatResponse = await axios.post(`${API_URL}/ai/chat`, {
      message: '你好，我想了解你们的产品',
      conversation_id: 'test-conversation-123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('AI聊天请求成功!');
    console.log('AI响应:', JSON.stringify(aiChatResponse.data, null, 2));
    
  } catch (error) {
    console.error('测试失败:', error);
    console.error('错误名称:', error.name);
    console.error('错误消息:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('请求发送了但没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.config);
    }
    console.error('错误堆栈:', error.stack);
  }
};

// 运行测试
testSimpleAIChat();