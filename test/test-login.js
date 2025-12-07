const axios = require('axios');

// 测试登录接口，尝试不同的密码
async function testLoginWithDifferentPasswords() {
  const testUsers = [
    { email: '1234@1234.com', passwords: ['password123', '1234', '123'] },
    { email: '123@123.com', passwords: ['password123', '1234', '123'] }
  ];

  for (const user of testUsers) {
    console.log(`\nTesting login for user: ${user.email}`);
    for (const password of user.passwords) {
      console.log(`  Trying password: ${password}`);
      try {
        const response = await axios.post('http://localhost:5000/api/auth/login', {
          email: user.email,
          password: password
        });
        console.log(`  ✅ Login successful with password '${password}'`);
        console.log(`  Response: ${JSON.stringify(response.data, null, 2)}`);
        break; // 如果成功，停止尝试其他密码
      } catch (error) {
        console.log(`  ❌ Login failed with password '${password}': ${error.response ? error.response.data.message : error.message}`);
      }
    }
  }
}

testLoginWithDifferentPasswords();