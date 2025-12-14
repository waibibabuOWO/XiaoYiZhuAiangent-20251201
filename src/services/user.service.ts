import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { User, NotificationSetting, PrivacySetting } from '../models/user.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = `${environment.apiUrl}/api/users`;
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  constructor() { }

  /**
   * 获取用户个人信息
   * @returns 用户信息
   */
  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/profile`);
  }

  /**
   * 更新用户个人信息
   * @param userData 更新的用户数据
   * @returns 更新后的用户信息
   */
  updateProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/profile`, userData);
  }

  /**
   * 获取通知设置
   * @returns 通知设置
   */
  getNotificationSettings(): Observable<NotificationSetting> {
    return this.http.get<NotificationSetting>(`${this.baseUrl}/notification-settings`);
  }

  /**
   * 更新通知设置
   * @param settings 通知设置
   * @returns 更新后的通知设置
   */
  updateNotificationSettings(settings: NotificationSetting): Observable<NotificationSetting> {
    return this.http.put<NotificationSetting>(`${this.baseUrl}/notification-settings`, settings);
  }

  /**
   * 获取隐私设置
   * @returns 隐私设置
   */
  getPrivacySettings(): Observable<PrivacySetting> {
    return this.http.get<PrivacySetting>(`${this.baseUrl}/privacy-settings`);
  }

  /**
   * 更新隐私设置
   * @param settings 隐私设置
   * @returns 更新后的隐私设置
   */
  updatePrivacySettings(settings: PrivacySetting): Observable<PrivacySetting> {
    return this.http.put<PrivacySetting>(`${this.baseUrl}/privacy-settings`, settings);
  }

  /**
   * 获取客服状态
   * @returns 客服状态信息
   */
  getServiceStatus(): Observable<ServiceStatus> {
    return this.http.get<ServiceStatus>(`${environment.apiUrl}/api/service/status`);
  }

  /**
   * 上传头像
   * @param file 头像文件
   * @returns 更新后的用户信息
   */
  uploadAvatar(file: File): Observable<{
    avatar_url: string;
    user: User;
  }> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.post<{
      avatar_url: string;
      user: User;
    }>(`${this.baseUrl}/avatar`, formData);
  }

  /**
   * 获取用户活动日志
   * @param params 查询参数
   * @returns 活动日志列表
   */
  getUserActivityLog(params?: {
    page?: number;
    page_size?: number;
    activity_type?: string;
    start_date?: string;
    end_date?: string;
  }): Observable<{
    activities: UserActivity[];
    total: number;
    page: number;
    page_size: number;
  }> {
    return this.http.get<{
      activities: UserActivity[];
      total: number;
      page: number;
      page_size: number;
    }>(`${this.baseUrl}/activity-log`, {
      params: params || {}
    });
  }

  /**
   * 根据用户ID获取用户信息
   * @param id 用户ID
   * @returns 用户信息
   */
  getUserById(id: string): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.baseUrl}/${id}`, {
      headers: this.authService.getAuthHeaders()
    });
  }

  /**
   * 搜索用户
   * @param keyword 搜索关键词
   * @param limit 限制数量
   * @returns 用户列表
   */
  searchUsers(keyword: string, limit?: number): Observable<User[]> {
    let params = new HttpParams();
    params = params.set('keyword', keyword);
    if (limit !== undefined) {
      params = params.set('limit', limit.toString());
    }
    return this.http.get<User[]>(`${this.baseUrl.replace('/users', '/customers')}/search`, {
      headers: this.authService.getAuthHeaders(),
      params
    });
  }
}

// 扩展模型
export interface ServiceStatus {
  online: boolean;
  available_agents: number;
  average_wait_time: number;
  message?: string;
  operating_hours?: {
    start: string;
    end: string;
    timezone: string;
  };
}

export interface UserActivity {
  id: string;
  user_id: string;
  activity_type: string;
  description: string;
  ip_address?: string;
  device_info?: string;
  created_at: string;
  metadata?: any;
}