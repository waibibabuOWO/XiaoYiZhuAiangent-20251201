const mongoose = require('mongoose');
const Conversation = require('./server/models/conversation');
const Message = require('./server/models/message');

// 连接数据库
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('数据库连接成功');
    
    // 查询conversations集合
    console.log('\n=== Conversations集合数据 ===');
    const conversations = await Conversation.find().limit(5);
    conversations.forEach(conv => {
      console.log({
        _id: conv._id,
        customer_user_id: conv.customer_user_id,
        shop_id: conv.shop_id,
        status: conv.status,
        last_message_at: conv.last_message_at,
        participants: conv.participants
      });
    });
    
    // 查询messages集合
    console.log('\n=== Messages集合数据 ===');
    const messages = await Message.find().limit(5);
    messages.forEach(msg => {
      console.log({
        _id: msg._id,
        conversation_id: msg.conversation_id,
        content: msg.content,
        sender_type: msg.sender_type,
        sender_id: msg.sender_id,
        message_direction: msg.message_direction
      });
    });
    
    // 关闭数据库连接
    mongoose.disconnect();
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    process.exit(1);
  }
};

connectDB();