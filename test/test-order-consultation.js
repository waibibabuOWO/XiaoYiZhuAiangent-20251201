const axios = require('axios');

// 配置测试参数
const BASE_URL = 'http://localhost:5000';
const TEST_USERNAME = '123@123.com';
const TEST_PASSWORD = '123';
const TEST_PLATFORM_ORDER_ID = 'platform1'; // 与创建的测试订单匹配

// 登录获取令牌
async function login() {
  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: TEST_USERNAME,
      password: TEST_PASSWORD
    });
    console.log('登录成功:', response.data.message || '登录成功');
    console.log('返回数据:', response.data);
    return response.data.access_token;
  } catch (error) {
    console.error('登录失败:', error.response?.data?.message || error.message);
    console.error('错误详情:', error.response?.data);
    throw error;
  }
}

// 测试获取订单详情
async function testGetOrderDetail(token) {
  try {
    const response = await axios.get(`${BASE_URL}/api/orders/${TEST_PLATFORM_ORDER_ID}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('获取订单详情成功:', {
      order_id: response.data.order._id,
      platform_order_id: response.data.order.platform_order_id,
      customer_user_id: response.data.order.customer_user_id,
      total_amount: response.data.order.total_amount
    });
    return response.data.order;
  } catch (error) {
    console.error('获取订单详情失败:', error.response?.data?.message || error.message);
    throw error;
  }
}

// 测试创建订单咨询会话
async function testCreateOrderConsultation(token, order) {
  try {
    // 构建初始消息
    const initialMessage = `我想咨询关于订单${order.platform_order_id}的问题：\n\n订单编号：${order.platform_order_id}\n订单创建时间：${new Date(order.created_at).toLocaleString()}\n订单状态：${order.status}\n订单金额：¥${order.total_amount.toFixed(2)}\n\n订单商品：\n${order.items.map(item => `- ${item.product_name} x${item.quantity} (¥${item.unit_price.toFixed(2)})`).join('\n')}`;

    console.log('\n创建订单咨询会话的请求参数:');
    console.log('URL:', `${BASE_URL}/api/conversations/order`);
    console.log('请求体:', {
      order_id: order.platform_order_id,
      initial_message: initialMessage.substring(0, 50) + '...', // 只显示前50个字符
      product_ids: order.items.map(item => item.product_id)
    });

    const response = await axios.post(`${BASE_URL}/api/conversations/order`, {
      order_id: order.platform_order_id,
      initial_message: initialMessage,
      product_ids: order.items.map(item => item.product_id)
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    console.log('创建订单咨询会话成功:', {
      conversation_id: response.data._id,
      status: response.data.status,
      order_info: response.data.order_info ? '存在' : '不存在',
      related: response.data.related ? '存在' : '不存在'
    });
    
    // 打印完整的响应数据
    console.log('完整响应数据:', JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error) {
    console.error('创建订单咨询会话失败:', error.message);
    if (error.response) {
      console.error('响应状态码:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
      console.error('响应头:', error.response.headers);
    } else if (error.request) {
      console.error('没有收到响应:', error.request);
    } else {
      console.error('请求配置错误:', error.message);
    }
    throw error;
  }
}

// 执行完整测试流程
async function runTest() {
  console.log('开始测试订单咨询流程...');
  try {
    // 1. 登录获取令牌
    const token = await login();
    
    // 2. 获取订单详情
    const order = await testGetOrderDetail(token);
    
    // 3. 创建订单咨询会话
    const conversation = await testCreateOrderConsultation(token, order);
    
    console.log('\n✅ 订单咨询流程测试通过！');
    return true;
  } catch (error) {
    console.error('\n❌ 订单咨询流程测试失败！');
    return false;
  }
}

// 执行测试
runTest();