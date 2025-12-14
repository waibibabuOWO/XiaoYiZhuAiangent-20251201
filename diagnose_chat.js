const mongoose = require('mongoose');

async function diagnose() {
  // 连接到数据库（使用与服务器相同的数据库名称）
  await mongoose.connect('mongodb://localhost:27017/xiaoshou-app', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  
  console.log('=== 聊天系统诊断报告 ===\n');
  
  // 1. 检查对话数量
  const convCount = await mongoose.connection.collection('conversations').countDocuments();
  console.log(`1. 数据库中对话数量: ${convCount}`);
  
  // 2. 检查消息数量
  const msgCount = await mongoose.connection.collection('messages').countDocuments();
  console.log(`2. 数据库中消息数量: ${msgCount}`);
  
  // 3. 检查最近的对话
  const recentConv = await mongoose.connection.collection('conversations')
    .find().sort({ last_message_at: -1 }).limit(1).toArray();
  
  if (recentConv.length > 0) {
    const conv = recentConv[0];
    console.log(`3. 最近对话: 对话ID=${conv._id}`);
    console.log(`   用户ID: ${conv.customer_user_id}`);
    console.log(`   状态: ${conv.status}`);
    console.log(`   最后消息时间: ${conv.last_message_at}`);
    console.log(`   参与者数量: ${conv.participants.length}`);
    
    // 4. 检查该对话的消息
    const messages = await mongoose.connection.collection('messages')
      .find({ conversation_id: conv._id }).toArray();
    
    console.log(`4. 该对话的消息数量: ${messages.length}`);
    
    // 5. 检查消息方向设置
    if (messages.length > 0) {
      const hasDirection = messages.every(msg => msg.message_direction);
      console.log(`5. 消息方向设置: ${hasDirection ? '✓ 所有消息都有方向' : '✗ 部分消息缺少方向'}`);
      
      if (messages.length > 0) {
        console.log(`   示例消息方向: ${messages[0].message_direction}`);
      }
    }
  }
  
  // 6. 检查数据关联
  const sampleMessage = await mongoose.connection.collection('messages').findOne();
  if (sampleMessage) {
    const relatedConv = await mongoose.connection.collection('conversations')
      .findOne({ _id: sampleMessage.conversation_id });
    
    console.log(`6. 消息关联检查: ${relatedConv ? '✓ 关联正常' : '✗ 对话不存在'}`);
    if (relatedConv) {
      console.log(`   消息ID: ${sampleMessage._id}`);
      console.log(`   对话ID: ${relatedConv._id}`);
      console.log(`   发送者类型: ${sampleMessage.sender_type}`);
    }
  }
  
  // 7. 检查用户数据
  const userCount = await mongoose.connection.collection('users').countDocuments();
  console.log(`7. 数据库中用户数量: ${userCount}`);
  
  // 8. 检查用户角色分布
  const roles = await mongoose.connection.collection('users')
    .aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]).toArray();
  console.log(`8. 用户角色分布:`);
  roles.forEach(role => console.log(`   ${role._id}: ${role.count} 个用户`));
  
  console.log('\n=== 诊断完成 ===');
  process.exit(0);
}

diagnose().catch(console.error);