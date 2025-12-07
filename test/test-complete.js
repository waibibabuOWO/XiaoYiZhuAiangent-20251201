const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';

// 测试登录并返回令牌
async function login() {
  console.log('登录获取令牌...');
  const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
    username: '1234@1234.com',
    password: '1234'
  });
  
  console.log('✅ 登录成功');
  return loginResponse.data.access_token;
}

// 测试订单详情API
async function testOrderDetail(token, orderId) {
  console.log(`\n测试订单详情API (${orderId})...`);
  
  try {
    const orderResponse = await axios.get(
      `${BASE_URL}/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ 订单详情获取成功');
    console.log('   订单ID:', orderResponse.data.order._id);
    console.log('   订单状态:', orderResponse.data.order.status);
    return orderResponse.data.order;
  } catch (error) {
    if (error.response) {
      console.log(`❌ 订单详情获取失败 (${error.response.status})`);
      console.log('   错误信息:', error.response.data.message);
    } else {
      console.log('❌ 订单详情获取失败：无响应');
    }
    return null;
  }
}

// 测试订单列表API
async function testOrderList(token) {
  console.log('\n测试订单列表API...');
  
  try {
    const listResponse = await axios.get(
      `${BASE_URL}/orders`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ 订单列表获取成功');
    console.log('   订单数量:', listResponse.data.orders.length);
    return listResponse.data.orders;
  } catch (error) {
    if (error.response) {
      console.log(`❌ 订单列表获取失败 (${error.response.status})`);
      console.log('   错误信息:', error.response.data.message);
    } else {
      console.log('❌ 订单列表获取失败：无响应');
    }
    return null;
  }
}

// 测试订单咨询会话创建功能
async function testOrderConversation(token, orderId) {
  console.log(`\n测试创建订单咨询会话 (订单ID: ${orderId})...`);
  
  try {
    const conversationResponse = await axios.post(
      `${BASE_URL}/order-conversations`,
      {
        order_id: orderId,
        initial_message: '我对这个订单有疑问'
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✅ 订单咨询会话创建成功');
    console.log('   会话ID:', conversationResponse.data.conversation._id);
    return conversationResponse.data.conversation;
  } catch (error) {
    if (error.response) {
      console.log(`❌ 订单咨询会话创建失败 (${error.response.status})`);
      console.log('   错误信息:', error.response.data.message);
      if (error.response.data.error) {
        console.log('   详细错误:', error.response.data.error);
      }
    } else {
      console.log('❌ 订单咨询会话创建失败：无响应');
    }
    return null;
  }
}

// 主测试函数
async function runCompleteTest() {
  console.log('=== 完整测试开始 ===');
  
  try {
    // 登录获取令牌
    const token = await login();
    
    // 测试订单详情API修复
    // 1. 测试使用无效的订单ID（非ObjectId格式）
    await testOrderDetail(token, '1');
    
    // 测试订单列表API
    const orders = await testOrderList(token);
    
    // 2. 如果有订单，测试获取真实订单详情
    if (orders && orders.length > 0) {
      const realOrderId = orders[0]._id;
      const orderDetail = await testOrderDetail(token, realOrderId);
      
      // 如果订单详情获取成功，测试创建订单咨询会话
      if (orderDetail) {
        await testOrderConversation(token, realOrderId);
      }
    } else {
      console.log('\n⚠️  没有找到订单，无法测试订单咨询会话创建功能');
    }
    
    console.log('\n=== 完整测试结束 ===');
    return true;
  } catch (error) {
    console.log('\n❌ 测试过程中出现错误:', error.message);
    console.log('=== 完整测试结束 ===');
    return false;
  }
}

// 执行测试
runCompleteTest();