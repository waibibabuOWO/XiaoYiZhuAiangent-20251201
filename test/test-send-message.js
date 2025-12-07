// 测试sendMessage方法是否返回正确的AI内容
const { CozeService } = require('./server/services/coze.service');

async function testSendMessage() {
  console.log('开始测试sendMessage方法...');
  
  const cozeService = new CozeService();
  
  try {
    const response = await cozeService.sendMessage('你好，测试一下');
    
    console.log('\nsendMessage方法返回结果:');
    console.log('状态码:', response.code);
    console.log('消息:', response.msg);
    console.log('数据部分:', JSON.stringify(response.data, null, 2));
    
    // 检查是否包含content字段
    if (response.data.content) {
      console.log('\n✅ AI生成的主要回答内容:');
      console.log(response.data.content);
      return true;
    } else {
      console.log('\n❌ 没有找到AI生成的主要回答内容');
      return false;
    }
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('完整错误:', error);
    return false;
  }
}

testSendMessage().then(success => {
  process.exit(success ? 0 : 1);
});
