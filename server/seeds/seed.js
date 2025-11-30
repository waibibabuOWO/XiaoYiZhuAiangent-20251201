// 种子文件：初始化数据库数据
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Shop = require('../models/shop');
const User = require('../models/user');

// 加载环境变量
dotenv.config({ path: '../.env' });

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 连接成功！');
  } catch (error) {
    console.error('MongoDB 连接失败:', error.message);
    process.exit(1);
  }
}

// 创建种子数据
async function seedData() {
  try {
    // 清理现有数据
    await User.deleteMany({});
    await Shop.deleteMany({});

    // 创建商家店铺
    const shop = await Shop.create({
      name: '示例商家',
      platform: 'taobao',
      settings: {
        chat_style: 'default',
        welcome_message: '欢迎来到示例商家！'
      },
      subscription_plan: 'pro',
      subscription_expires_at: new Date('2025-12-31')
    });

    console.log('创建商家店铺:', shop._id);

    // 创建用户（普通用户）
    const user = await User.create({
      username: 'user123',
      email: '123@qq.com',
      password_hash: await bcrypt.hash('123', 10),
      name: '普通用户',
      role: 'user',
      status: 'active',
      nickname: '用户昵称',
      online_status: 'offline'
    });

    // 创建商家用户
    const shopOwner = await User.create({
      username: 'shopowner1234',
      email: '1234@qq.com',
      password_hash: await bcrypt.hash('1234', 10),
      name: '商家管理员',
      role: 'shop_owner',
      shop_id: shop._id,
      status: 'active',
      nickname: '商家昵称',
      online_status: 'online'
    });

    console.log('创建普通用户:', user._id);
    console.log('创建商家用户:', shopOwner._id);
    console.log('数据初始化完成！');

  } catch (error) {
    console.error('种子数据创建失败:', error.message);
    return false;
  } finally {
    // 断开数据库连接
    await mongoose.disconnect();
  }
  return true;
}

// 执行种子脚本
async function main() {
  await connectDB();
  const success = await seedData();
  if (success) {
    console.log('种子脚本执行成功！');
    process.exit(0);
  } else {
    console.log('种子脚本执行失败！');
    process.exit(1);
  }
}

main();