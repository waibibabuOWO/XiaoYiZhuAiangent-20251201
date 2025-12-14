const axios = require('axios');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Conversation = require('./server/models/conversation');
const Message = require('./server/models/message');

// 连接数据库（使用与服务器相同的数据库名称）
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/xiaoshou-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    process.exit(1);
  }
};

// 创建JWT令牌 (使用sub字段作为用户ID)
const createJWT = (userId, role) => {
  return jwt.sign(
    { sub: userId, role: role },
    process.env.JWT_SECRET || 'your_jwt_secret_key_here', // 使用与服务器相同的密钥
    { expiresIn: '1h' }
  );
};

// 测试AI聊天端点
const testAIChat = async () => {
  try {
    // 测试用户ID (普通用户，从xiaoshou-app数据库中获取)
      const testUserId = '692dac674aa32b6819982d04'; // 用户ID：Email: user@example.com, Role: user
      const token = createJWT(testUserId, 'user');
    
    // 测试消息
    const testMessage = `测试修复后的AI聊天功能 - ${new Date().getTime()}`; // 确保消息内容唯一
    
    console.log('\n=== 测试AI聊天端点 ===');
    console.log('用户ID:', testUserId);
    console.log('发送消息:', testMessage);
    
    // 调用AI聊天API - 不传递conversationId，强制创建新对话
    const response = await axios.post('http://localhost:5000/api/ai/chat',
      { message: testMessage }, // 不传递conversationId，强制服务器创建新对话
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    
    console.log('API响应:', JSON.stringify(response.data, null, 2));
    
    const conversationId = response.data.data.conversation_id || response.data.conversation_id;
    console.log('\n=== 验证数据库记录 ===');
    console.log('查找对话ID:', conversationId);
    
    // 检查对话记录
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      console.error('❌ 对话记录未找到');
      
      // 尝试查找用户的所有对话
      const userConversations = await Conversation.find({ customer_user_id: testUserId });
      console.log('\n用户的所有对话:', userConversations.map(conv => ({
        _id: conv._id,
        isNewConversation: conv._id.toString() === conversationId,
        last_message_at: conv.last_message_at,
        participants: conv.participants
      })));
      
      // 查找所有消息
      const allMessages = await Message.find({}).sort({ created_at: -1 }).limit(10);
      console.log('\n最新的10条消息:', allMessages.map(msg => ({
        _id: msg._id,
        content: msg.content,
        sender_type: msg.sender_type,
        message_direction: msg.message_direction,
        conversation_id: msg.conversation_id
      })));
      
      mongoose.disconnect();
      process.exit(1);
    }
    
    console.log('对话记录:', {
      _id: conversation._id,
      customer_user_id: conversation.customer_user_id,
      shop_id: conversation.shop_id,
      status: conversation.status,
      last_message_at: conversation.last_message_at,
      participants: conversation.participants
    });
    
    // 检查消息记录
    const messages = await Message.find({ conversation_id: conversationId });
    console.log('\n消息列表:');
    messages.forEach(msg => {
      console.log({
        _id: msg._id,
        content: msg.content,
        sender_type: msg.sender_type,
        sender_id: msg.sender_id,
        message_direction: msg.message_direction,
        conversation_id: msg.conversation_id
      });
    });
    
    console.log('\n=== 测试完成 ===');
    console.log('✅ 修复验证结果:');
    console.log('  - 消息方向设置正确:', messages.every(msg => msg.sender_type === 'customer' ? msg.message_direction === 'outgoing' : true));
    console.log('  - 对话包含参与者信息:', conversation.participants.length > 0);
    console.log('  - 用户ID和对话ID关联正确:', conversation.customer_user_id === testUserId);
    
    // 关闭数据库连接
    mongoose.disconnect();
    
  } catch (error) {
    console.error('测试失败:', error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
    if (error.stack) console.error(error.stack);
    mongoose.disconnect();
    process.exit(1);
  }
};

// 执行测试
connectDB().then(testAIChat);