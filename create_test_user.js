// 创建测试用户脚本
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, './server/.env') });

// 引入用户模型
const User = require('./server/models/user');

// 测试用户信息
const TEST_USER = {
  email: 'test_ai_user@example.com',
  username: 'test_ai_user',
  password: 'password123',
  name: 'AI测试用户',
  role: 'user'
};

async function createTestUser() {
  try {
    console.log('=== 连接数据库 ===');
    // 连接到MongoDB数据库
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('数据库连接成功');
    
    // 检查用户是否已存在
    const existingUser = await User.findOne({ $or: [{ email: TEST_USER.email }, { username: TEST_USER.username }] });
    if (existingUser) {
      console.log('测试用户已存在:', existingUser);
      await mongoose.disconnect();
      return;
    }
    
    // 创建密码哈希
    const passwordHash = await bcrypt.hash(TEST_USER.password, 10);
    
    // 创建新用户
    const newUser = new User({
      email: TEST_USER.email,
      username: TEST_USER.username,
      password_hash: passwordHash,
      name: TEST_USER.name,
      role: TEST_USER.role
    });
    
    // 保存用户到数据库
    await newUser.save();
    console.log('测试用户创建成功:', newUser);
    
    // 断开数据库连接
    await mongoose.disconnect();
    console.log('数据库连接已断开');
  } catch (error) {
    console.error('创建测试用户失败:', error);
    await mongoose.disconnect();
  }
}

// 执行脚本
createTestUser();
