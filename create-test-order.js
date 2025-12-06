const mongoose = require('mongoose');
const Order = require('./server/models/order');
const Shop = require('./server/models/shop');

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ MongoDB 连接成功！');
    return true;
  } catch (error) {
    console.error('❌ MongoDB 连接失败:', error.message);
    return false;
  }
}

// 创建测试订单
async function createTestOrder() {
  console.log('正在创建测试订单...');
  
  try {
    // 查找商家店铺
    const shop = await Shop.findOne({ name: '测试商家' });
    if (!shop) {
      console.error('❌ 未找到测试商家，请先运行 add_users.js 脚本');
      return null;
    }
    
    // 创建测试订单
    const testOrder = await Order.create({
      shop_id: shop._id,
      platform_order_id: '1234567890',
      customer_user_id: 'buyer-001',
      customer_name: '测试买家',
      total_amount: 999.99,
      status: 'shipped',
      items: [
        {
          product_id: 'prod-001',
          product_name: '智能手表 Pro',
          product_image: 'https://example.com/watch.jpg',
          quantity: 1,
          unit_price: 999.99,
          specs: []
        }
      ],
      shipping_address: {
        name: '测试买家',
        phone: '13800138000',
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        detail_address: '测试街道123号',
        zip_code: '100000'
      },
      created_at: new Date(),
      updated_at: new Date()
    });
    
    console.log('✅ 测试订单创建成功:', testOrder._id);
    return testOrder;
  } catch (error) {
    console.error('❌ 创建测试订单失败:', error.message);
    return null;
  }
}

// 主函数
async function main() {
  const connected = await connectDB();
  if (connected) {
    await createTestOrder();
    await mongoose.disconnect();
    console.log('✅ 数据库连接已关闭');
  }
}

// 执行主函数
main();
