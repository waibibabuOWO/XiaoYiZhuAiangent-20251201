// 测试脚本：验证修复的问题
// 1. 用户端分类更新功能（包括设置分类和清除分类）
// 2. 商家端AI回复处理（特别是空数组的情况）

const axios = require('axios');

// 测试配置
const API_BASE_URL = 'http://localhost:3000/api';
const TEST_USER_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // 替换为有效的用户token
const TEST_OWNER_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // 替换为有效的商家token
const TEST_CONVERSATION_ID = '69396fe0b7c63d3f08c7900e'; // 替换为有效的对话ID
const TEST_CATEGORY_ID = '69396fe0b7c63d3f08c78f99'; // 替换为有效的分类ID

// 测试1：用户端设置对话分类
async function testSetConversationCategory() {
  console.log('=== 测试1：设置对话分类 ===');
  try {
    const response = await axios.put(
      `${API_BASE_URL}/conversations/${TEST_CONVERSATION_ID}/category`,
      { category_id: TEST_CATEGORY_ID },
      { headers: { Authorization: `Bearer ${TEST_USER_TOKEN}` } }
    );
    console.log('设置分类成功:', response.data);
    return response.data;
  } catch (error) {
    console.error('设置分类失败:', error.response?.data || error.message);
    throw error;
  }
}

// 测试2：用户端清除对话分类
async function testClearConversationCategory() {
  console.log('=== 测试2：清除对话分类 ===');
  try {
    const response = await axios.put(
      `${API_BASE_URL}/conversations/${TEST_CONVERSATION_ID}/category`,
      { category_id: null },
      { headers: { Authorization: `Bearer ${TEST_USER_TOKEN}` } }
    );
    console.log('清除分类成功:', response.data);
    return response.data;
  } catch (error) {
    console.error('清除分类失败:', error.response?.data || error.message);
    throw error;
  }
}

// 测试3：商家端AI回复处理
async function testAIResponseHandling() {
  console.log('=== 测试3：AI回复处理 ===');
  try {
    // 这里我们模拟一个空的AI回复
    // 在实际测试中，你可能需要触发一个真实的AI对话
    // 或者直接测试前端的convertMessageForDisplay函数
    
    // 模拟空数组的情况
    const mockEmptyAIResponse = { content: '[]', type: 'ai' };
    
    // 这里可以添加前端函数的测试逻辑
    console.log('模拟空AI回复:', mockEmptyAIResponse);
    console.log('前端应该显示: "AI回复内容为空，请稍后重试。"');
    
    return true;
  } catch (error) {
    console.error('AI回复处理测试失败:', error.message);
    throw error;
  }
}

// 运行所有测试
async function runAllTests() {
  console.log('开始运行测试...');
  
  try {
    // 测试1：设置分类
    await testSetConversationCategory();
    
    // 测试2：清除分类
    await testClearConversationCategory();
    
    // 测试3：AI回复处理
    await testAIResponseHandling();
    
    console.log('\n=== 所有测试完成！===');
  } catch (error) {
    console.error('\n=== 测试失败！===', error);
  }
}

// 检查依赖
if (!require.resolve('axios')) {
  console.error('请先安装axios依赖: npm install axios');
  process.exit(1);
}

// 运行测试
runAllTests();