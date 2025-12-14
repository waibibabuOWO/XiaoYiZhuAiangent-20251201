// 列出所有对话脚本
const mongoose = require('mongoose');
const Conversation = require('./server/models/conversation');
require('dotenv').config({ path: './server/.env' });

async function listConversations() {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 连接成功！');

    // 查找所有对话
    const conversations = await Conversation.find({});
    
    if (conversations.length === 0) {
      console.log('数据库中没有对话记录');
      await mongoose.disconnect();
      return;
    }

    console.log(`共找到 ${conversations.length} 个对话记录：`);
    console.log('====================================');

    // 列出每个对话的关键信息
    conversations.forEach((conversation, index) => {
      console.log(`对话 ${index + 1}:`);
      console.log(`  ID: ${conversation._id}`);
      console.log(`  客户名称: ${conversation.customer_name}`);
      console.log(`  最后消息: ${conversation.last_message}`);
      console.log(`  最后消息时间: ${conversation.last_message_at}`);
      console.log(`  创建时间: ${conversation.created_at}`);
      console.log(`  状态: ${conversation.status}`);
      console.log(`  AI处理: ${conversation.ai_handled}`);
      console.log('------------------------------------');
    });

    // 断开数据库连接
    await mongoose.disconnect();
  } catch (error) {
    console.error('获取对话列表失败:', error.message);
    process.exit(1);
  }
}

listConversations();