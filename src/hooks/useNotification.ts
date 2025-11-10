import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, of, map } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { Notification, NotificationListResponse } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class UseNotification {
  private notificationService = inject(NotificationService);
  
  private _notifications = new BehaviorSubject<Notification[]>([]);
  private _unreadCount = new BehaviorSubject<number>(0);
  private _loading = new BehaviorSubject<boolean>(false);
  private _error = new BehaviorSubject<string | null>(null);
  
  // 可观察对象
  notifications$: Observable<Notification[]> = this._notifications.asObservable();
  unreadCount$: Observable<number> = this._unreadCount.asObservable();
  loading$: Observable<boolean> = this._loading.asObservable();
  error$: Observable<string | null> = this._error.asObservable();
  
  // 同步值访问器
  get notifications(): Notification[] { return this._notifications.value; }
  get unreadCount(): number { return this._unreadCount.value; }
  get loading(): boolean { return this._loading.value; }
  get error(): string | null { return this._error.value; }
  
  /**
   * 获取通知列表
   * @param params 查询参数
   */
  getNotifications(params?: {
    page?: number;
    page_size?: number;
    type?: string;
    read_status?: string;
  }): Observable<Notification[]> {
    this._loading.next(true);
    this._error.next(null);
    
    return this.notificationService.fetchNotifications(params).pipe(
      tap((response: NotificationListResponse) => {
        this._notifications.next(response.notifications);
        this._unreadCount.next(response.unread_count);
        this._loading.next(false);
      }),
      map((response: NotificationListResponse) => response.notifications),
      catchError((error) => {
        this._error.next((error as Error).message || '获取通知失败');
        this._loading.next(false);
        return of([]);
      })
    );
  }
  
  /**
   * 标记通知为已读
   * @param notificationId 通知ID
   */
  markAsRead(notificationId: string): Observable<void> {
    try {
      this.notificationService.markAsRead(notificationId);
      const updatedNotifications = this._notifications.value.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      );
      this._notifications.next(updatedNotifications);
      this._unreadCount.next(Math.max(0, this._unreadCount.value - 1));
      return of(undefined);
    } catch (error) {
      this._error.next((error as Error).message || '标记已读失败');
      throw error;
    }
  }
  
  /**
   * 标记所有通知为已读
   */
  markAllAsRead(): Observable<void> {
    try {
      this.notificationService.markAllAsRead();
      const updatedNotifications = this._notifications.value.map(notification => 
        ({ ...notification, read: true })
      );
      this._notifications.next(updatedNotifications);
      this._unreadCount.next(0);
      return of(undefined);
    } catch (error) {
      this._error.next((error as Error).message || '标记全部已读失败');
      throw error;
    }
  }
  
  /**
   * 删除通知
   * @param notificationId 通知ID
   */
  deleteNotification(notificationId: string): Observable<void> {
    try {
      this.notificationService.deleteNotification(notificationId);
      const notification = this._notifications.value.find(n => n.id === notificationId);
      const updatedNotifications = this._notifications.value.filter(n => n.id !== notificationId);
      this._notifications.next(updatedNotifications);
      
      // 如果删除的是未读通知，减少未读计数
      if (notification && !notification.read) {
        this._unreadCount.next(Math.max(0, this._unreadCount.value - 1));
      }
      return of(undefined);
    } catch (error) {
      this._error.next((error as Error).message || '删除通知失败');
      throw error;
    }
  }
  
  /**
   * 清除所有通知
   */
  clearAllNotifications(): Observable<void> {
    try {
      this.notificationService.clearAllNotifications();
      this._notifications.next([]);
      this._unreadCount.next(0);
      return of(undefined);
    } catch (error) {
      this._error.next((error as Error).message || '清除通知失败');
      throw error;
    }
  }
  
  /**
   * 添加新通知（用于WebSocket推送）
   * @param notification 通知对象
   */
  addNewNotification(notification: Notification): void {
    const currentNotifications = this._notifications.value;
    this._notifications.next([notification, ...currentNotifications]);
    
    if (!notification.read) {
      this._unreadCount.next(this._unreadCount.value + 1);
    }
  }
  
  /**
   * 清除错误
   */
  clearError(): void {
    this._error.next(null);
  }
  
  /**
   * 获取未读通知
   */
  getUnreadNotifications(): Notification[] {
    return this._notifications.value.filter(notification => !notification.read);
  }
  
  /**
   * 获取指定类型的通知
   * @param type 通知类型
   */
  getNotificationsByType(type: string): Notification[] {
    return this._notifications.value.filter(notification => notification.type === type);
  }
}