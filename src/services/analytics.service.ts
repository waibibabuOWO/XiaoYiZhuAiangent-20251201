import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from '../environments/environment';

interface AiAnalytics {
  id: string;
  shop_id: string;
  date: string;
  total_conversations: number;
  ai_handled_conversations: number;
  ai_conversion_rate: number;
  common_intents: any;
  handoff_reasons: any;
  created_at: string;
  updated_at: string;
}

interface ServicePerformance {
  id: string;
  user_id: string;
  date: string;
  total_conversations: number;
  successful_conversions: number;
  total_sales: number;
  average_rating: number;
  response_time_avg: number;
  created_at: string;
  updated_at: string;
}

interface Campaign {
  id: string;
  shop_id: string;
  name: string;
  type: 'coupon' | 'discount' | 'push_message';
  trigger_condition: any;
  action: any;
  is_active: boolean;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private apiUrl = environment.apiUrl;

  constructor() {
    // 设置axios默认配置
    axios.defaults.headers.common['Content-Type'] = 'application/json';
  }

  // 获取AI分析数据
  async getAiAnalytics(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AiAnalytics[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/analytics/ai`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取AI分析数据失败:', error);
      // 返回模拟数据
      return this.getMockAiAnalytics(filters);
    }
  }

  // 获取客服绩效数据
  async getServicePerformance(filters?: {
    userId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ServicePerformance[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/analytics/performance`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取客服绩效数据失败:', error);
      // 返回模拟数据
      return this.getMockServicePerformance(filters);
    }
  }

  // 获取营销活动列表
  async getCampaigns(filters?: {
    isActive?: boolean;
    type?: string;
  }): Promise<Campaign[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/campaigns`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取营销活动列表失败:', error);
      // 返回模拟数据
      return this.getMockCampaigns(filters);
    }
  }

  // 创建营销活动
  async createCampaign(campaignData: Partial<Campaign>): Promise<Campaign> {
    try {
      const response = await axios.post(`${this.apiUrl}/campaigns`, campaignData);
      return response.data;
    } catch (error) {
      console.error('创建营销活动失败:', error);
      // 返回模拟数据
      return this.getMockNewCampaign(campaignData);
    }
  }

  // 更新营销活动
  async updateCampaign(campaignId: string, campaignData: Partial<Campaign>): Promise<Campaign> {
    try {
      const response = await axios.put(`${this.apiUrl}/campaigns/${campaignId}`, campaignData);
      return response.data;
    } catch (error) {
      console.error(`更新营销活动 ${campaignId} 失败:`, error);
      // 返回模拟数据
      return this.getMockUpdatedCampaign(campaignId, campaignData);
    }
  }

  // 模拟数据方法
  private getMockAiAnalytics(filters?: any): AiAnalytics[] {
    const mockData: AiAnalytics[] = [];
    const today = new Date();
    
    // 生成过去7天的数据
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      mockData.push({
        id: `analytics-${date.toISOString().split('T')[0]}`,
        shop_id: 'shop-001',
        date: date.toISOString().split('T')[0],
        total_conversations: Math.floor(Math.random() * 50) + 50,
        ai_handled_conversations: Math.floor(Math.random() * 40) + 30,
        ai_conversion_rate: Math.random() * 0.3 + 0.6, // 60%-90%
        common_intents: {
          '产品咨询': Math.floor(Math.random() * 30) + 20,
          '订单查询': Math.floor(Math.random() * 20) + 10,
          '退换货': Math.floor(Math.random() * 15) + 5,
          '优惠信息': Math.floor(Math.random() * 10) + 5
        },
        handoff_reasons: {
          '复杂问题': Math.floor(Math.random() * 5) + 2,
          '情绪波动': Math.floor(Math.random() * 3) + 1,
          '特殊需求': Math.floor(Math.random() * 4) + 1
        },
        created_at: date.toISOString(),
        updated_at: date.toISOString()
      });
    }

    // 根据筛选条件过滤
    if (filters?.startDate && filters?.endDate) {
      return mockData.filter(a => 
        a.date >= filters.startDate && a.date <= filters.endDate
      );
    }

    return mockData;
  }

  private getMockServicePerformance(filters?: any): ServicePerformance[] {
    const mockData: ServicePerformance[] = [];
    const users = ['user-001', 'user-002', 'user-003'];
    const names = ['客服小张', '客服小李', '客服小王'];
    const today = new Date();
    
    // 为每个客服生成过去7天的数据
    users.forEach((userId, index) => {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        const totalConversations = Math.floor(Math.random() * 20) + 10;
        const successfulConversions = Math.floor(totalConversations * (Math.random() * 0.3 + 0.6));
        
        mockData.push({
          id: `perf-${userId}-${date.toISOString().split('T')[0]}`,
          user_id: userId,
          date: date.toISOString().split('T')[0],
          total_conversations: totalConversations,
          successful_conversions: successfulConversions,
          total_sales: Math.random() * 5000 + 1000,
          average_rating: Math.random() * 1 + 4, // 4-5星
          response_time_avg: Math.floor(Math.random() * 30) + 20, // 20-50秒
          created_at: date.toISOString(),
          updated_at: date.toISOString()
        });
      }
    });

    // 根据筛选条件过滤
    if (filters?.userId) {
      return mockData.filter(p => p.user_id === filters.userId);
    }
    if (filters?.startDate && filters?.endDate) {
      return mockData.filter(p => 
        p.date >= filters.startDate && p.date <= filters.endDate
      );
    }

    return mockData;
  }

  private getMockCampaigns(filters?: any): Campaign[] {
    const mockData: Campaign[] = [
      {
        id: 'campaign-001',
        shop_id: 'shop-001',
        name: '新用户优惠活动',
        type: 'coupon',
        trigger_condition: {
          user_type: 'new',
          min_spend: 99
        },
        action: {
          coupon_code: 'NEWUSER10',
          discount: 10,
          expiration_days: 7
        },
        is_active: true,
        start_time: '2023-05-01T00:00:00Z',
        end_time: '2023-06-30T23:59:59Z',
        created_at: '2023-04-25T10:00:00Z',
        updated_at: '2023-04-25T10:00:00Z'
      },
      {
        id: 'campaign-002',
        shop_id: 'shop-001',
        name: '节日促销',
        type: 'discount',
        trigger_condition: {
          category: ['电子产品', '智能家居'],
          date_range: ['2023-06-01', '2023-06-03']
        },
        action: {
          discount_percentage: 15,
          min_items: 2
        },
        is_active: false,
        start_time: '2023-06-01T00:00:00Z',
        end_time: '2023-06-03T23:59:59Z',
        created_at: '2023-05-20T14:30:00Z',
        updated_at: '2023-05-20T14:30:00Z'
      },
      {
        id: 'campaign-003',
        shop_id: 'shop-001',
        name: '库存清理',
        type: 'push_message',
        trigger_condition: {
          stock_threshold: 10,
          last_purchase_days: 30
        },
        action: {
          message_template: '亲爱的用户，您关注的{product_name}即将售罄，仅剩{stock}件！',
          discount_percentage: 20
        },
        is_active: true,
        start_time: '2023-05-10T00:00:00Z',
        end_time: '2023-05-31T23:59:59Z',
        created_at: '2023-05-09T09:15:00Z',
        updated_at: '2023-05-09T09:15:00Z'
      }
    ];

    // 根据筛选条件过滤
    if (filters?.isActive !== undefined) {
      return mockData.filter(c => c.is_active === filters.isActive);
    }
    if (filters?.type) {
      return mockData.filter(c => c.type === filters.type);
    }

    return mockData;
  }

  private getMockNewCampaign(data: Partial<Campaign>): Campaign {
    return {
      id: `campaign-${Date.now()}`,
      shop_id: 'shop-001',
      name: data.name || '新营销活动',
      type: data.type || 'discount',
      trigger_condition: data.trigger_condition || {},
      action: data.action || {},
      is_active: data.is_active || false,
      start_time: data.start_time || new Date().toISOString(),
      end_time: data.end_time || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  private getMockUpdatedCampaign(campaignId: string, data: Partial<Campaign>): Campaign {
    const existing = this.getMockCampaigns().find(c => c.id === campaignId) || this.getMockCampaigns()[0];
    return {
      ...existing,
      ...data,
      updated_at: new Date().toISOString()
    };
  }
}