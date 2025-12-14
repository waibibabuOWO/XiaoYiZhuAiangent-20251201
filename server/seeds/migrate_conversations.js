// 数据迁移脚本：为对话记录添加is_archived和last_activity字段
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Conversation = require('../models/conversation');
const Message = require('../models/message');

// 加载环境变量
dotenv.config({ path: '../.env' });

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou');
    console.log('MongoDB 连接成功！');
  } catch (error) {
    console.error('MongoDB 连接失败:', error.message);
    process.exit(1);
  }
}

// 数据迁移函数
async function migrateData() {
  try {
    console.log('开始迁移对话数据...');
    
    // 获取所有对话记录
    const conversations = await Conversation.find({});
    console.log(`找到 ${conversations.length} 条对话记录`);
    
    let updatedCount = 0;
    let errorCount = 0;
    
    // 逐个处理对话记录
    for (const conversation of conversations) {
      try {
        let needsUpdate = false;
        
        // 添加is_archived字段（默认false）
        if (conversation.is_archived === undefined) {
          conversation.is_archived = false;
          needsUpdate = true;
        }
        
        // 计算并添加last_activity字段
        if (!conversation.last_activity) {
          // 查找该对话的最新消息
          const latestMessage = await Message.findOne({ conversation_id: conversation._id })
            .sort({ created_at: -1 });
            
          if (latestMessage) {
            conversation.last_activity = latestMessage.created_at;
          } else {
            // 如果没有消息，使用对话创建时间
            conversation.last_activity = conversation.created_at;
          }
          needsUpdate = true;
        }
        
        // 如果需要更新，保存对话
        if (needsUpdate) {
          await conversation.save();
          updatedCount++;
        }
        
      } catch (error) {
        console.error(`处理对话 ${conversation._id} 时出错:`, error.message);
        errorCount++;
      }
    }
    
    console.log(`\n数据迁移完成！`);
    console.log(`更新了 ${updatedCount} 条对话记录`);
    console.log(`处理失败 ${errorCount} 条对话记录`);
    console.log(`未更新 ${conversations.length - updatedCount - errorCount} 条对话记录（字段已存在）`);
    
  } catch (error) {
    console.error('数据迁移失败:', error.message);
    return false;
  } finally {
    // 断开数据库连接
    await mongoose.disconnect();
  }
  return true;
}

// 执行迁移脚本
async function main() {
  await connectDB();
  const success = await migrateData();
  if (success) {
    console.log('\n迁移脚本执行成功！');
    process.exit(0);
  } else {
    console.log('\n迁移脚本执行失败！');
    process.exit(1);
  }
}

main();