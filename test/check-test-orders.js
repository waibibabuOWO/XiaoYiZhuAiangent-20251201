const mongoose = require('mongoose');
require('dotenv').config({ path: './server/.env' });

// 导入模型
const Order = require('./server/models/order');
const User = require('./server/models/user');

// 连接数据库
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    process.exit(1);
  }
};

// 检查订单和用户信息
const checkTestOrders = async () => {
  try {
    // 连接数据库
    await connectDB();
    
    // 获取所有普通用户
    const users = await User.find({ role: 'user' });
    console.log('\n所有普通用户:');
    users.forEach(user => {
      console.log(`ID: ${user._id}, 邮箱: ${user.email}, name: ${user.name}, role: ${user.role}`);
    });
    
    // 获取所有订单
    const orders = await Order.find();
    console.log('\n所有订单:');
    orders.forEach(order => {
      console.log(`订单ID: ${order._id}, 平台订单号: ${order.platform_order_id}, 客户ID: ${order.customer_user_id}, 状态: ${order.status}`);
    });
    
    // 检查特定用户的订单
    if (users.length > 0) {
      const user = users[0];
      console.log(`\n用户 ${user.email} (${user._id}) 的订单:`);
      const userOrders = await Order.find({ customer_user_id: user._id });
      userOrders.forEach(order => {
        console.log(`订单ID: ${order._id}, 平台订单号: ${order.platform_order_id}, 状态: ${order.status}`);
      });
      
      // 检查customer_user_id的类型
      console.log('\n检查订单customer_user_id类型:');
      orders.forEach(order => {
        console.log(`订单 ${order.platform_order_id}: customer_user_id类型为 ${typeof order.customer_user_id}, 值为 ${order.customer_user_id}`);
      });
    }
    
  } catch (error) {
    console.error('检查测试订单失败:', error.message);
  } finally {
    // 断开数据库连接
    await mongoose.connection.close();
    console.log('\n数据库连接已关闭');
  }
};

// 执行脚本
checkTestOrders();