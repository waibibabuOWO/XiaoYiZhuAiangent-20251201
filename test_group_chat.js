const axios = require('axios'); 
 const WebSocket = require('ws'); 
 
 const API_BASE = 'http://localhost:5000/api'; 
 const WS_URL = 'ws://localhost:5000/ws'; 
 
 async function testGroupChat() { 
   console.log('=== 测试群聊功能 ===\n'); 
   
   // 1. 用户登录
   console.log('1. 用户登录');
   const loginRes = await axios.post(`${API_BASE}/auth/login`, {
     email: 'test@example.com',
     password: 'password123'
   });
   
   const token = loginRes.data.access_token;
   const userId = loginRes.data.user._id;
   
   console.log(`登录成功，用户ID: ${userId}\n`); 
   
   // 2. 获取群聊列表
   console.log('2. 获取群聊列表');
   const groupsRes = await axios.get(`${API_BASE}/group-chats`, {
     headers: { Authorization: `Bearer ${token}` }
   });
   
   console.log(`用户有 ${groupsRes.data.group_chats.length} 个群聊\n`);
   
   // 3. 尝试加入第一个群聊（如果有的话）
   let groupId;
   if (groupsRes.data.group_chats.length > 0) {
     groupId = groupsRes.data.group_chats[0]._id;
     console.log(`3. 尝试加入群聊: ${groupId}`);
     try {
       await axios.post(`${API_BASE}/group-chats/${groupId}/join`, {}, {
         headers: { Authorization: `Bearer ${token}` }
       });
       console.log('成功加入群聊\n');
     } catch (error) {
       console.log(`加入群聊失败: ${error.response?.data?.message || error.message}\n`);
       console.log('=== 测试完成 ===');
       process.exit(0);
     }
   } else {
     console.log('3. 没有找到可用的群聊\n');
     console.log('=== 测试完成 ===');
     process.exit(0);
   } 
   
   // 4. WebSocket连接测试
   console.log('4. WebSocket连接测试');
   
   const ws = new WebSocket(`${WS_URL}/ws?token=${token}`);
   
   ws.on('open', () => {
     console.log('WebSocket连接已建立');
     
     // 发送测试消息
     setTimeout(() => {
       ws.send(JSON.stringify({
         event: 'group_message.send',
         data: {
           group_chat_id: groupId,
           content: '你好，智能助手！',
           content_type: 'text',
           sender_name: '测试用户'
         }
       }));
       console.log('已发送测试消息');
     }, 1000);
   });
   
   ws.on('message', (data) => {
     const message = JSON.parse(data);
     console.log('收到消息:', message.event);
     
     if (message.event === 'group_message.received') {
       console.log('收到群消息:', message.data.content?.substring(0, 50) + '...');
     }
   }); 
   
   ws.on('error', (error) => { 
     console.error('WebSocket错误:', error); 
   }); 
   
   // 5. 获取群聊消息历史
   setTimeout(async () => {
     console.log('\n5. 获取消息历史');
     
     const messagesRes = await axios.get(`${API_BASE}/group-chats/${groupId}/messages`, {
       headers: { Authorization: `Bearer ${token}` }
     });
     
     console.log(`获取到 ${messagesRes.data.group_messages.length} 条消息`);
     
     // 关闭WebSocket
     ws.close();
     console.log('\n=== 测试完成 ===');
     process.exit(0);
   }, 5000); 
 } 
 
 testGroupChat().catch(console.error);