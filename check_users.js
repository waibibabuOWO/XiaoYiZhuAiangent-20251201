const mongoose = require('mongoose');
const User = require('./server/models/User');

// 连接数据库
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    process.exit(1);
  }
};

// 查询用户
const checkUsers = async () => {
  await connectDB();
  try {
    const users = await User.find({}, '_id email role name username');
    console.log('数据库中的用户:');
    users.forEach(user => {
      console.log(`ID: ${user._id}, Email: ${user.email}, Role: ${user.role}, Name: ${user.name}, Username: ${user.username}`);
    });
  } catch (error) {
    console.error('查询用户失败:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkUsers();