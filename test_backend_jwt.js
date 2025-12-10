// 后端JWT验证测试脚本
// 这个脚本直接在后端环境中测试JWT生成和验证逻辑

const path = require('path');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// 加载环境变量
const envPath = path.resolve(__dirname, 'server', '.env');
require('dotenv').config({ path: envPath });
console.log('Loaded .env file from:', envPath);
console.log('JWT_SECRET:', process.env.JWT_SECRET);

// 导入用户模型
const User = require('./server/models/user');

// 连接数据库
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, shop_id: user.shop_id },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
};

// 验证JWT令牌
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    return { valid: true, decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// 测试函数
async function runTests() {
  console.log('=== 后端JWT验证测试 ===\n');
  
  // 1. 连接数据库
  console.log('1. 连接数据库...');
  const db = await connectDB();
  
  // 2. 获取所有用户
  console.log('\n2. 获取所有用户...');
  const users = await User.find({});
  console.log('所有用户:', users);
  
  if (users.length === 0) {
    console.error('错误: 数据库中没有用户');
    db.disconnect();
    return;
  }
  
  // 3. 测试JWT生成和验证
  console.log('\n3. 测试JWT生成和验证...');
  
  // 使用第一个用户进行测试
  const testUser = users[0];
  console.log('测试用户:', testUser);
  
  // 生成JWT令牌
  const token = generateToken(testUser);
  console.log('生成的JWT令牌:', token);
  
  // 验证JWT令牌
  const { valid, decoded, error } = verifyToken(token);
  
  if (valid) {
    console.log('JWT验证成功，解码结果:', decoded);
    
    // 检查解码后的信息是否与用户信息一致
    console.log('\n4. 验证解码信息与用户信息是否一致...');
    console.log('   - 用户ID匹配:', testUser._id.toString() === decoded.id);
    console.log('   - 邮箱匹配:', testUser.email === decoded.email);
    console.log('   - 角色匹配:', testUser.role === decoded.role);
    console.log('   - 店铺ID匹配:', testUser.shop_id === decoded.shop_id);
  } else {
    console.error('JWT验证失败:', error);
  }
  
  // 5. 测试使用错误密钥验证
  console.log('\n5. 测试使用错误密钥验证...');
  try {
    const decoded = jwt.verify(token, 'wrong-secret-key');
    console.log('使用错误密钥验证成功，解码结果:', decoded);
  } catch (error) {
    console.log('使用错误密钥验证失败（预期行为）:', error.message);
  }
  
  // 6. 断开数据库连接
  console.log('\n6. 断开数据库连接...');
  await db.disconnect();
  
  console.log('\n=== 所有测试完成 ===');
}

// 运行测试
runTests();
