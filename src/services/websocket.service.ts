import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService implements OnDestroy {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval = 5000;
  private maxReconnectAttempts = 5;
  private reconnectAttempts = 0;
  private messageSubject = new Subject<any>();
  private connectionSubject = new Subject<boolean>();
  private messageTypeSubjects: Map<string, Subject<any>> = new Map();
  private isConnecting = false;
  private heartbeatInterval: number | null = null;
  
  // 事件属性
  public onConnectionEstablished = new Subject<void>();
  public onMessageReceived = new Subject<any>();
  public onConnectionClosed = new Subject<void>();
  public onError = new Subject<Event>();
  
  constructor() {
    this.url = environment.websocketUrl || 'ws://localhost:3000/ws';
  }

  /**
   * 连接到 WebSocket 服务器
   */
  connect(token?: string): void {
    // 如果WebSocket功能未启用或已达到最大重连尝试次数，直接返回
    if (!environment.features?.enableRealTimeChat || this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    // 如果传入了token就使用传入的，否则从localStorage获取
    const authToken = token || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const wsUrl = `${this.url}?token=${authToken || ''}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket 连接已建立');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.connectionSubject.next(true);
        this.onConnectionEstablished.next();
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
          this.onMessageReceived.next(data);
        } catch (error) {
          console.error('解析 WebSocket 消息失败:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket 连接已关闭');
        this.isConnecting = false;
        this.connectionSubject.next(false);
        this.onConnectionClosed.next();
        this.stopHeartbeat();
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket 错误:', error);
        this.isConnecting = false;
        this.onError.next(error);
      };
    } catch (error) {
      console.error('创建 WebSocket 连接失败:', error);
      this.isConnecting = false;
      this.attemptReconnect();
    }
  }

  /**
   * 断开 WebSocket 连接
   */
  disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connectionSubject.next(false);
    this.reconnectAttempts = 0;
  }

  /**
   * 发送消息
   */
  send(event: string, data: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        event,
        data,
        timestamp: Date.now()
      });
      this.ws.send(message);
    } else {
      console.warn('WebSocket 未连接，无法发送消息');
    }
  }

  /**
   * 发送心跳消息，保持连接活跃
   */
  startHeartbeat(interval: number = 30000): number {
    this.stopHeartbeat();
    return window.setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send('heartbeat', { timestamp: Date.now() });
      }
    }, interval);
  }

  /**
   * 停止心跳
   */
  stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * 尝试重新连接
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('WebSocket 达到最大重连尝试次数，停止重连');
      // 达到最大重连次数后，停止连接尝试，避免无限循环
      this.isConnecting = false;
      return;
    }

    this.reconnectAttempts++;
    console.log(`WebSocket 尝试重新连接 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    setTimeout(() => {
      this.connect();
    }, this.reconnectInterval);
  }

  /**
   * 处理接收到的消息
   */
  private handleMessage(data: any): void {
    if (data.event === 'heartbeat') {
      return;
    }
    
    this.messageSubject.next(data);
    
    if (data.event) {
      const subject = this.messageTypeSubjects.get(data.event);
      if (subject) {
        subject.next(data.data);
      }
    }
  }

  /**
   * 获取当前连接状态
   */
  getConnectionStatus(): boolean {
    return this.ws?.readyState === WebSocket.OPEN || false;
  }

  /**
   * 订阅连接状态变化
   */
  onConnectionChange(): Observable<boolean> {
    return this.connectionSubject.asObservable();
  }

  /**
   * 订阅所有消息
   */
  onMessage(): Observable<any> {
    return this.messageSubject.asObservable();
  }

  /**
   * 订阅特定类型的消息
   */
  onMessageType(messageType: string): Observable<any> {
    if (!this.messageTypeSubjects.has(messageType)) {
      this.messageTypeSubjects.set(messageType, new Subject<any>());
    }
    return this.messageTypeSubjects.get(messageType)!.asObservable();
  }

  /**
   * 取消订阅特定类型的消息
   */
  unsubscribeFromMessageType(messageType: string): void {
    const subject = this.messageTypeSubjects.get(messageType);
    if (subject) {
      subject.complete();
      this.messageTypeSubjects.delete(messageType);
    }
  }

  /**
   * 重新连接到 WebSocket
   */
  reconnect(): void {
    this.disconnect();
    this.reconnectAttempts = 0;
    this.connect();
  }

  /**
   * 设置重连配置
   */
  setReconnectConfig(interval: number, maxAttempts: number): void {
    this.reconnectInterval = interval;
    this.maxReconnectAttempts = maxAttempts;
  }

  /**
   * 组件销毁时清理资源
   */
  ngOnDestroy(): void {
    this.disconnect();
    this.messageSubject.complete();
    this.connectionSubject.complete();
    
    // 清理所有消息类型订阅
    this.messageTypeSubjects.forEach(subject => {
      subject.complete();
    });
    this.messageTypeSubjects.clear();
  }
}