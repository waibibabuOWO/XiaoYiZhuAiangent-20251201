// 清除测试聊天数据脚本
const mongoose = require('mongoose');
const Conversation = require('./models/conversation');
const Message = require('./models/message');

// 连接数据库
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
    return true;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    return false;
  }
};

// 清除测试聊天数据
const clearTestData = async () => {
  try {
    // 连接数据库
    const connected = await connectDB();
    if (!connected) {
      return;
    }

    console.log('开始清除测试聊天数据...');

    // 清除所有消息
    const messagesDeleted = await Message.deleteMany({});
    console.log(`已删除 ${messagesDeleted.deletedCount} 条消息`);

    // 清除所有会话
    const conversationsDeleted = await Conversation.deleteMany({});
    console.log(`已删除 ${conversationsDeleted.deletedCount} 个会话`);

    console.log('测试聊天数据清除完成！');
    process.exit(0);
  } catch (error) {
    console.error('清除测试数据失败:', error.message);
    process.exit(1);
  }
};

// 执行清除操作
clearTestData();