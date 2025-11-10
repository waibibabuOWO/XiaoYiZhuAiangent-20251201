import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { User, UserRole, RegisterResponse, UserStatus } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UseAuth {
  private authService = inject(AuthService);
  
  private _user = new BehaviorSubject<User | null>(null);
  private _isAuthenticated = new BehaviorSubject<boolean>(false);
  private _loading = new BehaviorSubject<boolean>(false);
  private _error = new BehaviorSubject<string | null>(null);

  // 可观察对象
  user$: Observable<User | null> = this._user.asObservable();
  isAuthenticated$: Observable<boolean> = this._isAuthenticated.asObservable();
  loading$: Observable<boolean> = this._loading.asObservable();
  error$: Observable<string | null> = this._error.asObservable();

  // 同步值访问器
  get user(): User | null { return this._user.value; }
  get isAuthenticated(): boolean { return this._isAuthenticated.value; }
  get loading(): boolean { return this._loading.value; }
  get error(): string | null { return this._error.value; }

  constructor() {
    // 初始化时检查本地存储中的token
    this.checkAuthStatus();
  }

  /**
   * 检查认证状态
   */
  checkAuthStatus(): void {
    this._loading.next(true);
    this._error.next(null);
    
    try {
      const isAuthenticated = this.authService.checkAuthStatus();
      const user = this.authService.currentUserValue;
      this._user.next(user);
      this._isAuthenticated.next(isAuthenticated);
    } catch (error) {
      this._error.next((error as Error).message || '检查认证状态失败');
      this._user.next(null);
      this._isAuthenticated.next(false);
    } finally {
      this._loading.next(false);
    }
  }

  /**
   * 用户登录
   * @param credentials 登录凭证
   */
  login(credentials: { email?: string; phone?: string; password: string }): Observable<any> {
    this._loading.next(true);
    this._error.next(null);
    
    // 转换为LoginRequest类型
    const loginRequest: any = {
      username: credentials.email || credentials.phone || '',
      password: credentials.password,
      email: credentials.email,
      phone: credentials.phone
    };
    
    return this.authService.login(loginRequest).pipe(
      tap((response) => {
        this._user.next(response.user);
        this._isAuthenticated.next(true);
        this._loading.next(false);
      }),
      catchError((error) => {
        this._error.next((error as Error).message || '登录失败');
        this._loading.next(false);
        throw error;
      })
    );
  }

  /**
   * 验证码登录
   * @param phone 手机号
   * @param code 验证码
   */
  loginWithCode(phone: string, code: string): Observable<{
    token: string;
    user: User;
  }> {
    this._loading.next(true);
    this._error.next(null);
    
    return this.authService.loginWithCode(phone, code).pipe(
      tap(({ user }) => {
        this._user.next(user);
        this._isAuthenticated.next(true);
        this._loading.next(false);
      }),
      catchError((error) => {
        this._error.next(error.message || '验证码登录失败');
        this._loading.next(false);
        throw error;
      })
    );
  }

  /**
   * 用户注册
   * @param userData 注册数据
   */
  register(userData: {
    phone: string;
    code: string;
    password: string;
    name?: string;
    invite_code?: string;
  }): Observable<RegisterResponse> {
    this._loading.next(true);
    this._error.next(null);
    
    // 转换为RegisterRequest类型
    const registerRequest: any = {
      username: userData.phone,
      password: userData.password,
      email: `${userData.phone}@example.com`,
      phone: userData.phone,
      code: userData.code,
      name: userData.name,
      invite_code: userData.invite_code
    };
    
    return this.authService.register(registerRequest).pipe(
      tap((response) => {
        // 构建完整的User对象
        const user: User = {
          id: response.id,
          username: response.username,
          nickname: response.username,
          email: response.email,
          status: response.status as UserStatus,
          role: UserRole.AGENT,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        this._user.next(user);
        this._isAuthenticated.next(true);
        this._loading.next(false);
      }),
      catchError((error) => {
        this._error.next((error as Error).message || '注册失败');
        this._loading.next(false);
        throw error;
      })
    );
  }

  /**
   * 退出登录
   */
  logout(): Observable<{ success: boolean; message: string }> {
    return this.authService.logout().pipe(
      tap(() => {
        this._user.next(null);
        this._isAuthenticated.next(false);
        this._error.next(null);
      })
    );
  }

  /**
   * 清除错误
   */
  clearError(): void {
    this._error.next(null);
  }
}