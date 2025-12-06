// 测试用户消息和AI回复是否保存到数据库
const axios = require('axios');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
const envPath = path.resolve(__dirname, 'server/.env');
dotenv.config({ path: envPath });

// 导入模型
const Message = require('./server/models/message');
const Conversation = require('./server/models/conversation');

// API配置
const API_URL = 'http://localhost:5000/api';

// 测试用的用户信息
const userInfo = {
  id: 'test_user_123',
  name: '测试用户'
};

// 测试脚本
async function testMessageSave() {
  try {
    console.log('开始测试消息保存到数据库功能...');
    
    // 1. 连接数据库
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ 数据库连接成功');
    
    // 2. 创建一个新的会话用于测试
    const newConversation = await Conversation.create({
      customer_name: '测试用户',
      customer_phone: '13800138000',
      status: 'active',
      ai_handled: true,
      shop_id: new mongoose.Types.ObjectId()
    });
    console.log('✅ 测试会话创建成功:', newConversation._id);
    
    const conversationId = newConversation._id.toString();
    const userMessage = '你好，我想了解你们的产品';
    
    // 3. 发送AI聊天请求
    console.log('\n发送AI聊天请求...');
    const response = await axios.post(`${API_URL}/ai/chat`, {
      message: userMessage,
      conversation_id: conversationId,
      userInfo: userInfo
    });
    
    console.log('✅ AI聊天请求成功');
    const requestId = response.data.data.data.id;
    console.log('Request ID:', requestId);
    
    // 4. 等待1秒后检查用户消息是否保存到数据库
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 5. 查找数据库中的用户消息
    const dbUserMessages = await Message.find({
      conversation_id: conversationId,
      sender_type: 'customer'
    });
    
    if (dbUserMessages.length > 0) {
      console.log('✅ 用户消息已成功保存到数据库');
      console.log('保存的用户消息:', dbUserMessages[dbUserMessages.length - 1].content);
    } else {
      console.log('❌ 用户消息未保存到数据库');
    }
    
    // 6. 轮询获取AI回复
    console.log('\n轮询获取AI回复...');
    let aiResponse = null;
    let attempts = 0;
    const maxAttempts = 10;
    
    while (!aiResponse && attempts < maxAttempts) {
      attempts++;
      try {
        const pollResponse = await axios.get(`${API_URL}/ai/chat/${requestId}`, {
          params: { conversation_id: conversationId }
        });
        
        if (pollResponse.data.success && pollResponse.data.data.messages) {
          aiResponse = pollResponse.data.data.messages[0].content;
          console.log('✅ AI回复获取成功');
          console.log('AI回复:', aiResponse);
          break;
        }
      } catch (error) {
        console.log('轮询失败，重试中...', attempts);
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // 7. 等待1秒后检查AI回复是否保存到数据库
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 8. 查找数据库中的AI回复
    const dbAiMessages = await Message.find({
      conversation_id: conversationId,
      sender_type: 'ai'
    });
    
    if (dbAiMessages.length > 0) {
      console.log('✅ AI回复已成功保存到数据库');
      console.log('保存的AI回复:', dbAiMessages[dbAiMessages.length - 1].content);
    } else {
      console.log('❌ AI回复未保存到数据库');
    }
    
    // 9. 清理测试数据
    await Conversation.findByIdAndDelete(conversationId);
    await Message.deleteMany({ conversation_id: conversationId });
    console.log('\n✅ 测试数据已清理');
    
    // 10. 断开数据库连接
    await mongoose.disconnect();
    console.log('✅ 数据库连接已断开');
    
    console.log('\n🎉 所有测试完成!');
    
  } catch (error) {
    console.error('测试失败:', error.message);
    console.error('错误详情:', error);
    
    // 确保数据库连接断开
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    
    process.exit(1);
  }
}

// 执行测试
testMessageSave();
