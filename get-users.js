// 获取数据库中的所有用户
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// 加载环境变量
const envPath = path.resolve(__dirname, './.env');
dotenv.config({ path: envPath });

// 连接MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB Connected');
}).catch(err => {
  console.error('MongoDB Connection Error:', err.message);
  process.exit(1);
});

// 用户模型
const User = require('./server/models/User');

// 获取所有用户
async function getAllUsers() {
  try {
    const users = await User.find({}, '-password_hash');
    console.log('All users in database:', JSON.stringify(users, null, 2));
    mongoose.disconnect();
  } catch (error) {
    console.error('Error fetching users:', error.message);
    mongoose.disconnect();
    process.exit(1);
  }
}

getAllUsers();