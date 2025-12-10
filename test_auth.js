const fetch = require('node-fetch');
const { MongoClient } = require('mongodb');

// 环境变量
const API_URL = 'http://localhost:3000/api';
const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'xiaoshou';

// 测试认证状态
async function testAuth() {
  console.log('=== 测试认证状态 ===');
  
  // 从localStorage获取token（模拟前端）
  // 这里需要手动输入token，因为无法直接访问浏览器的localStorage
  const token = 'YOUR_AUTH_TOKEN_HERE';
  
  if (!token) {
    console.log('未找到认证token，请先登录并复制token。');
    return null;
  }
  
  console.log('使用token:', token);
  
  // 测试获取分类
  try {
    const categoriesResponse = await fetch(`${API_URL}/categories`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const categoriesData = await categoriesResponse.json();
    console.log('\n=== 获取分类结果 ===');
    console.log('状态码:', categoriesResponse.status);
    console.log('响应数据:', categoriesData);
  } catch (error) {
    console.error('获取分类失败:', error);
  }
  
  // 测试获取会话消息（需要会话ID）
  const conversationId = 'YOUR_CONVERSATION_ID_HERE';
  if (conversationId) {
    try {
      const messagesResponse = await fetch(`${API_URL}/conversations/${conversationId}/messages`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const messagesData = await messagesResponse.json();
      console.log('\n=== 获取会话消息结果 ===');
      console.log('状态码:', messagesResponse.status);
      console.log('响应数据:', messagesData);
    } catch (error) {
      console.error('获取会话消息失败:', error);
    }
  }
  
  return token;
}

// 测试数据库数据
async function testDatabase() {
  console.log('\n=== 测试数据库数据 ===');
  
  try {
    const client = await MongoClient.connect(MONGO_URL);
    const db = client.db(DB_NAME);
    
    // 检查分类数据
    const categories = await db.collection('categories').find().toArray();
    console.log('\n=== 分类数据 ===');
    console.log(`找到 ${categories.length} 个分类:`);
    categories.forEach(category => {
      console.log(`- ${category.name} (${category.id}) - 用户ID: ${category.user_id}`);
    });
    
    // 检查会话数据
    const conversations = await db.collection('conversations').find().limit(5).toArray();
    console.log('\n=== 会话数据（前5个） ===');
    console.log(`找到 ${conversations.length} 个会话:`);
    conversations.forEach(conversation => {
      console.log(`- 会话ID: ${conversation._id}, 用户ID: ${conversation.customer_user_id}, 商家ID: ${conversation.shop_id}`);
    });
    
    // 检查消息数据
    const messages = await db.collection('messages').find().limit(5).toArray();
    console.log('\n=== 消息数据（前5个） ===');
    console.log(`找到 ${messages.length} 条消息:`);
    messages.forEach(message => {
      console.log(`- 消息ID: ${message._id}, 会话ID: ${message.conversation_id}, 发送者类型: ${message.sender_type}`);
    });
    
    await client.close();
  } catch (error) {
    console.error('数据库测试失败:', error);
  }
}

// 运行测试
async function runTests() {
  await testAuth();
  await testDatabase();
}

runTests().catch(error => {
  console.error('测试失败:', error);
  process.exit(1);
});