import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { STORAGE_KEYS } from '../../shared/constants';

@Component({
  selector: 'app-debug',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './debug.component.html',
  styleUrl: './debug.component.scss'
})
export class DebugComponent implements OnInit {
  isAuthenticated: boolean = false;
  currentUser: any = null;
  authToken: string | null = null;
  userInfo: any = null;
  refreshToken: string | null = null;
  apiResponse: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.checkAuthStatus();
    this.loadStorageData();
  }

  checkAuthStatus(): void {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    
    this.isAuthenticated = !!token && !!userInfo;
    if (this.isAuthenticated && userInfo) {
      this.currentUser = JSON.parse(userInfo);
    }
  }

  loadStorageData(): void {
    this.authToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    this.refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    
    const userInfoStr = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    this.userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
  }

  testCategories(): void {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      this.apiResponse = { error: '没有找到认证token' };
      return;
    }

    this.http.get(`${environment.apiUrl}/api/categories`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).subscribe(
      (response) => {
        this.apiResponse = { success: true, data: response };
      },
      (error) => {
        this.apiResponse = { success: false, error: error };
      }
    );
  }

  testMessages(): void {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    // 使用从后端日志中获取的有效会话ID
    const conversationId = '693a50ae848e59a9e59f0be5';
    
    if (!token) {
      this.apiResponse = { error: '没有找到认证token' };
      return;
    }

    // 定义API响应类型
    interface ApiResponse {
      items: any[];
      [key: string]: any;
    }

    this.http.get<ApiResponse>(`${environment.apiUrl}/api/conversations/${conversationId}/messages`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }).subscribe(
      (response) => {
        this.apiResponse = { success: true, data: response };
        console.log('获取消息成功，响应格式:', Object.keys(response));
        console.log('消息数量:', response.items?.length || 0);
        console.log('完整响应:', JSON.stringify(response, null, 2));
      },
      (error) => {
        this.apiResponse = { success: false, error: error };
        console.error('获取消息失败:', error);
        console.error('错误状态码:', error.status);
        console.error('错误详情:', error.error);
      }
    );
  }
}
