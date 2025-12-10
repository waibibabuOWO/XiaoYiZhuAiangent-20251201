// 导入所需的依赖
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/user');
const Shop = require('./models/shop');
const Product = require('./models/product');
const Conversation = require('./models/conversation');
const Message = require('./models/message');
const Category = require('./models/category');

// 加载环境变量
dotenv.config();

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou');
    console.log('MongoDB 连接成功！');
  } catch (error) {
    console.error('MongoDB 连接失败:', error.message);
    process.exit(1);
  }
}

// 添加示例数据
async function addSampleData() {
  try {
    // 连接数据库
    await connectDB();

    // 1. 创建商家店铺（如果不存在）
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
    } else {
      console.log('商家店铺已存在:', shop.name);
    }

    // 2. 创建商家用户（如果不存在）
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
    } else {
      console.log('商家用户已存在:', shopOwner.email);
    }

    // 3. 创建普通用户（如果不存在）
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
    } else {
      console.log('普通用户已存在:', user.email);
    }

    // 4. 创建示例商品
    const productCount = await Product.countDocuments({ shop_id: shop._id });
    if (productCount === 0) {
      const sampleProducts = [
        {
          shop_id: shop._id,
          platform_product_id: 'prod-001',
          name: '智能手表 Pro',
          description: '最新款智能手表，支持心率监测、血氧检测、运动追踪等功能',
          price: 1999,
          original_price: 2499,
          stock: 100,
          images: ['https://example.com/watch1.jpg', 'https://example.com/watch2.jpg'],
          category: '数码产品',
          tags: ['智能手表', '健康监测', '运动'],
          specs: [
            { name: '颜色', value: '黑色' },
            { name: '尺寸', value: '42mm' },
            { name: '电池', value: '300mAh' }
          ]
        },
        {
          shop_id: shop._id,
          platform_product_id: 'prod-002',
          name: '无线蓝牙耳机',
          description: '高清音质，降噪功能，续航可达24小时',
          price: 499,
          original_price: 699,
          stock: 200,
          images: ['https://example.com/earbuds1.jpg', 'https://example.com/earbuds2.jpg'],
          category: '数码产品',
          tags: ['蓝牙耳机', '降噪', '长续航'],
          specs: [
            { name: '颜色', value: '白色' },
            { name: '续航', value: '24小时' },
            { name: '防水等级', value: 'IPX4' }
          ]
        },
        {
          shop_id: shop._id,
          platform_product_id: 'prod-003',
          name: '便携充电宝',
          description: '20000mAh大容量，支持双向快充',
          price: 199,
          original_price: 299,
          stock: 300,
          images: ['https://example.com/powerbank1.jpg'],
          category: '数码配件',
          tags: ['充电宝', '大容量', '快充'],
          specs: [
            { name: '容量', value: '20000mAh' },
            { name: '输出功率', value: '22.5W' },
            { name: '输入功率', value: '18W' }
          ]
        }
      ];

      for (const productData of sampleProducts) {
        const product = await Product.create(productData);
        console.log('创建示例商品:', product.name);
      }
    } else {
      console.log('示例商品已存在，跳过创建');
    }

    // 5. 创建示例对话和消息
    const conversationCount = await Conversation.countDocuments({ shop_id: shop._id });
    if (conversationCount === 0) {
      // 创建三个示例对话
      for (let i = 0; i < 3; i++) {
        const conversation = await Conversation.create({
          shop_id: shop._id,
          customer_user_id: user._id.toString(),
          customer_name: user.name,
          status: i % 2 === 0 ? 'active' : 'closed',
          ai_handled: true,
          created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
          updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
          last_message: i === 0 ? '这款手表有什么颜色可选？' : i === 1 ? '谢谢，我已经下单了' : '请问什么时候能发货？',
          last_message_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
          unread_count: i === 0 ? 1 : 0,
          customer_info: {
            name: user.name,
            phone: '13800138000',
            email: user.email
          },
          related: {
            product_id: 'prod-001',
            product_name: '智能手表 Pro'
          }
        });

        console.log('创建示例对话:', conversation._id);

        // 为每个对话创建示例消息
        const sampleMessages = [
          {
            conversation_id: conversation._id,
            content: '您好，欢迎来到测试商家！有什么可以帮助您的吗？',
            sender_type: 'ai',
            sender_id: 'ai-bot',
            sender_name: '智能客服',
            content_type: 'text',
            message_direction: 'outgoing',
            created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 3600000),
            updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 3600000)
          },
          {
            conversation_id: conversation._id,
            content: i === 0 ? '我想了解一下智能手表 Pro' : i === 1 ? '这款蓝牙耳机的续航怎么样？' : '便携充电宝支持快充吗？',
            sender_type: 'customer',
            sender_id: user._id.toString(),
            sender_name: user.name,
            content_type: 'text',
            message_direction: 'incoming',
            created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 3000000),
            updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 3000000)
          },
          {
            conversation_id: conversation._id,
            content: i === 0 ? '智能手表 Pro 是我们的最新款产品，支持心率监测、血氧检测、运动追踪等多种功能' : i === 1 ? '这款蓝牙耳机的续航可达24小时，单次使用时间约6小时' : '是的，我们的便携充电宝支持双向快充，输出功率最高可达22.5W',
            sender_type: 'ai',
            sender_id: 'ai-bot',
            sender_name: '智能客服',
            content_type: 'text',
            message_direction: 'outgoing',
            created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 2400000),
            updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 2400000)
          },
          {
            conversation_id: conversation._id,
            content: i === 0 ? '这款手表有什么颜色可选？' : i === 1 ? '谢谢，我已经下单了' : '请问什么时候能发货？',
            sender_type: 'customer',
            sender_id: user._id.toString(),
            sender_name: user.name,
            content_type: 'text',
            message_direction: 'incoming',
            created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 1800000),
            updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 1800000)
          }
        ];

        // 如果是第一个对话，添加未回复的消息
        if (i === 0) {
          sampleMessages.push({
            conversation_id: conversation._id,
            content: '智能手表 Pro 有黑色、银色和金色三种颜色可选',
            sender_type: 'ai',
            sender_id: 'ai-bot',
            sender_name: '智能客服',
            content_type: 'text',
            message_direction: 'outgoing',
            created_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 1200000),
            updated_at: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 1200000)
          });
        }

        for (const msgData of sampleMessages) {
          const message = await Message.create(msgData);
          console.log('创建示例消息:', message._id);
        }
      }
    } else {
      console.log('示例对话已存在，跳过创建');
    }

    // 创建基础分类
    const baseCategories = [
      { name: '产品咨询', color: '#3f51b5', description: '关于产品的咨询' },
      { name: '订单问题', color: '#4caf50', description: '关于订单的问题' },
      { name: '售后服务', color: '#ff9800', description: '售后服务相关' },
      { name: '技术支持', color: '#9c27b0', description: '技术支持相关' },
      { name: '其他问题', color: '#607d8b', description: '其他类型的问题' }
    ];

    // 为每个商家用户添加基础分类
    const shopUsers = await User.find({ role: 'shop_owner' });
    for (const user of shopUsers) {
      for (const categoryData of baseCategories) {
        // 检查分类是否已存在
        const existingCategory = await Category.findOne({ name: categoryData.name, user_id: user.id });
        if (!existingCategory) {
          await Category.create({
            ...categoryData,
            user_id: user.id
          });
        }
      }
    }

    console.log('示例数据添加完成！');

  } catch (error) {
    console.error('添加示例数据失败:', error.message);
    return false;
  } finally {
    // 断开数据库连接
    await mongoose.disconnect();
  }
  return true;
}

// 执行脚本
async function main() {
  const success = await addSampleData();
  if (success) {
    console.log('脚本执行成功！');
    process.exit(0);
  } else {
    console.log('脚本执行失败！');
    process.exit(1);
  }
}

main();