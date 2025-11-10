import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, timer, Subject, takeUntil } from 'rxjs';
import { WebSocketService } from '../services/websocket.service';
import { Message } from '../models/message.model';

@Injectable({ providedIn: 'root' })
export class UseWebSocket {
  private websocketService = inject(WebSocketService);
  
  private _connected = new BehaviorSubject<boolean>(false);
  private _messages = new BehaviorSubject<Message[]>([]);
  private _error = new BehaviorSubject<string | null>(null);
  private _reconnectAttempts = 0;
  private _maxReconnectAttempts = 5;
  private _reconnectDelay = 1000;
  private _destroy$ = new Subject<void>();
  
  // 可观察对象
  connected$: Observable<boolean> = this._connected.asObservable();
  messages$: Observable<Message[]> = this._messages.asObservable();
  error$: Observable<string | null> = this._error.asObservable();
  
  // 同步值访问器
  get connected(): boolean { return this._connected.value; }
  get messages(): Message[] { return this._messages.value; }
  get error(): string | null { return this._error.value; }
  
  constructor() {
    this.setupListeners();
  }
  
  /**
   * 建立WebSocket连接
   * @param token 认证token
   */
  connect(token: string): void {
    if (this._connected.value) {
      console.warn('WebSocket already connected');
      return;
    }
    
    this.websocketService.connect(token);
  }
  
  /**
   * 断开WebSocket连接
   */
  disconnect(): void {
    this._destroy$.next();
    this.websocketService.disconnect();
    this._connected.next(false);
    this._messages.next([]);
    this._error.next(null);
    this._reconnectAttempts = 0;
  }
  
  /**
   * 发送消息
   * @param message 消息内容
   */
  sendMessage(message: Partial<Message>): void {
    if (!this._connected.value) {
      this._error.next('WebSocket not connected');
      return;
    }
    
    this.websocketService.send('send_message', message);
  }
  
  /**
   * 加入会话房间
   * @param conversationId 会话ID
   */
  joinConversation(conversationId: string): void {
    if (!this._connected.value) {
      this._error.next('WebSocket not connected');
      return;
    }
    
    this.websocketService.send('join_room', { room: `conversation:${conversationId}` });
  }
  
  /**
   * 离开会话房间
   * @param conversationId 会话ID
   */
  leaveConversation(conversationId: string): void {
    if (!this._connected.value) return;
    
    this.websocketService.send('leave_room', { room: `conversation:${conversationId}` });
  }
  
  /**
   * 标记消息为已读
   * @param messageIds 消息ID列表
   */
  markMessagesAsRead(messageIds: string[]): void {
    if (!this._connected.value) {
      this._error.next('WebSocket not connected');
      return;
    }
    
    this.websocketService.send('mark_read', { message_ids: messageIds });
  }
  
  /**
   * 清除错误
   */
  clearError(): void {
    this._error.next(null);
  }
  
  /**
   * 设置重连配置
   * @param config 重连配置
   */
  setReconnectConfig(config: {
    maxAttempts?: number;
    delay?: number;
  }): void {
    this._maxReconnectAttempts = config.maxAttempts || 5;
    this._reconnectDelay = config.delay || 1000;
  }
  
  /**
   * 设置监听器
   */
  private setupListeners(): void {
    this.websocketService.onConnectionEstablished
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        this._connected.next(true);
        this._error.next(null);
        this._reconnectAttempts = 0;
      });
    
    this.websocketService.onMessageReceived
      .pipe(takeUntil(this._destroy$))
      .subscribe((message: Message) => {
        const currentMessages = this._messages.value;
        this._messages.next([...currentMessages, message]);
      });
    
    this.websocketService.onConnectionClosed
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        this._connected.next(false);
        this.attemptReconnect();
      });
    
    this.websocketService.onError
      .pipe(takeUntil(this._destroy$))
      .subscribe((error: Event) => {
        this._error.next(error.toString() || 'WebSocket error occurred');
      });
  }
  
  /**
   * 尝试重连
   */
  private attemptReconnect(): void {
    if (this._reconnectAttempts >= this._maxReconnectAttempts) {
      this._error.next('Maximum reconnection attempts reached');
      return;
    }
    
    this._reconnectAttempts++;
    const delay = this._reconnectDelay * Math.pow(2, this._reconnectAttempts - 1); // 指数退避
    
    timer(delay)
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        if (!this._connected.value) {
          const token = localStorage.getItem('auth_token');
          if (token) {
            this.websocketService.connect(token);
          }
        }
      });
  }
  
  /**
   * 组件销毁时清理
   */
  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}