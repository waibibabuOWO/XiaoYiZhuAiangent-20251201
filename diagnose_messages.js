// diagnose_messages.js 
 const axios = require('axios'); 
 
 async function diagnoseMessages() { 
   const BASE_URL = 'http://localhost:5000'; // API运行在端口5000上
   
   console.log('=== 消息API诊断 ===\n'); 
   
   try { 
     // 1. 用户登录 
     console.log('1. 用户登录...'); 
     const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, { 
       email: 'test_ai_user@example.com', // 使用已知的测试用户邮箱
       password: 'password123' 
     }); 
     
     const token = loginRes.data.access_token; 
     console.log('   登录成功'); 
     console.log('   用户ID:', loginRes.data.user.id); 
     console.log('   用户角色:', loginRes.data.user.role); 
     
     // 2. 获取对话列表 
     console.log('\n2. 获取对话列表...'); 
     const convRes = await axios.get(`${BASE_URL}/api/conversations`, { 
       headers: { Authorization: `Bearer ${token}` } 
     }); 
     
     const conversations = convRes.data.conversations || convRes.data.items || []; 
     console.log(`   找到对话: ${conversations.length} 条`); 
     if (conversations.length > 0) {
       console.log('   前3条对话ID:', conversations.slice(0, 3).map(c => c.id || c._id).join(', '));
     } 
     
     if (conversations.length === 0) { 
       console.log('   没有找到对话，无法测试消息API'); 
       return; 
     } 
     
     // 3. 测试每个对话的消息API 
     for (let i = 0; i < Math.min(3, conversations.length); i++) { 
       const conv = conversations[i]; 
       const conversationId = conv.id || conv._id; 
       
       console.log(`\n3.${i + 1} 测试对话消息 (ID: ${conversationId})`); 
       
       const urls = [ 
         // `${BASE_URL}/api/conversations/${conversationId}/messages`, // 未实现的端点
         `${BASE_URL}/api/messages/conversation/${conversationId}`, // 路径参数方式 (已知可用)
         `${BASE_URL}/api/messages?conversation_id=${conversationId}` // 查询参数方式 (已知可用)
       ]; 
       
       let success = false; 
       for (let j = 0; j < urls.length; j++) { 
         try { 
           console.log(`   尝试API端点 ${j + 1}: ${urls[j]}`); 
           const msgRes = await axios.get(urls[j], { 
             headers: { Authorization: `Bearer ${token}` } 
           }); 
           
           console.log(`     状态码: ${msgRes.status}`); 
           
           // 检查响应格式 
           let messageCount = 0; 
           let messages = [];
           
           if (Array.isArray(msgRes.data)) { 
             messageCount = msgRes.data.length; 
             messages = msgRes.data;
           } else if (msgRes.data && Array.isArray(msgRes.data.items)) { 
             messageCount = msgRes.data.items.length; 
             messages = msgRes.data.items;
           } else if (msgRes.data && Array.isArray(msgRes.data.messages)) { 
             messageCount = msgRes.data.messages.length; 
             messages = msgRes.data.messages;
           } else if (msgRes.data && Array.isArray(msgRes.data.data)) { 
             messageCount = msgRes.data.data.length; 
             messages = msgRes.data.data;
           }
           
           console.log(`     找到消息: ${messageCount} 条`); 
           
           // 打印前几条消息的摘要
           if (messageCount > 0) {
             console.log('     前2条消息:');
             messages.slice(0, 2).forEach((msg, index) => {
               console.log(`       ${index + 1}. [${msg.role || 'unknown'}] ${msg.content?.substring(0, 50) || '无内容'}${msg.content?.length > 50 ? '...' : ''}`);
             });
           }
           
           success = true; 
           break; 
           
         } catch (error) { 
           console.log(`     失败: ${error.response?.status || error.code} - ${error.message}`); 
         } 
       } 
       
       if (!success) { 
         console.log('   ❌ 所有API端点都失败'); 
       } 
     } 
     
   } catch (error) { 
     console.error('\n❌ 诊断失败:'); 
     console.error('错误信息:', error.message); 
     if (error.response) { 
       console.error('状态码:', error.response.status); 
       console.error('响应数据:', error.response.data); 
     } 
   } 
 } 
 
 diagnoseMessages();