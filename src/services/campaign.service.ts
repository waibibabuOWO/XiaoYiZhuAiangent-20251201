import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {
  private baseUrl = `${environment.apiUrl}/api/v1/campaigns`;

  constructor(private http: HttpClient) { }

  /**
   * 获取当前激活的营销活动
   * @returns 激活的营销活动列表
   */
  getActiveCampaigns(): Observable<Campaign[]> {
    return this.http.get<Campaign[]>(`${this.baseUrl}/active`);
  }

  /**
   * 获取营销活动详情
   * @param campaignId 活动ID
   * @returns 活动详情
   */
  getCampaignDetail(campaignId: string): Observable<Campaign> {
    return this.http.get<Campaign>(`${this.baseUrl}/${campaignId}`);
  }

  /**
   * 记录活动点击事件
   * @param campaignId 活动ID
   * @param eventType 事件类型
   * @returns 记录结果
   */
  trackCampaignEvent(campaignId: string, eventType: 'click' | 'view' | 'conversion'): Observable<{
    success: boolean;
    message: string;
  }> {
    return this.http.post<{
      success: boolean;
      message: string;
    }>(`${this.baseUrl}/${campaignId}/events`, {
      event_type: eventType
    });
  }

  /**
   * 获取用户参与的活动
   * @param params 查询参数
   * @returns 活动列表
   */
  getUserCampaigns(params?: {
    page?: number;
    page_size?: number;
    status?: 'active' | 'completed' | 'all';
  }): Observable<CampaignListResponse> {
    return this.http.get<CampaignListResponse>(`${this.baseUrl}/user`, {
      params: params || {}
    });
  }
}

// 数据模型
export interface Campaign {
  id: string;
  shop_id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  image_url: string;
  target_url: string;
  type: 'banner' | 'popup' | 'notification' | 'email';
  status: 'active' | 'completed' | 'scheduled';
  created_at: string;
  updated_at: string;
  metadata?: CampaignMetadata;
}

export interface CampaignMetadata {
  priority?: number;
  display_rules?: DisplayRules;
  audience?: Audience;
}

export interface DisplayRules {
  show_on_pages?: string[];
  show_after_seconds?: number;
  max_displays?: number;
  display_frequency?: 'once' | 'daily' | 'always';
}

export interface Audience {
  user_segments?: string[];
  min_purchase_count?: number;
  min_spend_amount?: number;
  days_since_last_purchase?: number;
}

export interface CampaignListResponse {
  campaigns: Campaign[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}