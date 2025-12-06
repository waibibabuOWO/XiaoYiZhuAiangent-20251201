const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';
const TEST_ORDER_ID = '69339b3f01ff18f3feb53162'; // 实际的测试订单ID
const TEST_USER_ID = 'buyer-001'; // 与测试订单中的customer_user_id一致

// 测试订单咨询会话创建
async function testCreateOrderConversation() {
  console.log('测试订单咨询会话创建功能...');
  
  try {
    // 1. 首先登录获取认证令牌
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: '1234@1234.com',
      password: '1234'
    });
    
    console.log('✅ 登录成功，用户信息:', JSON.stringify(loginResponse.data.user, null, 2));
    const token = loginResponse.data.access_token;
    
    // 2. 创建订单咨询会话
    const conversationResponse = await axios.post(
      `${BASE_URL}/conversations/order`,
      {
        order_id: TEST_ORDER_ID,
        user_id: TEST_USER_ID,
        initial_message: '我想咨询一下这个订单的物流情况'
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ 订单咨询会话创建成功，会话ID:', conversationResponse.data._id);
    console.log('✅ 会话详情:', JSON.stringify(conversationResponse.data, null, 2));
    
    // 3. 获取会话详情
    const conversationDetailResponse = await axios.get(
      `${BASE_URL}/conversations/${conversationResponse.data._id}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    
    console.log('✅ 获取会话详情成功:', conversationDetailResponse.data);
    
    // 4. 验证会话是否包含订单信息
    if (conversationDetailResponse.data.related && conversationDetailResponse.data.related.order_id) {
      console.log('✅ 会话包含正确的订单信息');
    } else {
      console.log('❌ 会话未包含订单信息');
    }
    
    return true;
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('❌ 响应状态:', error.response.status);
      console.error('❌ 响应数据:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('❌ 请求已发送但未收到响应');
    }
    // 输出错误堆栈以帮助调试
    console.error('❌ 错误堆栈:', error.stack);
    return false;
  }
}

// 测试主函数
async function runTests() {
  console.log('=== 订单咨询会话创建功能测试 ===\n');
  
  const result = await testCreateOrderConversation();
  
  if (result) {
    console.log('\n🎉 所有测试通过！订单咨询会话创建功能正常工作。');
  } else {
    console.log('\n💥 测试失败！订单咨询会话创建功能存在问题。');
  }
}

// 执行测试
runTests();
