import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

// Mock数据模式，无需真实API
const USE_MOCK_DATA = true;

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    shop_id?: string;
  };
}

interface RegisterResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  login(email: string, password: string): Observable<LoginResponse> {
    if (USE_MOCK_DATA) {
      // Mock数据响应
      const mockResponse: LoginResponse = {
        token: 'mock-jwt-token-' + Date.now(),
        user: {
          id: 'user123',
          email: email,
          name: '销售顾问',
          role: 'service_manager',
          shop_id: 'shop001'
        }
      };
      
      // 模拟网络延迟
      return of(mockResponse).pipe(delay(500));
    } else {
      // 真实API调用（保留以备后用）
      return new Observable(observer => {
        try {
          // 模拟错误响应，提示使用mock模式
          observer.error({
            error: {
              message: '请使用mock数据模式'
            }
          });
        } catch (error) {
          observer.error(error);
        }
      });
    }
  }

  // 注册方法
  register(request: RegisterRequest): Observable<RegisterResponse> {
    if (USE_MOCK_DATA) {
      // 模拟邮箱已存在检查
      if (request.email.toLowerCase() === 'existing@example.com') {
        return of({
          success: false,
          message: '该邮箱已被注册'
        }).pipe(delay(500));
      }
      
      // 模拟注册成功响应
      const mockResponse: RegisterResponse = {
        success: true,
        message: '注册成功'
      };
      
      // 模拟网络延迟
      return of(mockResponse).pipe(delay(1000));
    } else {
      // 真实API调用（保留以备后用）
      return new Observable(observer => {
        try {
          // 模拟错误响应，提示使用mock模式
          observer.error({
            error: {
              message: '请使用mock数据模式'
            }
          });
        } catch (error) {
          observer.error(error);
        }
      });
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // 获取用户角色
  getUserRole(): string | null {
    const user = this.getUser();
    return user ? user.role : null;
  }

  // 检查用户权限
  hasPermission(requiredRole: string): boolean {
    const userRole = this.getUserRole();
    // 角色优先级: admin > shop_owner > service_manager > ops_manager
    const roleHierarchy: Record<string, number> = {
      'admin': 4,
      'shop_owner': 3,
      'service_manager': 2,
      'ops_manager': 1
    };

    return roleHierarchy[userRole || ''] >= roleHierarchy[requiredRole];
  }
}