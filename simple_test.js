const http = require('http');
const jwt = require('jsonwebtoken');

// 用户ID
const userId = '693a352e84e91ac989b4e609';

// 生成JWT令牌
const token = jwt.sign({ sub: userId }, 'your_jwt_secret_key_here');
console.log('生成的令牌:', token);

// 请求参数
const postData = JSON.stringify({
  message: '测试消息',
  // 不传递conversationId，强制创建新对话
});

// 配置请求
const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/ai/chat',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    'Content-Length': Buffer.byteLength(postData)
  }
};

// 发送请求
const req = http.request(options, (res) => {
  console.log(`状态码: ${res.statusCode}`);
  console.log('响应头:', res.headers);
  
  res.on('data', (chunk) => {
    console.log('响应体:', chunk.toString());
  });
  
  res.on('end', () => {
    console.log('响应结束');
  });
});

req.on('error', (e) => {
  console.error('请求失败:', e.message);
});

// 写入请求数据
req.write(postData);
req.end();
