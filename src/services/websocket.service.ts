import { Injectable, Inject } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000; // 3秒
  private isConnecting = false;
  private isConnected = false;

  // 事件流
  private messageSubject = new Subject<WebSocketMessage>();
  private connectionStatusSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new Subject<Error>();

  // 暴露的可观察对象
  public messages$ = this.messageSubject.asObservable();
  public connectionStatus$ = this.connectionStatusSubject.asObservable();
  public errors$ = this.errorSubject.asObservable();

  constructor() {
    // 如果启用了实时聊天，自动连接
    if (environment.features?.enableRealTimeChat) {
      this.connect();
    }

    // 监听页面可见性变化，实现断线重连
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && environment.features?.enableRealTimeChat && !this.isConnected) {
        this.connect();
      }
    });

    // 监听窗口焦点变化
    window.addEventListener('focus', () => {
      if (environment.features?.enableRealTimeChat && !this.isConnected) {
        this.connect();
      }
    });
  }

  /**
   * 建立WebSocket连接
   */
  connect(): void {
    if (this.ws || this.isConnecting || !environment.wsUrl) {
      return;
    }

    this.isConnecting = true;
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    if (!token) {
      console.warn('未找到认证token，无法建立WebSocket连接');
      this.isConnecting = false;
      return;
    }

    try {
      // 在URL中添加token参数进行认证
      const url = new URL(environment.wsUrl);
      url.searchParams.append('token', token);
      
      this.ws = new WebSocket(url.toString());

      this.ws.onopen = (event) => {
        console.log('WebSocket连接已建立', event);
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.connectionStatusSubject.next(true);
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.messageSubject.next(message);
        } catch (error) {
          console.error('解析WebSocket消息失败:', error);
          this.errorSubject.next(new Error('消息格式错误'));
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket错误:', error);
        this.errorSubject.next(error instanceof Error ? error : new Error('WebSocket连接错误'));
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket连接已关闭', event);
        this.ws = null;
        this.isConnected = false;
        this.isConnecting = false;
        this.connectionStatusSubject.next(false);

        // 根据关闭原因决定是否需要重连
        if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.attemptReconnect();
        }
      };
    } catch (error) {
      console.error('创建WebSocket连接失败:', error);
      this.isConnecting = false;
      this.errorSubject.next(error instanceof Error ? error : new Error('创建WebSocket连接失败'));
    }
  }

  /**
   * 断开WebSocket连接
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, '主动关闭连接');
      this.ws = null;
      this.isConnected = false;
      this.connectionStatusSubject.next(false);
    }
  }

  /**
   * 发送消息
   * @param type 消息类型
   * @param data 消息数据
   */
  send(type: string, data: any): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket未连接，无法发送消息');
      return false;
    }

    try {
      const message: WebSocketMessage = {
        type,
        data,
        timestamp: Date.now()
      };
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('发送WebSocket消息失败:', error);
      this.errorSubject.next(error instanceof Error ? error : new Error('发送消息失败'));
      return false;
    }
  }

  /**
   * 尝试重新连接
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('已达到最大重连次数，停止重连');
      return;
    }

    this.reconnectAttempts++;
    console.log(`尝试第 ${this.reconnectAttempts} 次重连...`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectInterval);
  }

  /**
   * 获取当前连接状态
   */
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * 订阅特定类型的消息
   * @param messageType 消息类型
   */
  onMessageType(messageType: string): Observable<any> {
    return new Observable(observer => {
      const subscription = this.messages$.subscribe(message => {
        if (message.type === messageType) {
          observer.next(message.data);
        }
      });

      return () => subscription.unsubscribe();
    });
  }

  /**
   * 发送心跳消息，保持连接活跃
   */
  startHeartbeat(interval: number = 30000): ReturnType<typeof setInterval> {
    return setInterval(() => {
      if (this.isConnected) {
        this.send('heartbeat', { timestamp: Date.now() });
      }
    }, interval);
  }
}