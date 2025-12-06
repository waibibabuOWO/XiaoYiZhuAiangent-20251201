const mongoose = require('mongoose');
require('dotenv').config({ path: './server/.env' });

// 导入模型
const Order = require('./server/models/order');
const User = require('./server/models/user');
const Shop = require('./server/models/shop');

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

// 清理并重新创建测试订单
const recreateTestOrders = async () => {
  try {
    // 连接数据库
    await connectDB();
    
    // 获取用户和商家信息
    const user = await User.findOne({ role: 'user' });
    const shop = await Shop.findOne();
    
    if (!user || !shop) {
      console.error('找不到测试用户或商家信息');
      return;
    }
    
    console.log('使用以下信息创建订单:');
    console.log(`用户: ${user.email} (ID: ${user._id})`);
    console.log(`商家: ${shop.name} (ID: ${shop._id})`);
    
    // 删除旧的测试订单
    await Order.deleteMany({ platform_order_id: { $in: ['platform1', 'platform2'] } });
    console.log('已删除旧的测试订单');
    
    // 创建测试订单数据
    const testOrders = [
      {
        shop_id: shop._id,
        platform_order_id: 'platform1',
        customer_user_id: user._id.toString(), // 使用用户的_id转换为字符串
        customer_name: user.name,
        total_amount: 299.00,
        status: 'paid',
        items: [
          {
            product_id: 'prod1',
            product_name: '智能手表 Pro 系列',
            product_image: '/assets/placeholder-80x80.svg',
            quantity: 1,
            unit_price: 299.00,
            specs: [
              { name: '颜色', value: '深空灰色' },
              { name: '尺寸', value: '46mm' },
              { name: '版本', value: 'GPS版' }
            ]
          }
        ],
        shipping_address: {
          name: user.name,
          phone: '13800138000',
          province: '广东省',
          city: '深圳市',
          district: '南山区',
          detail_address: '科技园南区高新南一道1号'
        }
      },
      {
        shop_id: shop._id,
        platform_order_id: 'platform2',
        customer_user_id: user._id.toString(), // 使用用户的_id转换为字符串
        customer_name: user.name,
        total_amount: 598.00,
        status: 'shipped',
        items: [
          {
            product_id: 'prod2',
            product_name: '无线蓝牙耳机 AirBuds',
            product_image: '/assets/placeholder-80x80.svg',
            quantity: 2,
            unit_price: 299.00,
            specs: [
              { name: '颜色', value: '白色' },
              { name: '版本', value: '标准续航版' }
            ]
          }
        ],
        shipping_address: {
          name: user.name,
          phone: '13800138000',
          province: '广东省',
          city: '深圳市',
          district: '南山区',
          detail_address: '科技园南区高新南一道1号'
        }
      }
    ];
    
    // 插入测试订单
    const createdOrders = await Order.insertMany(testOrders);
    console.log('成功创建测试订单:', createdOrders.length);
    
    // 显示创建的订单信息
    createdOrders.forEach(order => {
      console.log(`订单ID: ${order._id}, 平台订单号: ${order.platform_order_id}, 客户ID: ${order.customer_user_id}`);
    });
    
    // 验证用户订单
    const userOrders = await Order.find({ customer_user_id: user._id });
    console.log(`\n用户 ${user.email} 的订单数量: ${userOrders.length}`);
    
  } catch (error) {
    console.error('重新创建测试订单失败:', error.message);
    console.error('错误详情:', error);
  } finally {
    // 断开数据库连接
    await mongoose.connection.close();
    console.log('数据库连接已关闭');
  }
};

// 执行脚本
recreateTestOrders();