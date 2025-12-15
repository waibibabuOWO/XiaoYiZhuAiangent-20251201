// 测试数据生成脚本
// 运行方式：node generate_test_data.js

const fs = require('fs');
const path = require('path');

// 生成唯一ID
function generateId(prefix = '') {
  return `${prefix}${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 生成随机日期
function generateRandomDate(start = new Date(2024, 0, 1), end = new Date()) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// 生成测试用户数据
function generateUsers() {
  return [
    {
      id: generateId('user_'),
      username: 'admin',
      nickname: '系统管理员',
      email: 'admin@example.com',
      phone: '13800138000',
      avatar: '/assets/avatars/admin.jpg',
      status: 'active',
      role: 'admin',
      department_id: 'dept_001',
      department_name: '管理部',
      position: '系统管理员',
      skills: ['系统管理', '数据分析'],
      languages: ['中文', '英文'],
      working_hours: '9:00-18:00',
      created_at: new Date(2024, 0, 1).toISOString(),
      updated_at: new Date().toISOString(),
      last_login_at: new Date().toISOString(),
      login_device: 'Chrome',
      last_password_change: new Date(2024, 10, 1).toISOString(),
      online_status: 'online',
      settings: {
        notification_settings: {
          new_message_notification: true,
          sound_enabled: true,
          vibration_enabled: true,
          notification_preferences: {
            order_notification: true,
            chat_notification: true
          }
        },
        privacy_settings: {
          profile_visibility: 'private',
          do_not_disturb: false,
          data_sharing_consent: true
        }
      }
    },
    {
      id: generateId('user_'),
      username: 'shopowner',
      nickname: '商家张三',
      email: 'shopowner@example.com',
      phone: '13800138001',
      avatar: '/assets/avatars/shopowner.jpg',
      status: 'active',
      role: 'shop_owner',
      department_id: 'dept_002',
      department_name: '销售部',
      position: '商家',
      skills: ['产品管理', '客户服务'],
      languages: ['中文'],
      working_hours: '9:00-21:00',
      created_at: new Date(2024, 1, 1).toISOString(),
      updated_at: new Date().toISOString(),
      last_login_at: new Date().toISOString(),
      login_device: 'Firefox',
      last_password_change: new Date(2024, 10, 5).toISOString(),
      online_status: 'online',
      settings: {
        notification_settings: {
          new_message_notification: true,
          sound_enabled: true,
          vibration_enabled: false,
          notification_preferences: {
            order_notification: true,
            chat_notification: true
          }
        },
        privacy_settings: {
          profile_visibility: 'public',
          do_not_disturb: false,
          data_sharing_consent: true
        }
      }
    },
    {
      id: generateId('user_'),
      username: 'user001',
      nickname: '普通用户',
      email: 'user001@example.com',
      phone: '13800138002',
      avatar: '/assets/avatars/user.jpg',
      status: 'active',
      role: 'user',
      created_at: new Date(2024, 2, 1).toISOString(),
      updated_at: new Date().toISOString(),
      last_login_at: new Date().toISOString(),
      login_device: 'Safari',
      last_password_change: new Date(2024, 10, 10).toISOString(),
      online_status: 'offline',
      settings: {
        notification_settings: {
          new_message_notification: true,
          sound_enabled: false,
          vibration_enabled: false,
          notification_preferences: {
            order_notification: true,
            chat_notification: true
          }
        },
        privacy_settings: {
          profile_visibility: 'friends',
          do_not_disturb: false,
          data_sharing_consent: false
        }
      }
    }
  ];
}

// 生成测试产品数据
function generateProducts() {
  return [
    {
      id: generateId('prod_'),
      shop_id: 'shop_001',
      name: '智能手表 Pro',
      description: '全新一代智能手表，支持心率监测、血氧检测、睡眠分析等多种健康功能，长达7天续航。',
      price: 1299,
      original_price: 1599,
      stock: 100,
      images: ['/assets/smartwatch.svg', '/assets/smartwatch-2.jpg', '/assets/smartwatch-3.jpg'],
      category: '智能穿戴',
      specs: [
        { name: '颜色', value: '黑色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '颜色', value: '银色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '表带', value: '硅胶', price_adjustment: 0, stock_adjustment: 0 },
        { name: '表带', value: '金属', price_adjustment: 100, stock_adjustment: 0 }
      ],
      created_at: new Date(2024, 3, 1).toISOString(),
      updated_at: new Date().toISOString(),
      is_favorite: false
    },
    {
      id: generateId('prod_'),
      shop_id: 'shop_001',
      name: '无线蓝牙耳机',
      description: '主动降噪，高清音质，舒适佩戴，单次续航8小时，充电盒续航32小时。',
      price: 499,
      original_price: 699,
      stock: 200,
      images: ['/assets/earphone-1.jpg', '/assets/earphone-2.jpg', '/assets/earphone-3.jpg'],
      category: '音频设备',
      specs: [
        { name: '颜色', value: '黑色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '颜色', value: '白色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '版本', value: '标准版', price_adjustment: 0, stock_adjustment: 0 },
        { name: '版本', value: 'Pro版', price_adjustment: 100, stock_adjustment: 0 }
      ],
      created_at: new Date(2024, 4, 1).toISOString(),
      updated_at: new Date().toISOString(),
      is_favorite: true
    },
    {
      id: generateId('prod_'),
      shop_id: 'shop_001',
      name: '智能手机',
      description: '6.7英寸全面屏，1亿像素摄像头，5000mAh大电池，支持5G网络。',
      price: 3999,
      original_price: 4999,
      stock: 50,
      images: ['/assets/phone-1.jpg', '/assets/phone-2.jpg', '/assets/phone-3.jpg'],
      category: '手机通讯',
      specs: [
        { name: '颜色', value: '黑色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '颜色', value: '蓝色', price_adjustment: 0, stock_adjustment: 0 },
        { name: '存储', value: '128GB', price_adjustment: 0, stock_adjustment: 0 },
        { name: '存储', value: '256GB', price_adjustment: 500, stock_adjustment: 0 },
        { name: '存储', value: '512GB', price_adjustment: 1000, stock_adjustment: 0 }
      ],
      created_at: new Date(2024, 5, 1).toISOString(),
      updated_at: new Date().toISOString(),
      is_favorite: false
    }
  ];
}

// 生成测试订单数据
function generateOrders(users, products) {
  const orderStatuses = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
  const shippingAddresses = [
    {
      name: '张三',
      phone: '13800138002',
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      detail_address: '科技园南区8栋',
      zip_code: '518000'
    },
    {
      name: '李四',
      phone: '13800138003',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detail_address: '建国路88号',
      zip_code: '100022'
    },
    {
      name: '王五',
      phone: '13800138004',
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
      detail_address: '陆家嘴金融中心',
      zip_code: '200120'
    }
  ];

  return Array.from({ length: 10 }, (_, index) => {
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const quantity = Math.floor(Math.random() * 3) + 1;
    const orderStatus = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
    const shippingAddress = shippingAddresses[Math.floor(Math.random() * shippingAddresses.length)];
    const user = users.find(u => u.role === 'user') || users[0];

    return {
      id: generateId('order_'),
      shop_id: 'shop_001',
      platform_order_id: `PLT${Date.now()}${index}`,
      customer_user_id: user.id,
      customer_name: user.nickname,
      total_amount: randomProduct.price * quantity,
      status: orderStatus,
      items: [
        {
          product_id: randomProduct.id,
          product_name: randomProduct.name,
          product_image: randomProduct.images[0],
          quantity: quantity,
          unit_price: randomProduct.price,
          specs: [randomProduct.specs[0]]
        }
      ],
      shipping_address: shippingAddress,
      created_at: generateRandomDate().toISOString(),
      updated_at: new Date().toISOString()
    };
  });
}

// 生成测试聊天记录数据
function generateChatMessages(users) {
  const messageTypes = ['text', 'image', 'product'];
  const senderTypes = ['customer', 'merchant', 'ai'];
  const messages = [
    '你好，请问这个产品有货吗？',
    '是的，目前有现货。',
    '那这个产品支持退换货吗？',
    '支持7天无理由退换货，请放心购买。',
    '好的，那我下单了。',
    '感谢您的购买，祝您使用愉快！',
    '请问什么时候能发货？',
    '一般情况下，当天下午3点前下单，当天就能发货。',
    '好的，谢谢。',
    '不客气，有问题随时联系我们。'
  ];

  return Array.from({ length: 20 }, (_, index) => {
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    const messageType = messageTypes[Math.floor(Math.random() * messageTypes.length)];
    const senderType = senderTypes[Math.floor(Math.random() * senderTypes.length)];
    const user = users[Math.floor(Math.random() * users.length)];

    return {
      id: generateId('msg_'),
      conversation_id: generateId('conv_'),
      sender_id: user.id,
      sender_type: senderType,
      receiver_id: users.find(u => u.id !== user.id)?.id || user.id,
      content: randomMessage,
      type: messageType,
      status: 'read',
      created_at: generateRandomDate().toISOString(),
      updated_at: new Date().toISOString()
    };
  });
}

// 生成测试群聊数据
function generateGroupChats(users) {
  const groupChats = [
    {
      name: '产品交流群',
      description: '产品使用交流群',
      members_count: 10,
      messages_count: 50
    },
    {
      name: '优惠活动群',
      description: '最新优惠活动发布群',
      members_count: 20,
      messages_count: 100
    },
    {
      name: '技术支持群',
      description: '产品技术支持群',
      members_count: 15,
      messages_count: 80
    }
  ];

  return groupChats.map((chat, index) => {
    const adminUser = users.find(u => u.role === 'shop_owner') || users[0];
    return {
      id: generateId('group_'),
      name: chat.name,
      description: chat.description,
      admin_id: adminUser.id,
      shop_id: 'shop_001',
      members: users.map(user => ({
        user_id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.id === adminUser.id ? 'admin' : 'member',
        joined_at: generateRandomDate().toISOString()
      })),
      members_count: chat.members_count,
      statistics: {
        total_messages: chat.messages_count,
        ai_message_count: Math.floor(chat.messages_count * 0.2),
        last_message_at: generateRandomDate().toISOString()
      },
      settings: {
        allow_merchant_message: true,
        allow_customer_message: true,
        auto_reply_enabled: true
      },
      created_at: generateRandomDate().toISOString(),
      updated_at: new Date().toISOString()
    };
  });
}

// 生成并保存测试数据
function generateAndSaveTestData() {
  const users = generateUsers();
  const products = generateProducts();
  const orders = generateOrders(users, products);
  const chatMessages = generateChatMessages(users);
  const groupChats = generateGroupChats(users);

  const testData = {
    users,
    products,
    orders,
    chatMessages,
    groupChats,
    generated_at: new Date().toISOString()
  };

  // 保存数据到文件
  const outputPath = path.join(__dirname, 'test_data.json');
  fs.writeFileSync(outputPath, JSON.stringify(testData, null, 2), 'utf8');
  
  console.log('✅ 测试数据生成成功！');
  console.log(`📁 数据文件：${outputPath}`);
  console.log('\n📊 生成的数据统计：');
  console.log(`- 用户：${users.length} 个`);
  console.log(`- 产品：${products.length} 个`);
  console.log(`- 订单：${orders.length} 个`);
  console.log(`- 聊天记录：${chatMessages.length} 条`);
  console.log(`- 群聊：${groupChats.length} 个`);
  
  // 输出使用说明
  console.log('\n📖 使用说明：');
  console.log('1. 可以将生成的数据导入到数据库中进行测试');
  console.log('2. 可以在前端代码中模拟API调用，返回这些测试数据');
  console.log('3. 可以使用这些数据测试完整的业务流程');
  
  // 输出测试账号信息
  console.log('\n🔑 测试账号：');
  users.forEach(user => {
    console.log(`- ${user.nickname} (${user.role})`);
    console.log(`  用户名：${user.username}`);
    console.log(`  邮箱：${user.email}`);
    console.log(`  密码：123456 (默认)`);
    console.log();
  });
}

// 执行生成数据
if (require.main === module) {
  generateAndSaveTestData();
}

module.exports = {
  generateUsers,
  generateProducts,
  generateOrders,
  generateChatMessages,
  generateGroupChats,
  generateAndSaveTestData
};