// 删除测试对话脚本
const mongoose = require('mongoose');
const Conversation = require('./server/models/conversation');
const Message = require('./server/models/message');
require('dotenv').config({ path: './server/.env' });

async function deleteTestConversations() {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 连接成功！');

    // 测试对话的特征（基于实际数据库中的记录）
    const testConversations = [
      { customer_name: '普通用户', last_message: '请问什么时候能发货？' },
      { customer_name: '普通用户', last_message: '谢谢，我已经下单了' },
      { customer_name: '普通用户', last_message: '这款手表有什么颜色可选？' }
    ];

    // 记录删除的对话数量
    let deletedConversationsCount = 0;
    let deletedMessagesCount = 0;

    for (const testConv of testConversations) {
      // 查找匹配的对话
      const conversations = await Conversation.find({
        customer_name: testConv.customer_name,
        last_message: testConv.last_message
      });

      if (conversations.length > 0) {
        console.log(`找到 ${conversations.length} 个匹配的对话：${testConv.last_message}`);

        for (const conversation of conversations) {
          // 删除与该对话相关的所有消息
          const messagesResult = await Message.deleteMany({ conversation_id: conversation._id });
          deletedMessagesCount += messagesResult.deletedCount;
          console.log(`已删除 ${messagesResult.deletedCount} 条相关消息`);

          // 删除对话本身
          await Conversation.deleteOne({ _id: conversation._id });
          deletedConversationsCount++;
          console.log(`已删除对话 ID: ${conversation._id}`);
        }
      } else {
        console.log(`未找到匹配的对话：${testConv.last_message}`);
      }
      console.log('------------------------');
    }

    console.log(`\n删除操作完成！`);
    console.log(`共删除 ${deletedConversationsCount} 个测试对话`);
    console.log(`共删除 ${deletedMessagesCount} 条相关消息`);

    // 断开数据库连接
    await mongoose.disconnect();
  } catch (error) {
    console.error('删除测试对话失败:', error.message);
    process.exit(1);
  }
}

deleteTestConversations();