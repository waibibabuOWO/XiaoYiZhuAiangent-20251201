// Coze API服务
const axios = require('axios');
require('dotenv').config();

class CozeService {
  constructor() {
    this.apiKey = process.env.COZE_API_KEY || '';
    this.botId = process.env.COZE_BOT_ID || '7554089223146815542';
    this.baseUrl = 'https://api.coze.cn/v3/chat/completions';
  }

  async sendMessage(message, conversationId = null, userInfo = {}) {
    try {
      if (!this.apiKey) {
        throw new Error('COZE_API_KEY 未配置');
      }

      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-Coze-Agent-Id': this.botId,
        'X-Request-Id': `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
      };

      const data = {
        bot_id: this.botId,
        user: userInfo.id || `user_${Date.now()}`,
        query: message,
        conversation_id: conversationId || undefined,
        stream: false
      };

      const response = await axios.post(this.baseUrl, data, { headers });
      return response.data;
    } catch (error) {
      console.error('Coze API 调用失败:', error.response?.data || error.message);
      throw error;
    }
  }

  async getConversationHistory(conversationId) {
    try {
      if (!this.apiKey) {
        throw new Error('COZE_API_KEY 未配置');
      }

      // 注意：Coze API可能没有直接获取历史记录的端点，需要根据实际API文档调整
      // 这里提供一个示例实现，实际使用时需要根据Coze API文档修改
      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      };

      const response = await axios.get(`${this.baseUrl}/${conversationId}/messages`, { headers });
      return response.data;
    } catch (error) {
      console.error('获取Coze对话历史失败:', error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = { CozeService };