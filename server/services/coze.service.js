// Coze API服务
const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// 引入模型
const AIConfig = require('../models/aiconfig');
const Conversation = require('../models/conversation');
const mongoose = require('mongoose');

class CozeService {
  constructor() {
    this.apiKey = process.env.COZE_API_KEY || '';
    this.botId = process.env.COZE_BOT_ID || '';
    // 使用正确的聊天API端点（使用下划线而不是连字符）
    this.baseUrl = `https://api.coze.cn/open_api/v2/chat`;
    // 消息存储，用于保存用户问题和requestId的对应关系
    this.messageStore = new Map();
    // 存储当前请求对应的AI配置
    this.aiConfigStore = new Map();
  }

  async sendMessage(message, conversationId = null, userInfo = null) {
    console.log('=== 进入sendMessage方法 ===');
    console.log('参数:', { message, conversationId, userInfo });
    
    // 如果API配置不完整，返回错误
    if (!this.apiKey || !this.botId) {
      throw new Error('AI配置不完整，无法使用Coze API');
    }

    try {
      // 生成唯一的requestId
      const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 保存用户问题和AI配置到存储中
      this.messageStore.set(requestId, message);
      if (userInfo && userInfo.shop_id) {
        const aiConfig = await AIConfig.findOne({ shop_id: userInfo.shop_id });
        if (aiConfig) {
          this.aiConfigStore.set(requestId, aiConfig);
        }
      }
      
      // 构建请求头
      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
      };
      
      // 构建请求数据
      const requestData = {
        "conversation_id": conversationId || `conv_${Date.now()}`,
        "bot_id": this.botId,
        "user": "123456789", // 用户标识，实际应用中应使用真实用户ID
        "query": message,
        "stream": false
      };
      
      console.log('调用Coze API发送消息:', {
        url: this.baseUrl,
        headers: { ...headers, 'Authorization': 'Bearer [HIDDEN]' }, // 隐藏API密钥
        data: requestData
      });
      
      // 调用Coze API发送消息
      const response = await axios.post(this.baseUrl, requestData, { headers });
      
      console.log('Coze API完整响应:', response.data);
      console.log('Coze API响应状态码:', response.status);
      console.log('Coze API响应头:', response.headers);
      console.log('Coze API响应messages字段:', JSON.stringify(response.data.messages, null, 2));
      
      // 保存用户问题与requestId的对应关系，用于后续获取结果
      this.messageStore.set(requestId, message);
      
      // 从messages数组中提取AI的主要回答内容
      // 先寻找type为answer的assistant消息
      let aiAnswer = response.data.messages?.find(msg => 
        msg.role === 'assistant' && msg.type === 'answer'
      )?.content || '';
      
      // 如果没有找到，尝试寻找type为text的assistant消息（Coze API可能返回这种类型）
      if (!aiAnswer && response.data.messages) {
        const textMessage = response.data.messages.find(msg => 
          msg.role === 'assistant' && msg.type === 'text'
        );
        if (textMessage) {
          aiAnswer = textMessage.content;
          console.log('找到type为text的assistant消息:', textMessage);
        } else {
          // 如果还是没有找到，尝试直接找assistant角色的消息，不考虑type
          const assistantMessage = response.data.messages.find(msg => 
            msg.role === 'assistant'
          );
          if (assistantMessage) {
            aiAnswer = assistantMessage.content;
            console.log('找到assistant消息（不考虑type）:', assistantMessage);
          } else {
            console.log('没有找到assistant角色的消息');
          }
        }
      }
      
      console.log('最终提取的AI回答:', aiAnswer);

      // 提取所有assistant角色的消息，用于后续处理
      const assistantMessages = response.data.messages?.filter(msg => 
        msg.role === 'assistant'
      ) || [];

      // 调整响应结构，确保与原有代码兼容
      const adjustedResponse = {
        data: {
          id: requestId,
          conversation_id: response.data.conversation_id || conversationId || `conv_${Date.now()}`,
          bot_id: this.botId,
          created_at: Math.floor(Date.now() / 1000),
          status: 'completed', // 直接返回completed状态，因为API已经立即返回了结果
          // 包含AI生成的主要回答内容
          content: aiAnswer,
          // 包含所有assistant角色的消息
          messages: assistantMessages,
          // 保留完整的messages数组，便于调试和扩展
          full_messages: response.data.messages || []
        },
        code: response.data.code || 0,
        msg: response.data.msg || 'success'
      };
      
      // 保存AI回复到数据库
      try {
        // 只有当conversationId是有效的ObjectId时才保存到数据库
        if (conversationId && mongoose.Types.ObjectId.isValid(conversationId)) {
          // 找到AI回复
          const aiMessage = response.data.messages?.find(msg => msg.role === 'assistant');
          if (aiMessage) {
            await mongoose.model('Message').create({
              conversation_id: conversationId,
              content: aiMessage.content,
              sender_type: 'ai',
              sender_id: 'ai-bot',
              sender_name: '智能客服',
              content_type: 'text',
              message_direction: 'outgoing',
              message_type: 'automatic_reply'
            });
            console.log('AI回复已保存到数据库');
          }
        }
      } catch (dbError) {
        console.error('保存AI回复到数据库失败:', dbError.message);
        // 保存失败不影响主要功能
      }
      
      return adjustedResponse;
    } catch (error) {
      console.error('Coze API 调用失败:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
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

  /**
   * 获取聊天结果
   * @param {string} requestId 请求ID
   * @param {string} conversationId 对话ID
   */
  async getChatResult(requestId, conversationId) {
    try {
      console.log('=== 进入getChatResult方法 ===');
      console.log('参数:', { requestId, conversationId });
      
      // 如果API配置不完整，返回错误
      if (!this.apiKey || !this.botId) {
        throw new Error('AI配置不完整，无法使用Coze API');
      }
      
      // 获取用户问题
      const userQuestion = this.messageStore.get(requestId);
      console.log('用户问题:', userQuestion);
      
      // 获取AI配置
      let aiConfig = this.aiConfigStore.get(requestId);
      console.log('从aiConfigStore获取的AI配置:', aiConfig ? '已获取' : '未获取');
      
      if (!aiConfig && conversationId) {
        // 如果没有找到配置，尝试从会话中获取shop_id并查询AI配置
        try {
          // 检查conversation_id是否是有效的ObjectId格式
          if (mongoose.Types.ObjectId.isValid(conversationId)) {
            const conversation = await Conversation.findOne({ _id: conversationId });
            if (conversation && conversation.shop_id) {
              aiConfig = await AIConfig.findOne({ shop_id: conversation.shop_id });
            }
          }
        } catch (error) {
          console.error('查询会话失败:', error.message);
          // 忽略错误，继续执行
        }
      }
      
      // 构建请求头
      const headers = {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
      };
      
      // 构建请求数据
      const requestData = {
        "conversation_id": conversationId,
        "bot_id": this.botId,
        "user": "123456789", // 用户标识，实际应用中应使用真实用户ID
        "query": userQuestion,
        "stream": false
      };
      
      console.log('调用Coze API获取聊天结果:', {
        url: this.baseUrl,
        headers: { ...headers, 'Authorization': 'Bearer [HIDDEN]' }, // 隐藏API密钥
        data: requestData
      });
      
      // 调用Coze API获取聊天结果
      const response = await axios.post(this.baseUrl, requestData, { headers });
      
      console.log('Coze API完整响应:', response.data);
      console.log('Coze API响应状态码:', response.status);
      console.log('Coze API响应头:', response.headers);
      console.log('Coze API响应messages字段:', JSON.stringify(response.data.messages, null, 2));
      
      // 处理API响应，转换为预期的格式
      let messages = [];
      if (response.data && response.data.messages) {
        // 如果API返回了messages数组，检查是否为空
        console.log('messages数组长度:', response.data.messages.length);
        if (response.data.messages.length > 0) {
          messages = response.data.messages;
          console.log('使用API返回的messages数组');
        } else {
          // 如果messages数组为空，使用默认消息
          console.log('messages数组为空，使用默认消息');
          messages = [
            {
              role: 'assistant',
              content: '抱歉，我暂时无法回答您的问题，请稍后再试。',
              message_id: `msg_${Date.now()}_assistant`,
              created_at: Math.floor(Date.now() / 1000)
            }
          ];
        }
      } else if (response.data && response.data.content) {
        // 如果API返回了单个content字段，转换为messages数组
        console.log('API返回了单个content字段:', response.data.content);
        messages = [
          {
            role: 'user',
            content: userQuestion,
            message_id: `msg_${Date.now()}_user`,
            created_at: Math.floor(Date.now() / 1000)
          },
          {
            role: 'assistant',
            content: response.data.content,
            message_id: `msg_${Date.now()}_assistant`,
            created_at: Math.floor(Date.now() / 1000)
          }
        ];
      } else {
        // 如果API响应格式不符合预期，使用默认消息
        console.log('API响应格式不符合预期，使用默认消息');
        console.log('完整响应数据:', JSON.stringify(response.data, null, 2));
        messages = [
          {
            role: 'assistant',
            content: '抱歉，我暂时无法回答您的问题，请稍后再试。',
            message_id: `msg_${Date.now()}_assistant`,
            created_at: Math.floor(Date.now() / 1000)
          }
        ];
      }
      console.log('最终返回的messages:', messages);
      
      // 构建返回结果
      const result = {
        messages: messages,
        conversation_id: conversationId,
        bot_id: this.botId,
        status: 'completed'
      };
      
      // 保存AI回复到数据库
      try {
        // 只有当conversationId是有效的ObjectId时才保存到数据库
        if (mongoose.Types.ObjectId.isValid(conversationId)) {
          // 找到AI回复
          const aiMessage = messages.find(msg => msg.role === 'assistant');
          if (aiMessage) {
            await mongoose.model('Message').create({
              conversation_id: conversationId,
              content: aiMessage.content,
              sender_type: 'ai',
              sender_id: 'ai-bot',
              sender_name: '智能客服',
              content_type: 'text',
              message_direction: 'outgoing',
              message_type: 'automatic_reply'
            });
            console.log('AI回复已保存到数据库');
            
            // 更新对话的最后消息时间
            await Conversation.updateOne(
              { _id: conversationId },
              { $set: { last_message_at: new Date(), last_message: aiMessage.content } }
            );
          }
        }
      } catch (dbError) {
        console.error('保存AI回复到数据库失败:', dbError.message);
        // 保存失败不影响主要功能
      }
      
      // 记录AI调用数据到数据库（ai_analytics表）
      try {
        // 只有当aiConfig.shop_id存在且是有效的ObjectId时才记录分析数据
        if (aiConfig && aiConfig.shop_id && mongoose.Types.ObjectId.isValid(aiConfig.shop_id)) {
          const aiAnalyticsModel = mongoose.model('ai_analytics');
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          // 尝试找到今天的记录
          let analyticsRecord = await aiAnalyticsModel.findOne({ 
            date: today, 
            shop_id: aiConfig.shop_id 
          });
          
          if (!analyticsRecord) {
            // 创建新记录
            analyticsRecord = new aiAnalyticsModel({
              date: today,
              shop_id: aiConfig.shop_id,
              total_conversations: 1,
              ai_handled_conversations: 1,
              ai_conversion_rate: 0,
              common_intents: {},
              handoff_reasons: {}
            });
          } else {
            // 更新现有记录
            analyticsRecord.total_conversations += 1;
            analyticsRecord.ai_handled_conversations += 1;
            
            // 更新常见意图
            let intent = '其他';
            if (userQuestion) {
              const lowerCaseQuestion = userQuestion.toLowerCase();
              if (lowerCaseQuestion.includes('你好') || lowerCaseQuestion.includes('hello')) {
                intent = '问候';
              } else if (lowerCaseQuestion.includes('产品') || lowerCaseQuestion.includes('服务')) {
                intent = '产品咨询';
              } else if (lowerCaseQuestion.includes('价格') || lowerCaseQuestion.includes('费用')) {
                intent = '价格咨询';
              } else if (lowerCaseQuestion.includes('功能') || lowerCaseQuestion.includes('特性')) {
                intent = '功能咨询';
              } else if (lowerCaseQuestion.includes('使用') || lowerCaseQuestion.includes('操作')) {
                intent = '使用咨询';
              } else if (lowerCaseQuestion.includes('联系') || lowerCaseQuestion.includes('电话') || lowerCaseQuestion.includes('邮箱')) {
                intent = '联系方式';
              } else if (lowerCaseQuestion.includes('谢谢') || lowerCaseQuestion.includes('感谢')) {
                intent = '感谢';
              }
            }
            
            if (analyticsRecord.common_intents[intent]) {
              analyticsRecord.common_intents[intent] += 1;
            } else {
              analyticsRecord.common_intents[intent] = 1;
            }
          }
          
          await analyticsRecord.save();
          console.log('AI调用数据已记录到数据库');
        } else {
          console.log('跳过保存AI调用数据：shop_id不存在或无效');
        }
      } catch (error) {
        console.error('记录AI调用数据失败:', error);
        // 记录失败不影响主要功能
      }
      
      // 清理存储，避免内存泄漏
      this.messageStore.delete(requestId);
      this.aiConfigStore.delete(requestId);
      
      return result;
    } catch (error) {
      console.error('获取聊天结果失败:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      
      // 如果API调用失败，尝试清理存储
      this.messageStore.delete(requestId);
      this.aiConfigStore.delete(requestId);
      
      throw error;
    }
  }
}

module.exports = { CozeService };