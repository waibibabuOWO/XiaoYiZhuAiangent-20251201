// 综合测试脚本 - 模拟用户完整操作流程
// 测试登录、获取分类、获取会话消息等功能

const axios = require('axios');

// 模拟localStorage
const localStorage = {
  _data: {},
  getItem(key) {
    return this._data[key] || null;
  },
  setItem(key, value) {
    this._data[key] = String(value);
  },
  removeItem(key) {
    delete this._data[key];
  },
  clear() {
    this._data = {};
  }
};

// 提取API常量和存储键
const API_URL = 'http://localhost:5000/api';
const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info'
};

// 模拟AuthService
class MockAuthService {
  getAuthHeaders() {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  
  setAuthData(loginResponse) {
    const accessToken = loginResponse.access_token || loginResponse.token;
    const refreshToken = loginResponse.refresh_token;
    const expiresIn = loginResponse.expires_in || 3600;
    
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    
    if (loginResponse.user) {
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(loginResponse.user));
    }
  }
}

// 模拟ConversationService
class MockConversationService {
  constructor() {
    this.authService = new MockAuthService();
    this.baseUrl = API_URL;
  }
  
  async login(email, password) {
    try {
      const response = await axios.post(`${this.baseUrl}/auth/login`, {
        email,
        password
      });
      
      this.authService.setAuthData(response.data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  
  async getCategories() {
    try {
      const headers = this.authService.getAuthHeaders();
      const response = await axios.get(`${this.baseUrl}/categories`, {
        headers: headers
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  
  async getConversationList() {
    try {
      const headers = this.authService.getAuthHeaders();
      const response = await axios.get(`${this.baseUrl}/conversations`, {
        headers: headers
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  
  async getConversationMessages(conversationId) {
    try {
      const headers = this.authService.getAuthHeaders();
      const response = await axios.get(`${this.baseUrl}/conversations/${conversationId}/messages`, {
        headers: headers
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  
  async getMessageList(params) {
    try {
      const headers = this.authService.getAuthHeaders();
      const response = await axios.get(`${this.baseUrl}/messages`, {
        headers: headers,
        params: params
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

// 测试函数
async function runIntegratedTests() {
  console.log('=== 综合测试 - 用户完整操作流程 ===\n');
  
  const conversationService = new MockConversationService();
  let testConversationId = null;
  
  try {
    // 1. 测试登录功能
    console.log('1. 登录测试...');
    // 修复密码：从add_users.js中看到正确的密码是'1234'
    const loginResponse = await conversationService.login('1234@1234.com', '1234');
    console.log('   ✅ 登录成功，获取到token:', loginResponse.access_token ? 'Yes' : 'No');
    console.log('   ✅ 用户信息:', loginResponse.user ? `${loginResponse.user.name} (${loginResponse.user.email})` : 'No user info');
    
    // 2. 测试获取分类
    console.log('\n2. 获取分类测试...');
    const categories = await conversationService.getCategories();
    console.log(`   ✅ 获取分类成功，共${Array.isArray(categories) ? categories.length : Object.keys(categories).length}个分类:`);
    if (Array.isArray(categories)) {
      categories.forEach(category => {
        console.log(`      - ${category.name} (${category.id})`);
      });
    } else {
      Object.values(categories).forEach(category => {
        console.log(`      - ${category.name} (${category.id})`);
      });
    }
    
    // 3. 测试获取会话列表
    console.log('\n3. 获取会话列表测试...');
    const conversations = await conversationService.getConversationList();
    console.log(`   ✅ 获取会话列表成功，共${Array.isArray(conversations) ? conversations.length : Object.keys(conversations).length}个会话:`);
    if (Array.isArray(conversations)) {
      conversations.forEach((conversation, index) => {
        console.log(`      - ${conversation.name || `会话${index + 1}`} (${conversation.id})`);
        if (!testConversationId) testConversationId = conversation.id;
      });
    } else {
      Object.values(conversations).forEach((conversation, index) => {
        console.log(`      - ${conversation.name || `会话${index + 1}`} (${conversation.id})`);
        if (!testConversationId) testConversationId = conversation.id;
      });
    }
    
    // 4. 测试获取会话消息
    if (testConversationId) {
      console.log('\n4. 获取会话消息测试...');
      const messages = await conversationService.getConversationMessages(testConversationId);
      if (Array.isArray(messages)) {
        console.log(`   ✅ 获取会话消息成功，共${messages.length}条消息:`);
        messages.slice(0, 3).forEach((message, index) => {
          console.log(`      ${index + 1}. ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
        });
        if (messages.length > 3) {
          console.log(`      ... 还有${messages.length - 3}条消息`);
        }
      } else if (messages && messages.messages) {
        console.log(`   ✅ 获取会话消息成功，共${messages.messages.length}条消息:`);
        messages.messages.slice(0, 3).forEach((message, index) => {
          console.log(`      ${index + 1}. ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
        });
        if (messages.messages.length > 3) {
          console.log(`      ... 还有${messages.messages.length - 3}条消息`);
        }
      } else {
        console.log('   ✅ 获取会话消息成功，响应数据:', messages);
      }
    } else {
      console.log('\n4. 获取会话消息测试...');
      console.log('   ⚠️  没有找到可用的会话ID，跳过测试');
    }
    
    // 5. 测试获取消息列表
    console.log('\n5. 获取消息列表测试...');
    // 修复：添加conversation_id参数，因为服务器端API要求必须提供
    const messageListParams = {
      conversation_id: testConversationId,
      limit: 5,
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    
    if (testConversationId) {
      const messageList = await conversationService.getMessageList(messageListParams);
      console.log(`   ✅ 获取消息列表成功:`);
      if (Array.isArray(messageList)) {
        console.log(`      共${messageList.length}条消息:`);
        messageList.forEach((message, index) => {
          console.log(`      ${index + 1}. ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
        });
      } else if (messageList && messageList.items) {
        console.log(`      共${messageList.items.length}条消息:`);
        messageList.items.forEach((message, index) => {
          console.log(`      ${index + 1}. ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`);
        });
      } else {
        console.log('      响应数据:', messageList);
      }
    } else {
      console.log('   ⚠️  没有找到可用的会话ID，跳过消息列表测试');
    }
    
    console.log('\n=== 所有测试都已通过！系统功能正常 ===');
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.response ? error.response.data : error.message);
    console.error('测试失败详情:', error);
    process.exit(1);
  }
}

// 运行测试
runIntegratedTests();
