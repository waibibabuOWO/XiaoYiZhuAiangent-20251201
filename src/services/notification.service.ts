import { Injectable, OnInit } from '@angular/core';
import { Subject, BehaviorSubject, Observable, interval } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { STORAGE_KEYS } from '../shared/constants';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
  isRead: boolean;
  data?: any;
  autoDismiss?: boolean;
  duration?: number;
}

interface NotificationOptions {
  type?: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
  autoDismiss?: boolean;
  data?: any;
  showInApp?: boolean;
  saveToHistory?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService implements OnInit {
  private notifications: Notification[] = [];
  private unreadCount = 0;
  
  private notificationSubject = new Subject<Notification>();
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  
  // 暴露的可观察对象
  public notification$ = this.notificationSubject.asObservable();
  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private snackBar: MatSnackBar) {
    this.loadNotifications();
    this.startNotificationCheck();
  }

  ngOnInit() {
    // 组件初始化时的逻辑
  }

  /**
   * 显示通知
   */
  show(title: string, message: string, options: NotificationOptions = {}): string {
    const defaultOptions: NotificationOptions = {
      type: 'info',
      duration: 3000,
      autoDismiss: true,
      showInApp: true,
      saveToHistory: true,
      data: null
    };

    const mergedOptions = { ...defaultOptions, ...options };
    const notification: Notification = {
      id: this.generateId(),
      title,
      message,
      type: mergedOptions.type || 'info',
      timestamp: Date.now(),
      isRead: false,
      autoDismiss: mergedOptions.autoDismiss,
      duration: mergedOptions.duration,
      data: mergedOptions.data
    };

    // 发送通知事件
    this.notificationSubject.next(notification);

    // 在应用内显示通知
    if (mergedOptions.showInApp) {
      this.showSnackBar(notification);
    }

    // 保存到历史记录
    if (mergedOptions.saveToHistory) {
      this.addToHistory(notification);
    }

    return notification.id;
  }

  /**
   * 显示信息通知
   */
  info(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'info' });
  }

  /**
   * 显示成功通知
   */
  success(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'success' });
  }

  /**
   * 显示警告通知
   */
  warning(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'warning' });
  }

  /**
   * 显示错误通知
   */
  error(title: string, message: string, options: Partial<NotificationOptions> = {}): string {
    return this.show(title, message, { ...options, type: 'error' });
  }

  /**
   * 获取所有通知
   */
  getAllNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * 获取未读通知
   */
  getUnreadNotifications(): Notification[] {
    return this.notifications.filter(notification => !notification.isRead);
  }

  /**
   * 标记通知为已读
   */
  markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.isRead) {
      notification.isRead = true;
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
      notification.isRead = true;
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
  private showSnackBar(notification: Notification): void {
    const panelClass = this.getPanelClass(notification.type);
    
    const snackBarRef = this.snackBar.open(notification.message, '关闭', {
      duration: notification.autoDismiss ? notification.duration : undefined,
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
  private addToHistory(notification: Notification): void {
    this.notifications.unshift(notification); // 新通知添加到开头
    this.unreadCount++;
    this.unreadCountSubject.next(this.unreadCount);
    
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
  private handleNotificationClick(notification: Notification): void {
    console.log('通知被点击:', notification);
    // 可以根据通知类型或数据执行不同的操作
    // 例如跳转到特定页面、打开对话框等
    if (notification.data?.url) {
      // 跳转到指定URL
      window.location.href = notification.data.url;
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
  private getPanelClass(type: Notification['type']): string {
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
    this.unreadCount = this.notifications.filter(n => !n.isRead).length;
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
   * 在实际项目中，这里可以从服务器获取新通知
   */
  private startNotificationCheck(): void {
    // 每30秒检查一次新通知
    interval(30000).subscribe(() => {
      // 实际项目中，这里应该调用API检查新通知
      console.log('检查新通知...');
    });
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