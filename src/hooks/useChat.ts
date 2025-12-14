import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, of, map } from 'rxjs';
import { ConversationService } from '../services/conversation.service';
import { MessageService } from '../services/message.service';
import { Conversation, CreateConversationRequest } from '../models/conversation.model';
import { Message } from '../models/message.model';
import { UseWebSocket } from './useWebSocket';

@Injectable({ providedIn: 'root' })
export class UseChat {
  private conversationService = inject(ConversationService);
  private messageService = inject(MessageService);
  private useWebSocket = inject(UseWebSocket);
  
  private _conversations = new BehaviorSubject<Conversation[]>([]);
  private _currentConversation = new BehaviorSubject<Conversation | null>(null);
  private _messages = new BehaviorSubject<Message[]>([]);
  private _loading = new BehaviorSubject<boolean>(false);
  private _error = new BehaviorSubject<string | null>(null);
  
  // 可观察对象
  conversations$: Observable<Conversation[]> = this._conversations.asObservable();
  currentConversation$: Observable<Conversation | null> = this._currentConversation.asObservable();
  messages$: Observable<Message[]> = this._messages.asObservable();
  loading$: Observable<boolean> = this._loading.asObservable();
  error$: Observable<string | null> = this._error.asObservable();
  
  // 同步值访问器
  get conversations(): Conversation[] { return this._conversations.value; }
  get currentConversation(): Conversation | null { return this._currentConversation.value; }
  get messages(): Message[] { return this._messages.value; }
  get loading(): boolean { return this._loading.value; }
  get error(): string | null { return this._error.value; }
  
  constructor() {
    // 订阅WebSocket消息
    this.setupMessageListener();
  }
  
  /**
   * 获取会话列表
   * @param params 查询参数
   */
  getConversations(params?: {
    page?: number;
    page_size?: number;
    status?: string;
  }): Observable<Conversation[]> {
    this._loading.next(true);
    this._error.next(null);
    
    return this.conversationService.getConversations(params).pipe(
      map((response: any) => response.items),
      tap((conversations) => {
        this._conversations.next(conversations);
        this._loading.next(false);
      }),
      catchError((error) => {
        this._error.next((error as Error).message || '获取会话列表失败');
        this._loading.next(false);
        return of([]);
      })
    );
  }
  
  /**
   * 创建新会话
   * @param request 创建会话请求
   */
  createConversation(request: CreateConversationRequest): Observable<Conversation> {
    this._loading.next(true);
    this._error.next(null);
    
    return this.conversationService.createConversation(request).pipe(
      tap((conversation) => {
        this._conversations.next([conversation, ...this._conversations.value]);
        this._currentConversation.next(conversation);
        this._messages.next([]);
        this._loading.next(false);
        
        // 加入WebSocket房间
        this.useWebSocket.joinConversation(conversation.id);
      }),
      catchError((error) => {
        this._error.next(error.message || '创建会话失败');
        this._loading.next(false);
        throw error;
      })
    );
  }
  
  /**
   * 创建产品相关会话
   * @param productId 产品ID
   */
  createProductConversation(productId: string): Observable<Conversation> {
    return this.conversationService.createProductConversation(productId).pipe(
      tap((conversation) => {
        this._conversations.next([conversation, ...this._conversations.value]);
        this._currentConversation.next(conversation);
        this._messages.next([]);
        
        // 加入WebSocket房间
        this.useWebSocket.joinConversation(conversation.id);
      })
    );
  }
  
  /**
   * 创建订单相关会话
   * @param orderId 订单ID
   */
  createOrderConversation(orderId: string): Observable<Conversation> {
    return this.conversationService.createOrderConversation(orderId).pipe(
      tap((conversation) => {
        this._conversations.next([conversation, ...this._conversations.value]);
        this._currentConversation.next(conversation);
        this._messages.next([]);
        
        // 加入WebSocket房间
        this.useWebSocket.joinConversation(conversation.id);
      })
    );
  }
  
  /**
   * 选择会话
   * @param conversationId 会话ID
   */
  selectConversation(conversationId: string): Observable<Message[]> {
    this._loading.next(true);
    this._error.next(null);
    
    // 验证conversationId的有效性
    if (!conversationId || conversationId === 'undefined' || conversationId === 'null') {
      this._error.next('无效的对话ID');
      this._loading.next(false);
      // 清除当前会话和消息
      this._currentConversation.next(null);
      this._messages.next([]);
      return of([]);
    }
    
    // 更新当前会话
    let conversation = this._conversations.value.find(c => c.id === conversationId);
    
    // 如果本地找不到会话，尝试从服务器获取最新会话列表
    if (!conversation) {
      // 重新获取会话列表
      this.conversationService.getConversations().subscribe({
        next: (response: any) => {
          const updatedConversations = response.items || [];
          this._conversations.next(updatedConversations);
          
          // 再次查找会话
          conversation = updatedConversations.find((c: Conversation) => c.id === conversationId);
          
          if (conversation) {
            this._currentConversation.next(conversation);
            // 加入WebSocket房间
            this.useWebSocket.joinConversation(conversationId);
          } else {
            // 会话不存在，清除当前会话
            this._currentConversation.next(null);
            this._error.next('对话不存在或已被删除');
          }
        },
        error: (error) => {
          console.error('重新获取会话列表失败:', error);
          this._error.next('获取会话信息失败');
        }
      });
    } else {
      this._currentConversation.next(conversation);
      
      // 离开之前的房间，加入新房间
      if (this.currentConversation && this.currentConversation.id !== conversationId) {
        this.useWebSocket.leaveConversation(this.currentConversation.id);
      }
      this.useWebSocket.joinConversation(conversationId);
    }
    
    // 获取消息列表
    const request: any = { conversation_id: conversationId };
    return this.messageService.getMessageList(request).pipe(
      map((response: any) => response.items || []),
      tap((messages) => {
        this._loading.next(false);
        this._messages.next(messages);
        
        // 标记消息为已读
        const unreadMessageIds = messages
          .filter((m: Message) => m.sender_type !== 'customer' && !m.read_at)
          .map((m: Message) => m.id);
        
        if (unreadMessageIds.length > 0) {
          // 逐个标记消息为已读
          unreadMessageIds.forEach((id: string) => {
            this.messageService.markMessageAsRead(id).subscribe();
          });
          this.useWebSocket.markMessagesAsRead(unreadMessageIds);
        }
      }),
      catchError((error) => {
        this._error.next((error as Error).message || '获取消息失败');
        this._loading.next(false);
        
        // 如果是404错误，说明会话不存在，清除当前会话
        if (error.status === 404 || error.message?.includes('对话不存在') || error.message?.includes('无效的对话ID')) {
          this._currentConversation.next(null);
          this._messages.next([]);
        }
        
        return of([]);
      })
    );
  }
  
  /**
   * 发送消息
   * @param content 消息内容
   * @param messageType 消息类型
   * @param metadata 附加数据
   */
  sendMessage(content: string, messageType: 'text' | 'image' | 'file' = 'text', metadata?: any): Observable<Message> {
    if (!this.currentConversation) {
      this._error.next('没有选择会话');
      throw new Error('没有选择会话');
    }
    
    const messageData = {
      conversation_id: this.currentConversation.id,
      content,
      message_type: messageType,
      metadata
    };
    
    return this.messageService.sendMessage(messageData).pipe(
      tap((message) => {
        this._messages.next([...this._messages.value, message]);
        
        // 通过WebSocket发送
        this.useWebSocket.sendMessage(messageData);
      }),
      catchError((error) => {
        this._error.next(error.message || '发送消息失败');
        throw error;
      })
    );
  }
  
  /**
   * 评价会话
   * @param conversationId 会话ID
   * @param rating 评分
   * @param comment 评论
   */
  rateConversation(conversationId: string, rating: number, comment?: string): Observable<void> {
    return this.conversationService.rateConversation(conversationId, rating, comment).pipe(
      tap(() => {
        // 移除satisfactionScore字段，只更新必要的信息
          const updatedConversations = this._conversations.value.map(conv => 
            conv.id === conversationId 
              ? { ...conv }
              : conv
          );
        this._conversations.next(updatedConversations);
        
        // 更新当前会话
        // 不更新当前会话中的satisfactionScore字段
      })
    );
  }
  
  /**
   * 设置WebSocket消息监听器
   */
  private setupMessageListener(): void {
    this.useWebSocket.messages$.subscribe((newMessages) => {
      newMessages.forEach((message) => {
        // 如果消息属于当前会话，添加到消息列表
        if (this.currentConversation && message.conversation_id === this.currentConversation.id) {
          // 避免重复添加
          if (!this._messages.value.some(m => m.id === message.id)) {
            this._messages.next([...this._messages.value, message]);
          }
        }
        
        // 更新会话列表中的最后消息
        const updatedConversations = this._conversations.value.map(conv => 
          conv.id === message.conversation_id
            ? { ...conv, last_message: message.content, last_message_at: message.created_at }
            : conv
        );
        this._conversations.next(updatedConversations);
      });
    });
  }
  
  /**
   * 清除错误
   */
  clearError(): void {
    this._error.next(null);
  }
  
  /**
   * 清除当前会话
   */
  clearCurrentConversation(): void {
    if (this.currentConversation) {
      this.useWebSocket.leaveConversation(this.currentConversation.id);
    }
    this._currentConversation.next(null);
    this._messages.next([]);
  }
}