// 更新用户密码脚本
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./server/models/user');
require('dotenv').config({ path: './server/.env' });

async function updatePassword() {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB 连接成功！');

    // 更新多个用户的密码
    const newPassword = '123456';
    const password_hash = await bcrypt.hash(newPassword, 10);
    
    // 用户列表
    const usersToUpdate = ['1234@1234.com', '123@123.com'];
    
    for (const email of usersToUpdate) {
      const result = await User.findOneAndUpdate(
        { email },
        { password_hash },
        { new: true }
      );
      
      if (result) {
        console.log(`用户 ${email} 密码更新成功！`);
        console.log('用户信息:', {
          email: result.email,
          username: result.username,
          role: result.role
        });
        console.log('新密码:', newPassword);
      } else {
        console.log(`未找到用户 ${email}`);
      }
      console.log('------------------------');
    }

    // 断开数据库连接
    await mongoose.disconnect();
  } catch (error) {
    console.error('更新密码失败:', error.message);
    process.exit(1);
  }
}

updatePassword();