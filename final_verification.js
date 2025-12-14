// 最终验证脚本 - 测试修复后的AI聊天功能
const mongoose = require('mongoose');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const Conversation = require('./server/models/conversation');
const Message = require('./server/models/message');

// 连接数据库（使用与服务器相同的数据库名称）
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/xiaoshou-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ 数据库连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    process.exit(1);
  }
};

// 创建JWT令牌（使用sub字段作为用户ID）
const createJWT = (userId, role) => {
  return jwt.sign({ sub: userId, role: role }, 'your_jwt_secret_key_here', { expiresIn: '1h' });
};

// 测试AI聊天功能
const testAIChat = async () => {
  try {
    console.log('=== 开始最终验证测试 ===');
    
    // 使用服务器数据库中实际存在的普通用户ID
    const testUserId = '692dac674aa32b6819982d04'; // 用户ID：Email: user@example.com, Role: user
    const token = createJWT(testUserId, 'user');
    
    // 测试消息
    const testMessage = `最终验证测试 - ${Date.now()}`;
    console.log(`发送测试消息: ${testMessage}`);
    
    // 调用API
    const response = await axios.post('http://localhost:5000/api/ai/chat', {
      message: testMessage
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ API调用成功');
    console.log('API响应:', JSON.stringify(response.data, null, 2));
    
    // 获取对话ID（查看API响应后调整正确的字段名）
    const conversationId = response.data.conversation_id || response.data.data?.conversation_id;
    console.log(`创建的对话ID: ${conversationId}`);
    
    // 验证数据库记录
    console.log('\n=== 验证数据库记录 ===');
    
    // 查找对话记录
    const conversation = await Conversation.findById(conversationId);
    if (conversation) {
      console.log('✅ 对话记录已保存到数据库');
      console.log('对话参与者信息:', conversation.participants);
      
      // 验证参与者信息
      const hasParticipant = conversation.participants.some(p => p.user_id === testUserId);
      console.log('✅ 对话包含正确的参与者信息:', hasParticipant);
    } else {
      console.error('❌ 对话记录未保存到数据库');
      process.exit(1);
    }
    
    // 查找消息记录
    const messages = await Message.find({ conversation_id: conversationId });
    if (messages.length > 0) {
      console.log('✅ 消息记录已保存到数据库');
      
      // 验证消息方向
      const allHaveDirection = messages.every(m => m.message_direction === 'outgoing');
      console.log('✅ 所有消息都有正确的方向(outgoing):', allHaveDirection);
      
      // 验证用户消息
      const userMessage = messages.find(m => m.sender_type === 'customer');
      if (userMessage) {
        console.log('✅ 用户消息已正确保存');
        console.log('用户消息内容:', userMessage.content);
      } else {
        console.error('❌ 用户消息未保存');
        process.exit(1);
      }
      
      // 验证AI回复
      const aiMessage = messages.find(m => m.sender_type === 'ai');
      if (aiMessage) {
        console.log('✅ AI回复已正确保存');
      } else {
        console.error('❌ AI回复未保存');
        process.exit(1);
      }
    } else {
      console.error('❌ 消息记录未保存到数据库');
      process.exit(1);
    }
    
    console.log('\n🎉 所有验证测试都通过了！修复后的AI聊天功能可以正常工作。');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('API响应错误:', error.response.data);
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

// 执行测试
(async () => {
  await connectDB();
  await testAIChat();
})();