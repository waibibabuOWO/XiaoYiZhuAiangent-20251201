const axios = require('axios');

// 测试Coze API的完整流程
async function testAiFlow() {
  const API_URL = 'http://localhost:5000/api';
  
  try {
    // 第一步：发送聊天消息
    console.log('=== 第一步：发送聊天消息 ===');
    const aiChatResponse = await axios.post(`${API_URL}/ai/chat`, {
      message: '你好，我想了解你们的产品',
      conversation_id: 'test-conversation-123'
    });
    
    console.log('聊天响应:', JSON.stringify(aiChatResponse.data, null, 2));
    
    if (aiChatResponse.data.success) {
      const responseData = aiChatResponse.data.data;
      console.log('\n请求数据:', JSON.stringify(responseData, null, 2));
      
      // 第二步：获取请求ID和会话ID
      const requestId = responseData.data.id;
      const conversationId = responseData.data.conversation_id;
      
      console.log('\n=== 第二步：提取ID信息 ===');
      console.log('请求ID:', requestId);
      console.log('会话ID:', conversationId);
      
      // 第三步：轮询获取结果（模拟前端行为）
      console.log('\n=== 第三步：轮询获取结果 ===');
      let attempts = 0;
      const maxAttempts = 10;
      let success = false;
      
      while (attempts < maxAttempts && !success) {
        attempts++;
        console.log(`\n轮询尝试 ${attempts}/${maxAttempts}`);
        
        try {
          const resultResponse = await axios.get(`${API_URL}/ai/chat/${requestId}?conversation_id=${conversationId}`);
          console.log('轮询响应:', JSON.stringify(resultResponse.data, null, 2));
          
          // 检查响应结构
          if (resultResponse.data.success && resultResponse.data.data) {
            const resultData = resultResponse.data.data;
            console.log('\n轮询数据:', JSON.stringify(resultData, null, 2));
            
            // 检查是否有消息内容
            if (resultData.messages && resultData.messages.length > 0) {
              console.log('\n=== 成功获取到AI回复 ===');
              console.log('最新消息:', JSON.stringify(resultData.messages[0], null, 2));
              success = true;
            } else {
              console.log('尚未获取到AI回复，等待...');
              await new Promise(resolve => setTimeout(resolve, 2000));
            }
          } else {
            console.log('轮询失败，等待...');
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        } catch (pollError) {
          console.error('轮询错误:', pollError.message);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
      
      if (!success) {
        console.log('\n=== 轮询超时 ===');
        console.log('未能在指定时间内获取到AI回复');
      }
    } else {
      console.log('聊天请求失败');
    }
  } catch (error) {
    console.error('测试错误:', error.message);
    if (error.response) {
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testAiFlow();
