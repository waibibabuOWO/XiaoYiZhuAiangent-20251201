import { Injectable, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, BehaviorSubject, of } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';
import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ResetPasswordRequest,
  VerifyCodeRequest,
  ChangePasswordRequest,
  UpdateUserProfileRequest,
  SendCaptchaRequest,
  SendCaptchaResponse,
  CaptchaLoginRequest
} from '../models/user.model';
import { WebSocketService } from './websocket.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnInit {
  private baseUrl = `${environment.apiUrl}/api/auth`;
  private userUrl = `${environment.apiUrl}/api/users`;

  // 用户状态相关
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;
  
  // 认证状态变化事件
  private authStateChange = new Subject<boolean>();
  public authStateChange$ = this.authStateChange.asObservable();

  constructor(
    private http: HttpClient,
    private websocketService: WebSocketService
  ) {
    // 从本地存储恢复用户信息
    const userData = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    this.currentUserSubject = new BehaviorSubject<User | null>(
      userData ? JSON.parse(userData) : null
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  ngOnInit(): void {
    // 应用启动时检查用户认证状态
    this.checkAuthStatus();
    // 初始化令牌自动刷新
    this.initTokenRefresh();
  }

  /**
   * 获取当前用户信息
   */
  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }
  
  /**
   * 获取认证头信息
   */
  private getAuthHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /**
   * 检查认证状态
   */
  checkAuthStatus(): boolean {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    
    const isAuthenticated = !!token && !!userInfo;
    
    if (isAuthenticated && userInfo) {
      this.currentUserSubject.next(JSON.parse(userInfo));
      // 暂时禁用WebSocket连接，等待后端实现
      // this.websocketService.connect();
    } else {
      this.currentUserSubject.next(null);
    }
    
    return isAuthenticated;
  }
  
  /**
   * 普通登录
   * @param credentials 登录凭证
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    const url = `${this.baseUrl}/login`;
    console.log('Login URL:', url);
    return this.http.post<any>(url, credentials).pipe(
      map((response) => {
        // 转换后端返回格式为前端期望格式
        const loginResponse: LoginResponse = {
          token: response.access_token || '',
          refresh_token: response.refresh_token || '',
          expires_in: response.expires_in || 3600,
          user: response.user
        };
        return loginResponse;
      }),
      tap((loginResponse) => {
        // 存储认证信息
        this.setAuthData(loginResponse);
        // 暂时禁用WebSocket连接，等待后端实现
        // this.websocketService.connect();
        // 通知认证状态变化
        this.authStateChange.next(true);
      }),
      catchError((error) => {
        // 重新抛出错误，让组件处理
        throw error;
      })
    );
  }
  
  /**
   * 验证码登录
   * @param credentials 验证码登录凭证
   */
  loginWithCaptcha(credentials: CaptchaLoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login/captcha`, credentials).pipe(
      tap((response) => {
        // 存储认证信息
        this.setAuthData(response);
        // 暂时禁用WebSocket连接，等待后端实现
        // this.websocketService.connect();
        // 通知认证状态变化
        this.authStateChange.next(true);
      })
    );
  }

  /**
   * 验证码登录（兼容旧接口）
   * @param phone 手机号
   * @param code 验证码
   */
  loginWithCode(phone: string, code: string): Observable<LoginResponse> {
    // 创建符合 CaptchaLoginRequest 接口的对象
    return this.loginWithCaptcha({ phone } as CaptchaLoginRequest);
  }
  
  /**
   * 获取验证码
   */
  getCaptcha(params?: SendCaptchaRequest): Observable<SendCaptchaResponse> {
    return this.http.post<SendCaptchaResponse>(`${this.baseUrl}/captcha`, params || {});
  }

  /**
   * 发送登录验证码（兼容旧接口）
   * @param phone 手机号
   */
  sendLoginCode(phone: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.baseUrl}/send-phone-code`,
      { phone },
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).pipe(map(res => ({ success: res.success, message: res.message })));
  }
  
  /**
   * 注册
   * @param userData 用户注册信息
   */
  register(userData: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}/register`, userData);
  }
  
  /**
   * 发送注册验证码（兼容旧接口）
   * @param phone 手机号
   */
  sendRegisterCode(phone: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.baseUrl}/send-phone-code`,
      { phone },
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).pipe(map(res => ({ success: res.success, message: res.message })));
  }

  /**
   * 忘记密码
   * @param request 忘记密码请求（使用 ResetPasswordRequest 作为替代）
   */
  forgotPassword(request: Partial<ResetPasswordRequest>): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/forgot-password`, request);
  }

  /**
   * 发送找回密码验证码（兼容旧接口）
   * @param phone 手机号
   */
  sendResetPasswordCode(phone: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.baseUrl}/send-phone-code`,
      { phone },
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).pipe(map(res => ({ success: res.success, message: res.message })));
  }

  /**
   * 重置密码
   * @param request 重置密码请求
   */
  resetPassword(request: ResetPasswordRequest): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/reset-password`, request);
  }

  /**
   * 修改密码
   * @param request 修改密码请求
   */
  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.userUrl}/change-password`, request, {
      headers: this.getAuthHeaders()
    });
  }
  
  /**
   * 重置密码（兼容旧接口）
   * @param phone 手机号
   * @param code 验证码
   * @param newPassword 新密码
   */
  resetPasswordWithCode(phone: string, code: string, newPassword: string): Observable<{ success: boolean; message: string }> {
    // 添加 captcha 属性以符合 ResetPasswordRequest 接口要求
    const request: ResetPasswordRequest = { phone, code, new_password: newPassword, captcha: code };
    return this.resetPassword(request);
  }
  
  /**
   * 检查当前认证状态（返回Observable版本）
   */
  checkAuthStatusObservable(): Observable<User | null> {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    if (!token) {
      return of(null);
    }
    
    return this.http.get<{ user: User }>(`${this.baseUrl}/me`, {
      headers: this.getAuthHeaders()
    }).pipe(
      map(response => {
        const user = response.user;
        // 更新本地存储的用户信息
        localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(user));
        this.currentUserSubject.next(user);
        return user;
      }),
      catchError(() => {
        this.clearAuthData();
        return of(null);
      })
    );
  }

  /**
   * 获取用户信息
   */
  getProfile(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.userUrl}/profile`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('获取用户信息失败:', error);
        // 尝试从本地存储获取用户信息作为备选
        const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
        if (userInfo) {
          return of({ user: JSON.parse(userInfo) });
        }
        // 如果本地存储也没有用户信息，返回空用户对象
        return of({ user: {} as User });
      })
    );
  }

  /**
   * 更新用户信息
   * @param userData 用户信息
   */
  updateProfile(userData: UpdateUserProfileRequest): Observable<{ user: User }> {
    return this.http.put<{ user: User }>(`${this.userUrl}/profile`, userData, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap((response) => {
        // 更新本地存储的用户信息
        const currentUser = this.currentUserValue;
        if (currentUser && response.user) {
          const updatedUser = { ...currentUser, ...response.user };
          localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }
      })
    );
  }

  /**
   * 更新用户头像
   * @param file 头像文件
   */
  updateAvatar(file: File): Observable<{ avatar_url: string }> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.put<{ avatar_url: string }>(`${this.userUrl}/avatar`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)}`
        // 不设置Content-Type，让浏览器自动处理
      })
    }).pipe(
      tap((response) => {
        // 更新本地存储的用户头像
        const currentUser = this.currentUserValue;
        if (currentUser) {
          const updatedUser = { ...currentUser, avatar: response.avatar_url };
          localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }
      })
    );
  }

  /**
   * 刷新令牌
   */
  refreshToken(): Observable<RefreshTokenResponse> {
    const request: RefreshTokenRequest = {
      refresh_token: localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || ''
    };

    return this.http.post<RefreshTokenResponse>(`${this.baseUrl}/refresh`, request).pipe(
      tap((response) => {
        this.setAuthData(response);
      }),
      catchError((error) => {
        // 刷新失败，清除认证信息
        this.clearAuthData();
        throw error;
      })
    );
  }

  /**
   * 初始化令牌自动刷新
   */
  private initTokenRefresh(): void {
    // 监听token过期前自动刷新
    const tokenExpiry = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
    if (tokenExpiry) {
      const expiryTime = new Date(tokenExpiry).getTime();
      const now = new Date().getTime();
      const timeUntilRefresh = expiryTime - now - 60000; // 提前1分钟刷新

      if (timeUntilRefresh > 0) {
        setTimeout(() => {
          this.refreshToken().subscribe(() => {
            // 刷新成功后继续设置下一次刷新
            this.initTokenRefresh();
          });
        }, timeUntilRefresh);
      }
    }
  }

  /**
   * 退出登录
   */
  logout(): Observable<{ success: boolean; message: string }> {
    // 使用对象字面量，因为没有 LogoutRequest 接口
    const request = {
      refresh_token: localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || ''
    };

    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/logout`, request, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(() => {
        this.clearAuthData();
        this.logoutEvent.next(true);
        this.logoutEvent.complete();
      }),
      catchError(() => {
        this.logoutEvent.next(false);
        this.logoutEvent.complete();
        throw new Error('登出失败');
      })
    );
  }

  /**
   * 强制退出登录（不发送请求到后端）
   */
  forceLogout(): void {
    this.clearAuthData();
    this.logoutEvent.next(true);
    this.logoutEvent.complete();
  }

  /**
   * 设置认证数据
   */
  private setAuthData(response: LoginResponse | RefreshTokenResponse): void {
    // 安全地访问令牌信息 - 同时处理token和access_token字段
    const accessToken = ('token' in response ? response.token : '') || ('access_token' in response ? response.access_token : '');
    const refreshToken = 'refresh_token' in response ? response.refresh_token : '';
    const expiresIn = 'expires_in' in response ? response.expires_in : 3600;
    
    // 存储令牌信息 - 添加类型转换确保为字符串
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, String(accessToken));
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, String(refreshToken));
    
    // 计算令牌过期时间
    const expiryTime = new Date();
    expiryTime.setSeconds(expiryTime.getSeconds() + expiresIn - 60); // 提前1分钟过期
    localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toISOString());
    
    // 存储用户信息
    if ('user' in response && response.user) {
      localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(response.user));
      this.currentUserSubject.next(response.user);
    } else if (this.currentUserValue) {
      // 刷新令牌时保持当前用户信息
      this.currentUserSubject.next(this.currentUserValue);
    }
  }

  /**
   * 清除认证数据
   */
  private clearAuthData(): void {
    // 清除本地存储的认证信息
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRY);
    localStorage.removeItem(STORAGE_KEYS.USER_INFO);
    
    // 断开WebSocket连接
    this.websocketService.disconnect();
    
    // 更新用户状态
    this.currentUserSubject.next(null);
    
    // 通知认证状态变化
    this.authStateChange.next(false);
  }

  /**
   * 验证令牌有效性
   */
  validateToken(): Observable<{ valid: boolean }> {
    return this.http.get<{ valid: boolean }>(`${this.baseUrl}/validate-token`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取用户权限
   */
  getUserPermissions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.userUrl}/permissions`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 检查用户是否有权限
   */
  hasPermission(permission: string): Observable<boolean> {
    return this.getUserPermissions().pipe(
      map(permissions => permissions.includes(permission))
    );
  }
  
  /**
   * 提供认证成功事件的Observable
   */
  onAuthSuccess(): Observable<boolean> {
    return this.authStateChange$.pipe(
      map(isAuthenticated => isAuthenticated === true)
    );
  }
  
  /**
   * 提供登出事件的Observable
   */
  onLogout(): Observable<boolean> {
    // 这里不应该自动调用logout()方法
    // 只返回一个Subject，当实际登出时由logout()方法触发
    return this.logoutEvent;
  }

  // 登出事件Subject
  private logoutEvent = new Subject<boolean>();
  
  // 获取用户信息
  getUser(): User | null {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        console.error('Failed to parse user data:', error);
        return null;
      }
    }
    return null;
  }

  // 获取认证令牌
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }
  
  // 检查是否认证
  isAuthenticated(): boolean {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return !!token;
  }
  
  // 发送验证码
  sendVerificationCode(phone: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/verify-code/send`, { phone });
  }

}