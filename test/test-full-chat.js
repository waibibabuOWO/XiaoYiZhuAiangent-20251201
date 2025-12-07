// 完整聊天流程测试脚本
const axios = require('axios');

async function testFullChatFlow() {
  console.log('开始测试完整聊天流程...');
  
  try {
    // 1. 发送用户消息
    console.log('\n1. 发送用户消息: "有哪些商品支持到货提醒服务？"');
    const postResponse = await axios.post('http://localhost:5000/api/ai/chat', {
      message: '有哪些商品支持到货提醒服务？',
      conversation_id: 'test-conversation-123'
    });
    
    console.log('POST请求成功，状态码:', postResponse.status);
    console.log('POST响应数据:', JSON.stringify(postResponse.data, null, 2));
    
    // 2. 检查响应结构
    if (postResponse.data && postResponse.data.success) {
      const requestId = postResponse.data.data.data.id;
      const conversationId = postResponse.data.data.data.conversation_id;
      
      console.log('\n2. 获取到的请求ID:', requestId);
      console.log('获取到的对话ID:', conversationId);
      
      // 3. 等待AI处理
      console.log('\n3. 等待AI处理响应...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // 4. 获取AI回复
      console.log('\n4. 获取AI回复...');
      const getResponse = await axios.get(`http://localhost:5000/api/ai/chat/${requestId}?conversation_id=${conversationId}`);
      
      console.log('GET请求成功，状态码:', getResponse.status);
      console.log('GET响应数据:', JSON.stringify(getResponse.data, null, 2));
      
      // 5. 解析AI回复
      const aiMessage = extractAIMessage(getResponse.data);
      
      if (aiMessage) {
        console.log('\n5. AI回复内容:', aiMessage);
        console.log('\n✅ 完整聊天流程测试成功！');
      } else {
        console.log('\n❌ 未能提取到AI回复内容');
      }
    } else {
      console.log('\n❌ POST请求失败:', postResponse.data);
    }
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    if (error.response) {
      console.error('错误响应:', error.response.data);
    }
  }
}

// 提取AI回复内容的辅助函数
function extractAIMessage(data) {
  if (!data || !data.success) return null;
  
  const result = data.data;
  
  // 格式1: Coze API完整响应格式
  if (result && result.choices && result.choices.length > 0) {
    return result.choices[0].message?.content;
  }
  // 格式2: 直接返回消息格式
  else if (result && result.messages && result.messages.length > 0) {
    return result.messages[0].content;
  }
  // 格式3: 可能的其他格式
  else if (result && result.content) {
    return result.content;
  }
  
  return null;
}

// 运行测试
testFullChatFlow();