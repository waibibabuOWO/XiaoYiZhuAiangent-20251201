// 导入所需的依赖
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// 加载环境变量
const envPath = require('path').resolve(__dirname, 'server', '.env');
dotenv.config({ path: envPath });

// 定义模型
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  name: { type: String },
  role: { type: String, enum: ['user', 'shop_owner', 'admin'], default: 'user' },
  shop_id: { type: mongoose.Schema.Types.ObjectId },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  nickname: { type: String },
  online_status: { type: String, enum: ['online', 'offline', 'away'], default: 'offline' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);

const ShopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  platform: { type: String, enum: ['taobao', 'pinduoduo', 'jd'], required: true },
  settings: { type: Object, default: {} },
  subscription_plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  subscription_expires_at: { type: Date },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const Shop = mongoose.model('Shop', ShopSchema);

// 连接数据库并添加用户
async function addTestUsers() {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 连接成功！');

    // 1. 创建商家店铺
    let shop = await Shop.findOne({ name: '测试商家' });
    if (!shop) {
      shop = await Shop.create({
        name: '测试商家',
        platform: 'taobao',
        settings: {
          chat_style: 'default',
          welcome_message: '欢迎来到测试商家！'
        },
        subscription_plan: 'pro',
        subscription_expires_at: new Date('2025-12-31')
      });
      console.log('创建商家店铺:', shop._id);
    }

    // 2. 创建商家用户
    let shopOwner = await User.findOne({ email: '1234@1234.com' });
    if (!shopOwner) {
      shopOwner = await User.create({
        username: 'shopowner1234',
        email: '1234@1234.com',
        password_hash: await bcrypt.hash('1234', 10),
        name: '测试商家',
        role: 'shop_owner',
        shop_id: shop._id,
        status: 'active',
        nickname: '测试商家',
        online_status: 'online'
      });
      console.log('创建商家用户:', shopOwner.email);
    }

    // 3. 创建普通用户
    let user = await User.findOne({ email: '123@123.com' });
    if (!user) {
      user = await User.create({
        username: 'user123',
        email: '123@123.com',
        password_hash: await bcrypt.hash('123', 10),
        name: '普通用户',
        role: 'user',
        status: 'active',
        nickname: '普通用户',
        online_status: 'online'
      });
      console.log('创建普通用户:', user.email);
    }

    console.log('所有测试用户添加完成！');
    process.exit(0);
  } catch (error) {
    console.error('添加测试用户失败:', error.message);
    process.exit(1);
  }
}

// 执行脚本
addTestUsers();