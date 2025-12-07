const axios = require('axios');

// 测试更新用户name字段的功能
async function testNameUpdate() {
  try {
    // 1. 首先登录获取token
    const loginResponse = await axios.post('http://localhost:5000/auth/login', {
      email: 'admin@example.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.access_token;
    console.log('登录成功，获取到token:', token);
    
    // 2. 获取当前用户信息
    const profileResponse = await axios.get('http://localhost:5000/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const currentUser = profileResponse.data.user;
    console.log('当前用户信息:', currentUser);
    
    // 3. 更新用户name字段
    const newName = `测试用户_${Date.now()}`;
    const updateResponse = await axios.put('http://localhost:5000/users/profile', {
      name: newName
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('更新name字段成功:', updateResponse.data);
    
    // 4. 验证更新是否生效
    const updatedProfileResponse = await axios.get('http://localhost:5000/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const updatedUser = updatedProfileResponse.data.user;
    console.log('更新后的用户信息:', updatedUser);
    
    if (updatedUser.name === newName) {
      console.log('✅ 测试通过！name字段更新成功并在后端生效。');
    } else {
      console.error('❌ 测试失败！name字段未成功更新。');
    }
    
  } catch (error) {
    console.error('测试过程中发生错误:', error.response ? error.response.data : error.message);
  }
}

testNameUpdate();