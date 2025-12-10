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
    // 使用一个示例会话ID，实际使用时需要替换
    const conversationId = '66c5b4b4543c872369317b29';
    
    if (!token) {
      this.apiResponse = { error: '没有找到认证token' };
      return;
    }

    this.http.get(`${environment.apiUrl}/api/conversations/${conversationId}/messages`, {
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
}
