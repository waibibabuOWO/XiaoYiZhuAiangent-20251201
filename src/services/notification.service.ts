import { Injectable, inject, OnInit, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, interval, Subscription } from 'rxjs';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';
import { Notification as ServerNotification, NotificationListResponse, NotificationMarkReadRequest } from '../models/notification.model';
import { WebSocketService } from './websocket.service';

// 本地通知接口定义
interface LocalNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  read: boolean;
  timestamp?: number;
  data?: Record<string, any>;
  action?: string;
  autoDismiss?: boolean;
  duration?: number;
}

interface NotificationOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number; // 默认3000ms
  autoDismiss?: boolean; // 是否自动关闭
  data?: Record<string, any>; // 自定义数据
  id?: string;
  timestamp?: number;
  read?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService implements OnInit {
  private http = inject(HttpClient);
  private webSocketService = inject(WebSocketService);
  private snackBar = inject(MatSnackBar);
  private baseUrl = `${environment.apiUrl}/api/notifications`;
  
  // 本地通知管理
  private notifications: LocalNotification[] = [];
  private unreadCount = 0;
  private notificationsSubject = new Subject<LocalNotification[]>();
  private unreadCountSubject = new Subject<number>();
  
  // 构造函数中已经初始化了notificationSyncEnabled，这里不需要重复定义
  // 通知检查订阅
  private notificationCheckSubscription: Subscription | null = null;
  
  // 获取带有认证头的请求配置
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }
  
  // 通知同步功能开关
  private notificationSyncEnabled = false;

  constructor() {
    // 加载本地存储的通知
    this.loadNotifications();
    
    // 设置WebSocket消息监听
    this.setupWebSocketListeners();
    
    // 启动定期检查新通知的任务（默认禁用，避免不必要的404错误）
    if (this.notificationSyncEnabled) {
      this.startNotificationCheck();
    }
  }
  
  ngOnInit(): void {
    // 监听连接状态变化
    this.webSocketService.onConnectionChange().subscribe((connected) => {
      if (connected) {
        this.webSocketService.send('join_room', { room_id: 'notifications' });
      }
    });
  }
  
  /**
   * 设置WebSocket监听器
   */
  private setupWebSocketListeners(): void {
    // 使用 onMessageType 监听特定类型的消息
    this.webSocketService.onMessageType('new_notification').subscribe((data) => {
      this.handleIncomingNotification(data);
    });
    
    this.webSocketService.onMessageType('notification_read').subscribe((data) => {
      this.handleNotificationRead(data);
    });
    
    this.webSocketService.onMessageType('notification_deleted').subscribe((data) => {
      this.handleNotificationDeleted(data);
    });
  }
  
  /**
   * 处理接收到的新通知
   */
  private handleIncomingNotification(notificationData: any): void {
    const notification: LocalNotification = {
      id: notificationData.id || this.generateId(),
      title: notificationData.title || '',
      message: notificationData.message || notificationData.content || '',
      type: (notificationData.type || 'info') as 'success' | 'error' | 'warning' | 'info',
      read: false,
      timestamp: notificationData.timestamp || Date.now(),
      data: notificationData.data || notificationData.metadata,
      action: notificationData.action
    };
    
    // 添加到本地通知列表
    this.addToHistory(notification);
    
    // 显示通知
    this.showSnackBar(notification);
  }
  
  /**
   * 处理通知已读状态更新
   */
  private handleNotificationRead(notificationIds: string[]): void {
    notificationIds.forEach(id => {
      const notification = this.notifications.find(n => n.id === id);
      if (notification && !notification.read) {
        notification.read = true;
      }
    });
    
    this.updateUnreadCount();
    this.saveNotifications();
    this.notifySubscribers();
  }
  
  /**
   * 处理通知删除
   */
  private handleNotificationDeleted(notificationIds: string[]): void {
    this.notifications = this.notifications.filter(n => !notificationIds.includes(n.id));
    this.updateUnreadCount();
    this.saveNotifications();
    this.notifySubscribers();
  }
  
  /**
   * 显示通知
   */
  show(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    const defaultOptions: NotificationOptions = {
      type: 'info',
      duration: 3000,
      autoDismiss: true,
      timestamp: Date.now(),
      read: false
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    const notification: LocalNotification = {
      id: finalOptions.id || this.generateId(),
      title,
      message,
      type: finalOptions.type,
      read: finalOptions.read ?? false,
      timestamp: finalOptions.timestamp,
      data: finalOptions.data,
      autoDismiss: finalOptions.autoDismiss,
      duration: finalOptions.duration
    };
    
    // 添加到历史记录
    this.addToHistory(notification);
    
    // 显示通知条
    this.showSnackBar(notification);
    
    return notification.id;
  }
  
  /**
   * 获取服务器通知列表
   * @param params 查询参数
   */
  fetchNotifications(params?: {
    page?: number;
    page_size?: number;
    type?: string;
    status?: 'read' | 'unread';
    start_date?: string;
    end_date?: string;
    sort_by?: 'created_at' | 'updated_at';
    sort_order?: 'asc' | 'desc';
  }): Observable<NotificationListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      if (params.page) queryParams.set('page', params.page.toString());
      if (params.page_size) queryParams.set('page_size', params.page_size.toString());
      if (params.type) queryParams.set('type', params.type);
      if (params.status) queryParams.set('status', params.status);
      if (params.start_date) queryParams.set('start_date', params.start_date);
      if (params.end_date) queryParams.set('end_date', params.end_date);
      if (params.sort_by) queryParams.set('sort_by', params.sort_by);
      if (params.sort_order) queryParams.set('sort_order', params.sort_order);
    }
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
    
    return this.http.get<NotificationListResponse>(
      `${this.baseUrl}${queryString}`,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 获取通知详情
   * @param notificationId 通知ID
   */
  fetchNotificationDetail(notificationId: string): Observable<Notification> {
    return this.http.get<Notification>(
      `${this.baseUrl}/${notificationId}`,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器标记通知为已读
   * @param notificationIds 通知ID列表
   */
  markNotificationsAsRead(notificationIds: string[]): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/read`,
      { notification_ids: notificationIds },
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器标记单个通知为已读
   * @param notificationId 通知ID
   */
  markNotificationAsRead(notificationId: string): Observable<Notification> {
    return this.http.patch<Notification>(
      `${this.baseUrl}/${notificationId}/read`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器标记所有通知为已读
   */
  markAllNotificationsAsRead(): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/read-all`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器删除通知
   * @param notificationIds 通知ID列表
   */
  deleteNotificationsFromServer(notificationIds: string[]): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/delete`,
      { notification_ids: notificationIds },
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器删除单个通知
   * @param notificationId 通知ID
   */
  deleteNotificationFromServer(notificationId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${notificationId}`,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器清空所有通知
   */
  clearAllNotificationsFromServer(): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/clear-all`,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 从服务器获取未读通知数量
   */
  fetchUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(
      `${this.baseUrl}/unread-count`,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 批量操作服务器通知状态
   * @param request 批量操作请求
   */
  batchUpdateServerNotifications(request: {
    notification_ids: string[];
    action: 'read' | 'delete' | 'archive';
  }): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/batch`,
      request,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 创建自定义通知（管理员功能）
   * @param notification 通知内容
   */
  createServerNotification(notification: {
    user_ids?: string[];
    title: string;
    content: string;
    type: string;
    data?: Record<string, any>;
    read_at?: string;
  }): Observable<Notification> {
    return this.http.post<Notification>(
      `${this.baseUrl}`,
      notification,
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 获取通知设置
   */
  fetchNotificationSettings(): Observable<{
    enabled: boolean;
    types: Record<string, boolean>;
    email_enabled: boolean;
    sms_enabled: boolean;
    push_enabled: boolean;
  }> {
    return this.http.get<{
      enabled: boolean;
      types: Record<string, boolean>;
      email_enabled: boolean;
      sms_enabled: boolean;
      push_enabled: boolean;
    }>(`${environment.apiUrl}/api/notification-settings`, {
      headers: this.getAuthHeaders()
    });
  }
  
  /**
   * 更新通知设置
   * @param settings 通知设置
   */
  updateNotificationSettings(settings: {
    enabled?: boolean;
    types?: Record<string, boolean>;
    email_enabled?: boolean;
    sms_enabled?: boolean;
    push_enabled?: boolean;
  }): Observable<void> {
    return this.http.put<void>(
      `${environment.apiUrl}/api/notification-settings`,
      settings,
      { headers: this.getAuthHeaders() }
    );
  }

  /**
   * 显示成功通知
   */
  showSuccess(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'success' });
  }

  /**
   * 显示警告通知
   */
  showWarning(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'warning' });
  }

  /**
   * 显示错误通知
   */
  showError(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'error' });
  }

  /**
   * 显示信息通知
   */
  showInfo(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'info' });
  }

  /**
   * 订阅通知列表变化
   */
  onNotificationsChange(): Observable<LocalNotification[]> {
    return this.notificationsSubject.asObservable();
  }

  /**
   * 订阅未读数量变化
   */
  onUnreadCountChange(): Observable<number> {
    return this.unreadCountSubject.asObservable();
  }

  /**
   * 同步服务器通知到本地
   */
  syncServerNotifications(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.fetchNotifications({ page_size: 50, sort_by: 'created_at', sort_order: 'desc' })
        .subscribe({
          next: (response) => {
            // 更新本地通知列表
            response.notifications.forEach(serverNotif => {
              const existingIndex = this.notifications.findIndex(n => n.id === serverNotif.id);
              
              // 转换服务器通知为本地通知格式
              const localNotification: LocalNotification = {
                id: serverNotif.id,
                title: serverNotif.title,
                message: serverNotif.content,
                type: (serverNotif.type === 'message' ? 'info' : 
                      serverNotif.type === 'order_update' ? 'warning' : 
                      serverNotif.type === 'system' ? 'info' : 
                      serverNotif.type === 'campaign' ? 'success' : 'info'),
                read: serverNotif.read,
                timestamp: serverNotif.created_at ? new Date(serverNotif.created_at).getTime() : Date.now(),
                data: serverNotif.metadata
              };
              
              if (existingIndex >= 0) {
                this.notifications[existingIndex] = localNotification;
              } else {
                this.notifications.unshift(localNotification);
              }
            });
            
            this.updateUnreadCount();
            this.saveNotifications();
            this.notifySubscribers();
            resolve();
          },
          error: (error) => {
            console.warn('同步服务器通知失败:', error);
            // 通知API失败不影响主流程，直接resolve
            resolve();
          }
        });
    });
  }

  /**
   * 获取所有通知
   */
  getAllNotifications(): LocalNotification[] {
    return [...this.notifications];
  }

  /**
   * 获取未读通知
   */
  getUnreadNotifications(): LocalNotification[] {
    return this.notifications.filter(notification => !notification.read);
  }

  /**
   * 标记通知为已读
   */
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      notification.read = true;
      this.updateUnreadCount();
      this.saveNotifications();
      this.notifySubscribers();
    }
  }

  /**
   * 标记所有通知为已读
   */
  markAllAsRead(): void {
    this.notifications.forEach(notification => {
      notification.read = true;
    });
    this.updateUnreadCount();
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * 删除通知
   */
  deleteNotification(notificationId: string): void {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.updateUnreadCount();
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * 清除所有通知
   */
  clearAllNotifications(): void {
    this.notifications = [];
    this.unreadCount = 0;
    this.unreadCountSubject.next(0);
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * 获取未读通知数量
   */
  getUnreadCount(): number {
    return this.unreadCount;
  }

  /**
   * 使用MatSnackBar显示通知
   */
  private showSnackBar(notification: LocalNotification): void {
    const panelClass = this.getPanelClass(notification.type);
    
    const snackBarRef = this.snackBar.open(notification.message, '关闭', {
      duration: notification.autoDismiss !== false ? notification.duration : undefined,
      panelClass: [panelClass, 'custom-snackbar'],
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    // 点击通知时标记为已读
    snackBarRef.onAction().subscribe(() => {
      this.markAsRead(notification.id);
      // 可以在这里添加点击通知的额外操作
      this.handleNotificationClick(notification);
    });
  }

  /**
   * 添加通知到历史记录
   */
  private addToHistory(notification: LocalNotification): void {
    this.notifications.unshift(notification); // 新通知添加到开头
    if (!notification.read) {
      this.unreadCount++;
      this.unreadCountSubject.next(this.unreadCount);
    }
    
    // 限制通知数量，只保留最新的100条
    if (this.notifications.length > 100) {
      this.notifications = this.notifications.slice(0, 100);
    }
    
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * 处理通知点击事件
   */
  private handleNotificationClick(notification: LocalNotification): void {
    console.log('通知被点击:', notification);
    // 可以根据通知类型或数据执行不同的操作
    // 例如跳转到特定页面、打开对话框等
    if (notification.data && (notification.data['url'] || notification.data['action_url'])) {
      // 跳转到指定URL
      window.location.href = notification.data['url'] || notification.data['action_url'];
    }
  }

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * 获取对应的样式类名
   */
  private getPanelClass(type: LocalNotification['type']): string {
    switch (type) {
      case 'success':
        return 'snackbar-success';
      case 'error':
        return 'snackbar-error';
      case 'warning':
        return 'snackbar-warning';
      case 'info':
      default:
        return 'snackbar-info';
    }
  }

  /**
   * 从本地存储加载通知
   */
  private loadNotifications(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS + '_notifications');
      if (saved) {
        this.notifications = JSON.parse(saved);
        this.updateUnreadCount();
        this.notifySubscribers();
      }
    } catch (error) {
      console.error('加载通知失败:', error);
      this.notifications = [];
    }
  }

  /**
   * 保存通知到本地存储
   */
  private saveNotifications(): void {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SETTINGS + '_notifications',
        JSON.stringify(this.notifications)
      );
    } catch (error) {
      console.error('保存通知失败:', error);
    }
  }

  /**
   * 更新未读通知数量
   */
  private updateUnreadCount(): void {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
    this.unreadCountSubject.next(this.unreadCount);
  }

  /**
   * 通知订阅者
   */
  private notifySubscribers(): void {
    this.notificationsSubject.next([...this.notifications]);
  }

  /**
   * 启动定期检查新通知的任务
   */
  private startNotificationCheck(): void {
    // 每30秒检查一次新通知
    this.notificationCheckSubscription = interval(30000).subscribe(() => {
      if (localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) && this.notificationSyncEnabled) {
        this.syncServerNotifications().catch(err => {
          console.error('同步通知失败:', err);
        });
      }
    });
  }

  /**
   * 设置通知同步功能开关
   */
  setNotificationSyncEnabled(enabled: boolean): void {
    this.notificationSyncEnabled = enabled;
    if (enabled && !this.notificationCheckSubscription) {
      this.startNotificationCheck();
    } else if (!enabled && this.notificationCheckSubscription) {
      this.notificationCheckSubscription.unsubscribe();
      this.notificationCheckSubscription = null;
    }
  }

  /**
   * 通知已读状态同步到服务器
   */
  syncNotificationReadStatus(notificationIds: string[]): void {
    this.markNotificationsAsRead(notificationIds)
      .subscribe({
        next: () => {
          console.log('通知已读状态已同步到服务器');
        },
        error: (error) => {
          console.error('同步通知已读状态失败:', error);
          // 可以在这里添加重试逻辑
        }
      });
  }

  /**
   * 清理过期通知
   */
  cleanupExpiredNotifications(daysToKeep: number = 30): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    this.notifications = this.notifications.filter(notification => 
      !notification.timestamp || notification.timestamp > cutoffTime
    );
    this.updateUnreadCount();
    this.saveNotifications();
    this.notifySubscribers();
  }

  /**
   * 显示带有操作按钮的确认通知
   */
  confirm(title: string, message: string, confirmAction: () => void): void {
    const snackBarRef = this.snackBar.open(message, '确认', {
      duration: undefined, // 不自动关闭
      panelClass: ['snackbar-warning', 'custom-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });

    snackBarRef.onAction().subscribe(() => {
      confirmAction();
    });
  }
}