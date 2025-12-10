const jwt = require('jsonwebtoken');

// 使用与后端相同的JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// 测试JWT生成和验证
function testJWT() {
  console.log('=== 测试JWT功能 ===');
  
  // 创建一个测试用户
  const testUser = {
    _id: 'test-user-id',
    email: 'test@example.com',
    role: 'customer',
    shop_id: 'test-shop-id'
  };
  
  // 生成JWT令牌
  const token = jwt.sign(
    { id: testUser._id, email: testUser.email, role: testUser.role, shop_id: testUser.shop_id },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  console.log('生成的JWT令牌:', token);
  
  // 验证JWT令牌
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('验证成功，解码结果:', decoded);
  } catch (error) {
    console.error('验证失败:', error.message);
  }
  
  // 测试使用错误密钥验证
  try {
    const decoded = jwt.verify(token, 'wrong-secret-key');
    console.log('使用错误密钥验证成功，解码结果:', decoded);
  } catch (error) {
    console.error('使用错误密钥验证失败:', error.message);
  }
}

// 运行测试
testJWT();
