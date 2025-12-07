// 测试API修复效果
const axios = require('axios');

async function testApiFix() {
  console.log('开始测试API修复效果...');
  
  try {
    // 发送POST请求到聊天API
    const postResponse = await axios.post('http://localhost:5000/api/ai/chat', {
      message: '你好，我想了解你们的产品价格',
      // 使用一个有效的ObjectId作为conversationId
      conversationId: '6931b2884a00976c3f98a89e'
    });
    
    console.log('POST请求成功，完整响应:', JSON.stringify(postResponse.data, null, 2));
    
    // 检查响应结构
    if (postResponse.data && postResponse.data.data) {
      // 获取requestId - 注意响应结构有两层data嵌套
      const requestId = postResponse.data.data.data.id;
      const conversationId = postResponse.data.data.data.conversation_id;
      
      console.log('获取到的requestId:', requestId);
      console.log('获取到的conversationId:', conversationId);
      
      if (requestId && conversationId) {
        // 等待2秒后获取聊天结果
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // 发送GET请求获取聊天结果
        const getResponse = await axios.get(`http://localhost:5000/api/ai/chat/${requestId}`, {
          params: { conversation_id: conversationId }
        });
        
        console.log('GET请求成功，响应:', JSON.stringify(getResponse.data, null, 2));
        
        console.log('\n测试完成：API修复成功！');
      } else {
        console.error('获取到的requestId或conversationId为空');
      }
    } else {
      console.error('响应结构不符合预期');
    }
  } catch (error) {
    console.error('测试失败:', error.response?.data || error.message);
    console.error('错误详情:', error);
  }
}

testApiFix();