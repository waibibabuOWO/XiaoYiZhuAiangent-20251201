const axios = require('axios');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function testConversationFlow() {
  const BASE_URL = 'http://localhost:5000';
  
  console.log('=== 对话系统流程测试 ===\n');
  
  try {
    // 1. 测试用户登录
    console.log('1. 测试普通用户登录...');
    const userLogin = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: '1234@1234.com',  // 使用普通用户
      password: '123456'
    });
    
    const userToken = userLogin.data.access_token;
    console.log('   用户登录成功');
    
    // 2. 诊断用户对话
    console.log('\n2. 诊断用户对话...');
    const diagnoseRes = await axios.get(`${BASE_URL}/api/diagnose/conversations`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log(`   用户对话数量: ${diagnoseRes.data.conversation_count}`);
    console.log(`   总消息数量: ${diagnoseRes.data.message_count}`);
    
    if (diagnoseRes.data.conversations.length > 0) {
      console.log('   对话列表:');
      diagnoseRes.data.conversations.forEach(conv => {
        console.log(`     - ${conv.id}: ${conv.status}`);
        console.log(`       创建时间: ${conv.created_at}`);
      });
    }
    
    // 3. 测试用户获取对话列表
    console.log('\n3. 测试用户获取对话列表API...');
    const userConvRes = await axios.get(`${BASE_URL}/api/conversations?page=1&page_size=10`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log(`   API返回对话数量: ${userConvRes.data.conversations.length}`);
    console.log(`   分页信息: 第${userConvRes.data.page}页，每页${userConvRes.data.page_size}条，共${userConvRes.data.total}条`);
    
    // 4. 测试创建新对话
    console.log('\n4. 测试创建新对话...');
    const newConvRes = await axios.post(`${BASE_URL}/api/conversations`, {
      related: {
        product_id: '',
        product_name: '',
        order_id: '',
        order_no: '',
        store_id: '',
        store_name: ''
      },
      content: '你好，我想咨询产品信息'
    }, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log(`   创建新对话成功: ${newConvRes.data._id}`);
    const newConversationId = newConvRes.data._id;
    
    // 5. 测试发送消息
    console.log('\n5. 测试发送消息...');
    await axios.post(`${BASE_URL}/api/messages/send`, {
      conversation_id: newConversationId,
      content: '这是测试消息',
      content_type: 'text'
    }, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log('   消息发送成功');
    
    // 6. 验证对话是否保存
    console.log('\n6. 验证对话是否保存...');
    const verifyConvRes = await axios.get(`${BASE_URL}/api/conversations/${newConversationId}`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log('   验证成功: 对话已保存');
    console.log(`   对话ID: ${verifyConvRes.data._id}`);
    console.log(`   对话内容: ${verifyConvRes.data.content}`);
    
    // 7. 获取对话消息
    console.log('\n7. 获取对话消息...');
    const messagesRes = await axios.get(`${BASE_URL}/api/conversations/${newConversationId}/messages`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    
    console.log(`   获取到 ${messagesRes.data.items.length} 条消息`);
    messagesRes.data.items.forEach((msg, index) => {
      console.log(`     消息 ${index + 1}: ${msg.content}`);
      console.log(`       类型: ${msg.content_type || msg.type}, 发送者: ${msg.sender_type || msg.sender}`);
    });
    
  } catch (error) {
    console.error('\n❌ 测试过程中出现错误:');
    console.error('错误信息:', error.message);
    if (error.response) {
      console.error('状态码:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
  
  rl.close();
}

testConversationFlow();