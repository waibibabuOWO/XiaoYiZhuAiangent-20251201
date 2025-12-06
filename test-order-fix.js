const axios = require('axios');

// 测试配置
const BASE_URL = 'http://localhost:5000/api';

// 测试订单详情API修复
async function testOrderDetailFix() {
  console.log('测试订单详情API修复...');
  
  try {
    // 1. 首先登录获取认证令牌
    console.log('1. 登录获取令牌...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: '1234@1234.com',
      password: '1234'
    });
    
    console.log('✅ 登录成功');
    const token = loginResponse.data.access_token;
    
    // 2. 测试使用无效的订单ID（非ObjectId格式）
    console.log('\n2. 测试使用无效的订单ID（非ObjectId格式）...');
    try {
      const invalidOrderResponse = await axios.get(
        `${BASE_URL}/orders/1`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      console.log('❌ 测试失败：应该返回400错误，但返回了成功');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        console.log('✅ 测试成功：正确返回了400错误');
        console.log('   错误信息:', error.response.data.message);
      } else {
        console.log('❌ 测试失败：返回了错误的状态码', error.response ? error.response.status : '无响应');
      }
    }
    
    // 3. 测试使用有效的ObjectId格式但不存在的订单ID
    console.log('\n3. 测试使用有效的ObjectId格式但不存在的订单ID...');
    try {
      const nonExistentOrderResponse = await axios.get(
        `${BASE_URL}/orders/69339b3f01ff18f3feb53163`, // 不存在的订单ID
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      console.log('❌ 测试失败：应该返回404错误，但返回了成功');
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('✅ 测试成功：正确返回了404错误');
        console.log('   错误信息:', error.response.data.message);
      } else {
        console.log('❌ 测试失败：返回了错误的状态码', error.response ? error.response.status : '无响应');
        if (error.response) {
          console.log('   错误详情:', error.response.data);
        }
      }
    }
    
    console.log('\n🎉 所有测试完成！');
    return true;
  } catch (error) {
    console.error('❌ 测试过程中出现错误:', error.message);
    if (error.response) {
      console.error('   响应状态:', error.response.status);
      console.error('   响应数据:', error.response.data);
    }
    return false;
  }
}

// 执行测试
testOrderDetailFix();