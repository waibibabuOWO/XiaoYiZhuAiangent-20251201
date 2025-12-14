const axios = require('axios');
const jwt = require('jsonwebtoken');

// 测试配置
const API_URL = 'http://localhost:5000/api/ai/chat';
const USER_ID = '692dac674aa32b6819982d04'; // 已确认存在的用户ID
const JWT_SECRET = 'your_jwt_secret_key_here'; // 与后端配置一致

// 创建JWT令牌
const createJWT = () => {
  return jwt.sign({
    sub: USER_ID,
    name: '测试用户',
    role: 'user',
    exp: Math.floor(Date.now() / 1000) + 3600
  }, JWT_SECRET);
};

// 测试AI聊天功能
const testAIChat = async () => {
  try {
    const token = createJWT();
    
    console.log('发送AI聊天请求...');
    console.log('使用的用户ID:', USER_ID);
    
    const response = await axios.post(API_URL, {
      message: '你好，这是一个测试消息'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('\nAPI响应状态:', response.status);
    console.log('\nAPI响应数据:', JSON.stringify(response.data, null, 2));
    
    // 修复API响应结构解析 - Coze API响应在更深层次
    if (response.data.data?.code === 0) {
      console.log('\n测试成功！');
      console.log('对话ID:', response.data.data?.conversation_id);
      
      // Coze API的实际响应在response.data.data.data中
      const cozeResponse = response.data.data.data;
      console.log('\nCoze API实际响应:', JSON.stringify(cozeResponse, null, 2));
      
      let aiAnswer;
      
      // 从Coze API响应中提取AI回答
      if (cozeResponse.messages) {
        console.log('\n开始从messages数组中提取AI回答...');
        
        // 首先尝试找到type为"answer"的assistant消息
        const answerMessage = cozeResponse.messages.find(msg => 
          msg.role === 'assistant' && msg.type === 'answer' && msg.content
        );
        if (answerMessage) {
          aiAnswer = answerMessage.content;
          console.log('找到type为answer的assistant消息:', answerMessage.content);
        } 
        // 然后尝试找到type为"text"的assistant消息
        else {
          const textMessage = cozeResponse.messages.find(msg => 
            msg.role === 'assistant' && msg.type === 'text' && msg.content
          );
          if (textMessage) {
            aiAnswer = textMessage.content;
            console.log('找到type为text的assistant消息:', textMessage.content);
          }
          // 最后尝试找到任何有content的assistant消息
          else {
            const anyAssistantMessage = cozeResponse.messages.find(msg => 
              msg.role === 'assistant' && msg.content
            );
            if (anyAssistantMessage) {
              aiAnswer = anyAssistantMessage.content;
              console.log('找到任意assistant消息:', anyAssistantMessage.content);
            }
          }
        }
      }
      
      console.log('AI回答:', aiAnswer);
    } else {
      console.log('\n测试失败！');
      console.log('错误信息:', response.data.data?.msg || response.data.data?.message || response.data.msg || response.data.message);
      console.log('错误详情:', response.data.data?.error || response.data.error);
    }
    
  } catch (error) {
    console.error('\n测试请求失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('没有收到响应:', error.request);
    }
  }
};

// 运行测试
testAIChat();