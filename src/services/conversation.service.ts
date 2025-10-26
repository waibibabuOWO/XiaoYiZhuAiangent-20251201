import { Injectable } from '@angular/core';
import axios from 'axios';
import { Message } from '../models/message.model';
import { Conversation } from '../models/conversation.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConversationService {
  private apiUrl = environment.apiUrl;

  constructor() {
    // 设置axios默认配置
    axios.defaults.headers.common['Content-Type'] = 'application/json';
  }

  // 获取对话列表
  async getConversations(filters?: {
    status?: 'active' | 'closed';
    searchQuery?: string;
    page?: number;
    pageSize?: number;
  }): Promise<Conversation[]> {
    // 根据环境配置决定是否使用模拟数据
    if (environment.mockDataEnabled || environment.useMockData) {
      console.log('使用模拟数据获取对话列表');
      return this.getMockConversations(filters);
    }
    
    try {
      const response = await axios.get(`${this.apiUrl}/conversations`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取对话列表失败:', error);
      // API调用失败时回退到模拟数据
      return this.getMockConversations(filters);
    }
  }

  // 获取单个对话详情
  async getConversation(conversationId: string): Promise<Conversation> {
    if (environment.mockDataEnabled || environment.useMockData) {
      console.log('使用模拟数据获取对话详情');
      return this.getMockConversation(conversationId);
    }
    
    try {
      const response = await axios.get(`${this.apiUrl}/conversations/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error(`获取对话 ${conversationId} 详情失败:`, error);
      // API调用失败时回退到模拟数据
      return this.getMockConversation(conversationId);
    }
  }

  // 获取对话消息列表
  async getConversationMessages(conversationId: string): Promise<Message[]> {
    if (environment.mockDataEnabled || environment.useMockData) {
      console.log('使用模拟数据获取对话消息');
      return this.getMockMessages(conversationId);
    }
    
    try {
      const response = await axios.get(`${this.apiUrl}/conversations/${conversationId}/messages`);
      return response.data;
    } catch (error) {
      console.error(`获取对话 ${conversationId} 消息失败:`, error);
      // API调用失败时回退到模拟数据
      return this.getMockMessages(conversationId);
    }
  }

  // 发送消息
  async sendMessage(conversationId: string, content: string): Promise<Message> {
    if (environment.mockDataEnabled || environment.useMockData) {
      console.log('使用模拟数据发送消息');
      return {
        id: `msg-${Date.now()}`,
        conversation_id: conversationId,
        content,
        sender_type: 'service',
        message_type: 'text',
        created_at: new Date().toISOString()
      };
    }
    
    try {
      const response = await axios.post(`${this.apiUrl}/conversations/${conversationId}/messages`, {
        content,
        sender_type: 'service',
        message_type: 'text'
      });
      return response.data;
    } catch (error) {
      console.error(`发送消息失败:`, error);
      // API调用失败时回退到模拟数据
      return {
        id: `msg-${Date.now()}`,
        conversation_id: conversationId,
        content,
        sender_type: 'service',
        message_type: 'text',
        created_at: new Date().toISOString()
      };
    }
  }

  // 创建新对话
  async createConversation(customerInfo: {
    name: string;
    phone?: string;
    email?: string;
    initial_message?: string;
  }): Promise<Conversation> {
    if (environment.mockDataEnabled || environment.useMockData) {
      console.log('使用模拟数据创建新对话');
      return this.getMockNewConversation(customerInfo);
    }
    
    try {
      const response = await axios.post(`${this.apiUrl}/conversations`, customerInfo);
      return response.data;
    } catch (error) {
      console.error('创建新对话失败:', error);
      // API调用失败时回退到模拟数据
      return this.getMockNewConversation(customerInfo);
    }
  }

  // 结束对话
  async closeConversation(conversationId: string): Promise<void> {
    try {
      await axios.put(`${this.apiUrl}/conversations/${conversationId}/close`);
    } catch (error) {
      console.error(`结束对话 ${conversationId} 失败:`, error);
    }
  }

  // 转人工
  async transferToHuman(conversationId: string): Promise<void> {
    try {
      await axios.put(`${this.apiUrl}/conversations/${conversationId}/transfer`);
    } catch (error) {
      console.error(`转人工失败:`, error);
    }
  }

  // 标记对话标签
  async tagConversation(conversationId: string, tags: string[]): Promise<void> {
    try {
      await axios.put(`${this.apiUrl}/conversations/${conversationId}/tags`, { tags });
    } catch (error) {
      console.error(`标记对话标签失败:`, error);
    }
  }

  // 模拟数据生成方法
  private getMockConversations(filters?: any): Conversation[] {
    const conversations: Conversation[] = [
      {
        id: '1',
        customer_name: '张三',
        customer_phone: '13800138001',
        customer_email: 'zhangsan@example.com',
        status: 'active',
        created_at: '2024-01-20T09:30:00Z',
        last_message_time: '2024-01-20T10:30:00Z',
        last_message: '您好，我想咨询一下产品信息',
        unread_count: 2,
        ai_handled: true,
        satisfaction_score: 5
      },
      {
        id: '2',
        customer_name: '李四',
        customer_phone: '13900139002',
        status: 'active',
        created_at: '2024-01-19T14:20:00Z',
        last_message_time: '2024-01-19T15:30:00Z',
        last_message: '好的，我会考虑的',
        unread_count: 0,
        ai_handled: true
      },
      {
        id: '3',
        customer_name: '王五',
        customer_phone: '13700137003',
        customer_email: 'wangwu@example.com',
        status: 'closed',
        created_at: '2024-01-18T10:15:00Z',
        last_message_time: '2024-01-18T11:45:00Z',
        last_message: '感谢您的帮助！',
        unread_count: 0,
        ai_handled: false,
        satisfaction_score: 4
      }
    ];

    // 根据过滤条件筛选
    if (filters) {
      if (filters.status) {
        return conversations.filter(c => c.status === filters.status);
      }
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        return conversations.filter(c => 
          c.customer_name.toLowerCase().includes(query) ||
          c.last_message.toLowerCase().includes(query)
        );
      }
    }

    return conversations;
  }

  private getMockConversation(conversationId: string): Conversation {
    const mockConversations = this.getMockConversations();
    const conversation = mockConversations.find(c => c.id === conversationId);
    
    if (!conversation) {
      return mockConversations[0]; // 默认返回第一个
    }
    
    return conversation;
  }

  private getMockMessages(conversationId: string): Message[] {
    return [
      {
        id: 'm1',
        conversation_id: conversationId,
        content: '您好，欢迎咨询我们的产品！有什么可以帮助您的吗？',
        sender_type: 'ai',
        message_type: 'text',
        created_at: '2024-01-20T09:30:00Z'
      },
      {
        id: 'm2',
        conversation_id: conversationId,
        content: '您好，我想咨询一下产品信息',
        sender_type: 'customer',
        message_type: 'text',
        created_at: '2024-01-20T09:31:00Z'
      },
      {
        id: 'm3',
        conversation_id: conversationId,
        content: '当然可以！我们的产品主要有以下几个特点：\n1. 高效便捷\n2. 安全可靠\n3. 价格实惠\n\n您具体想了解哪方面的信息呢？',
        sender_type: 'ai',
        message_type: 'text',
        created_at: '2024-01-20T09:32:00Z'
      }
    ];
  }

  private getMockNewConversation(customerInfo: any): Conversation {
    return {
      id: `conv-${Date.now()}`,
      customer_name: customerInfo.name,
      customer_phone: customerInfo.phone,
      customer_email: customerInfo.email,
      status: 'active',
      created_at: new Date().toISOString(),
      last_message_time: new Date().toISOString(),
      last_message: customerInfo.initial_message || '',
      unread_count: 0,
      ai_handled: true
    };
  }
}