// 清除所有示例数据脚本
const mongoose = require('mongoose');
const User = require('./models/user');
const Shop = require('./models/shop');
const Product = require('./models/product');
const Order = require('./models/order');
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

// 清除所有示例数据
const clearTestData = async () => {
  try {
    // 连接数据库
    const connected = await connectDB();
    if (!connected) {
      return;
    }

    console.log('开始清除所有示例数据...');

    // 清除所有消息
    const messagesDeleted = await Message.deleteMany({});
    console.log(`已删除 ${messagesDeleted.deletedCount} 条消息`);

    // 清除所有会话
    const conversationsDeleted = await Conversation.deleteMany({});
    console.log(`已删除 ${conversationsDeleted.deletedCount} 个会话`);

    // 清除所有订单
    const ordersDeleted = await Order.deleteMany({});
    console.log(`已删除 ${ordersDeleted.deletedCount} 个订单`);

    // 清除所有商品
    const productsDeleted = await Product.deleteMany({});
    console.log(`已删除 ${productsDeleted.deletedCount} 个商品`);

    // 清除所有用户（会级联删除相关数据）
    const usersDeleted = await User.deleteMany({});
    console.log(`已删除 ${usersDeleted.deletedCount} 个用户`);

    // 清除所有商家
    const shopsDeleted = await Shop.deleteMany({});
    console.log(`已删除 ${shopsDeleted.deletedCount} 个商家`);

    console.log('所有示例数据清除完成！');
    process.exit(0);
  } catch (error) {
    console.error('清除示例数据失败:', error.message);
    process.exit(1);
  }
};

// 执行清除操作
clearTestData();