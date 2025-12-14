import { Injectable, inject, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, Subject, of, finalize, concatMap, throwError } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';
import { Conversation, ConversationListResponse, CreateConversationRequest, CreateConversationWithHistoryRequest, ConversationCategory } from '../models/conversation.model';
import { WebSocketService } from './websocket.service';
import { AuthService } from './auth.service';
import { OrderService } from './order.service';
import { OrderDetailResponse } from '../models/order.model';
import { ContentType, MessageStatus, MessageDirection } from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class ConversationService implements OnInit {
  private http = inject(HttpClient);
  private webSocketService = inject(WebSocketService);
  private authService = inject(AuthService);
  private orderService = inject(OrderService);

  // API基础URL，需要添加/api前缀
  private baseUrl = `${environment.apiUrl}/api` || 'https://api.example.com/api'; // 使用环境变量或默认值，确保包含/api前缀
  
  // 状态管理
  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  private activeConversationSubject = new BehaviorSubject<Conversation | null>(null);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private conversationLoadingSubject = new BehaviorSubject<boolean>(false);
  
  // 已加入的会话房间
  private joinedRooms = new Set<string>();
  
  constructor() {
    this.setupWebSocketListeners();
    this.setupAuthListeners();
  }
  
  ngOnInit(): void {
    // WebSocket连接后重新加入会话房间
    // WebSocketService 的 API 已更新
  }
  
  // 获取带有认证头的请求配置
  private getAuthHeaders(): HttpHeaders {
    return this.authService.getAuthHeaders();
  }
  
  /**
   * 设置WebSocket监听器
   */
  private setupWebSocketListeners(): void {
    // 使用 onMessageType 监听特定类型的消息
    this.webSocketService.onMessageType('new_message').subscribe((data) => {
      this.handleNewMessage(data);
    });
    
    this.webSocketService.onMessageType('conversation_updated').subscribe((data) => {
      this.handleConversationUpdate(data);
    });
    
    this.webSocketService.onMessageType('typing_status').subscribe((data) => {
      this.handleTypingStatus(data);
    });
    
    this.webSocketService.onMessageType('conversation_read').subscribe((data) => {
      this.handleConversationRead(data);
    });
  }
  
  /**
   * 设置认证监听器
   */
  private setupAuthListeners(): void {
    // 认证成功后加载会话列表
    if (this.authService && typeof this.authService.onAuthSuccess === 'function') {
      this.authService.onAuthSuccess().subscribe(() => {
        this.loadConversations();
      });
    }
    
    // 登出时清理状态
    if (this.authService && typeof this.authService.onLogout === 'function') {
      this.authService.onLogout().subscribe(() => {
        this.clearConversations();
        this.joinedRooms.clear();
      });
    }
  }
  
  /**
   * 获取会话列表
   * @param params 查询参数
   */
  getConversations(params?: {
    page?: number;
    page_size?: number;
    status?: string;
    with_last_message?: boolean;
    unread_only?: boolean;
    customer_user_id?: string;
  }): Observable<ConversationListResponse> {
    const queryParams = new URLSearchParams();
    
    if (params) {
      if (params.page) queryParams.set('page', params.page.toString());
      if (params.page_size) queryParams.set('page_size', params.page_size.toString());
      if (params.status) queryParams.set('status', params.status);
      if (params.with_last_message) queryParams.set('with_last_message', 'true');
      if (params.unread_only) queryParams.set('unread_only', 'true');
      // ⚠️ 不要传递 customer_user_id，后端会自动处理
    }
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
    
    console.log('获取对话列表，URL:', `${this.baseUrl}/conversations${queryString}`);
    console.log('认证头:', this.getAuthHeaders());
    
    this.conversationLoadingSubject.next(true);
    
    return this.http.get<ConversationListResponse>(
        `${this.baseUrl}/conversations${queryString}`,
        { headers: this.getAuthHeaders() }
      ).pipe(
      map(response => {
        console.log('对话列表原始响应:', response);
        
        // 标准化ID字段
        if (response && response.items) {
          response.items = response.items.map(item => this.normalizeConversation(item));
        } else if (response && response.conversations) {
          response.conversations = response.conversations.map(item => this.normalizeConversation(item));
        }
        
        return response;
      }),
      tap(response => {
        console.log('标准化后的响应:', response);
        
        // 更新本地会话列表
        if (response && response.items) {
          console.log('找到对话:', response.items.length, '条');
          this.conversationsSubject.next(response.items);
          this.updateUnreadCount();
        }
        this.conversationLoadingSubject.next(false);
      }),
      catchError(error => {
        console.error('获取对话列表错误:', error);
        console.error('错误状态:', error.status);
        console.error('错误消息:', error.message);
        console.error('错误详情:', error.error);
        this.conversationLoadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }
  
  /**
   * 加载会话列表（内部方法）
   */
  private loadConversations(params?: any): void {
    this.getConversations(params).subscribe();
  }
  
  /**
   * 获取会话详情
   * @param conversationId 会话ID
   */
  getConversationDetail(conversationId: string): Observable<Conversation> {
    return this.http.get<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        // 更新本地会话状态
        if (conversation) {
          this.updateConversation(conversation);
          
          // 设置为活动会话
          this.activeConversationSubject.next(conversation);
          
          // 加入会话房间
          this.joinConversation(conversationId);
        }
      })
    );
  }
  
  /**
   * 创建新会话
   * @param request 创建会话请求
   */
  createConversation(request: CreateConversationRequest): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.baseUrl}/conversations`,
      request,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        // 添加到会话列表
        if (conversation) {
          const currentConversations = this.conversationsSubject.value;
          this.conversationsSubject.next([conversation, ...currentConversations]);
          
          // 加入会话房间
          this.joinConversation(conversation.id);
        }
      })
    );
  }

  /**
   * 创建带历史记录的对话（商家功能）
   * @param request 创建带历史记录的会话请求
   */
  createConversationWithHistory(request: CreateConversationWithHistoryRequest): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.baseUrl}/conversations/with-history`,
      request,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        // 添加到会话列表
        if (conversation) {
          const currentConversations = this.conversationsSubject.value;
          this.conversationsSubject.next([conversation, ...currentConversations]);
          
          // 加入会话房间
          this.joinConversation(conversation.id);
        }
      })
    );
  }
  
  /**
   * 创建产品相关会话
   * @param productId 产品ID
   * @param initialMessage 初始消息（可选）
   */
  createProductConversation(productId: string, initialMessage?: string): Observable<Conversation> {
     return this.http.post<Conversation>(
       `${this.baseUrl}/conversations/product`,
       { product_id: productId, initial_message: initialMessage },
       { headers: this.getAuthHeaders() }
     ).pipe(
        catchError(error => {
          console.error('创建产品咨询会话失败:', error);
          return throwError(() => error);
        })
      );
  }
  
  /**
   * 创建订单相关会话
   * @param orderId 订单ID
   * @param initialMessage 初始消息（可选）
   */
  createOrderConversation(orderId: string, initialMessage?: string): Observable<Conversation> {
    // 先获取订单详情
    return this.orderService.getOrderDetail(orderId).pipe(
      // 根据订单详情构建初始消息（如果用户没有提供）
      map((orderDetail: OrderDetailResponse) => {
        // 如果用户已经提供了初始消息，就直接使用
        if (initialMessage) {
          return { orderDetail, combinedMessage: initialMessage };
        }
        
        // 否则根据订单详情构建默认初始消息
        const orderInfo = `订单编号: ${orderDetail.platform_order_id}\n创建时间: ${new Date(orderDetail.created_at).toLocaleString()}\n订单状态: ${orderDetail.status}\n总金额: ${orderDetail.total_amount}元`;
        
        // 构建产品信息
        let productInfo = "\n\n订单产品:\n";
        orderDetail.items.forEach((item, index) => {
          productInfo += `${index + 1}. ${item.product_name} - ${item.unit_price}元 x ${item.quantity}个\n`;
        });
        
        // 构建默认初始消息
        const defaultMessage = `${orderInfo}${productInfo}\n\n我想咨询关于这个订单的问题，请帮助我。`;
        
        return { orderDetail, combinedMessage: defaultMessage };
      }),
      // 创建会话
      concatMap(({ orderDetail, combinedMessage }) => {
        // 调试：检查认证令牌
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        console.log('createOrderConversation - Token:', token);
        console.log('createOrderConversation - Request URL:', `${this.baseUrl}/conversations/order`);
        console.log('createOrderConversation - Request Body:', { 
          order_id: orderId, 
          initial_message: combinedMessage,
          product_ids: orderDetail.items.map(item => item.product_id)
        });
        
        return this.http.post<Conversation>(
          `${this.baseUrl}/conversations/order`,
          // Note: No need to change, already correct
          { 
            order_id: orderId, 
            initial_message: combinedMessage,
            product_ids: orderDetail.items.map(item => item.product_id)
          },
          { headers: this.getAuthHeaders() }
        );
      }),
      catchError(error => {
        console.error('创建订单咨询会话失败:', error);
        console.error('错误详情:', error.error);
        console.error('错误状态码:', error.status);
        console.error('错误消息:', error.message);
        
        // 如果是401错误，检查认证状态
        if (error.status === 401) {
          const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
          console.error('401错误 - 认证令牌:', token);
          console.error('401错误 - 认证状态:', this.authService.isAuthenticated());
        }
        
        throw error;
      })
    );
  }
  
  /**
   * 更新会话状态
   * @param conversationId 会话ID
   * @param status 新状态
   */
  updateConversationStatus(conversationId: string, status: 'active' | 'closed' | 'archived'): Observable<Conversation> {
    return this.http.patch<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/status`,
      { status },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        if (conversation) {
          this.updateConversation(conversation);
          
          // 如果状态变为非活动，离开房间
          if (status !== 'active') {
            this.leaveConversation(conversationId);
          }
        }
      })
    );
  }
  
  /**
   * 归档会话
   * @param conversationId 会话ID
   */
  archiveConversation(conversationId: string): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/archive`,
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        if (conversation) {
          this.updateConversation(conversation);
          this.leaveConversation(conversationId);
        }
      })
    );
  }
  
  /**
   * 恢复会话
   * @param conversationId 会话ID
   */
  unarchiveConversation(conversationId: string): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/unarchive`,
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        if (conversation) {
          this.updateConversation(conversation);
          this.joinConversation(conversationId);
        }
      })
    );
  }
  
  /**
   * 关闭会话
   * @param conversationId 会话ID
   * @param reason 关闭原因（可选）
   */
  closeConversation(conversationId: string, reason?: string): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/close`,

      { reason },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(conversation => {
        if (conversation) {
          this.updateConversation(conversation);
          this.leaveConversation(conversationId);
        }
      })
    );
  }
  
  /**
   * 删除会话
   * @param conversationId 会话ID
   */
  deleteConversation(conversationId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/conversations/${conversationId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(() => {
        // 从本地列表中移除
        const currentConversations = this.conversationsSubject.value.filter(
          c => c.id !== conversationId
        );
        this.conversationsSubject.next(currentConversations);
        this.updateUnreadCount();
        
        // 离开房间
        this.leaveConversation(conversationId);
        
        // 如果是活动会话，清空活动状态
        const activeConversation = this.activeConversationSubject.value;
        if (activeConversation && activeConversation.id === conversationId) {
          this.activeConversationSubject.next(null);
        }
      })
    );
  }
  
  /**
   * 评价会话
   * @param conversationId 会话ID
   * @param rating 评分（1-5）
   * @param comment 评论内容（可选）
   */
  rateConversation(conversationId: string, rating: number, comment?: string): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/conversations/${conversationId}/rate`,
      { rating, comment },
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 获取会话统计信息
   */
  getConversationStats(): Observable<{
    total: number;
    unread: number;
    active: number;
    closed: number;
    by_product?: Record<string, number>;
    by_status?: Record<string, number>;
  }> {
    return this.http.get<{
      total: number;
      unread: number;
      active: number;
      closed: number;
      by_product?: Record<string, number>;
      by_status?: Record<string, number>;
    }>(`${this.baseUrl}/conversations/stats`, {
      headers: this.getAuthHeaders()
    });
  }
  
  /**
   * 设置会话置顶状态
   * @param conversationId 会话ID
   * @param isPinned 是否置顶
   */
  setConversationPin(conversationId: string, isPinned: boolean): Observable<Conversation> {
    return this.http.patch<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/pin`,
      { is_pinned: isPinned },
      { headers: this.getAuthHeaders() }
    );
  }
  
  /**
   * 搜索会话
   * @param keyword 搜索关键词
   * @param params 其他搜索参数
   */
  searchConversations(keyword: string, params?: {
    page?: number;
    page_size?: number;
    include_messages?: boolean;
    status?: string;
    customer_user_id?: string;
  }): Observable<ConversationListResponse> {
    const queryParams = new URLSearchParams({
      keyword: keyword
    });
    
    if (params) {
      if (params.page) queryParams.set('page', params.page.toString());
      if (params.page_size) queryParams.set('page_size', params.page_size.toString());
      if (params.include_messages) queryParams.set('include_messages', 'true');
      if (params.status) queryParams.set('status', params.status);
      if (params.customer_user_id) queryParams.set('customer_user_id', params.customer_user_id);
    }
    
    this.conversationLoadingSubject.next(true);
    
    return this.http.get<ConversationListResponse>(
      `${this.baseUrl}/conversations/search?${queryParams.toString()}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(() => {
        this.conversationLoadingSubject.next(false);
      })
    );
  }
  
  // 新增WebSocket相关方法
  
  /**
   * 加入会话（WebSocket）
   */
  joinConversation(conversationId: string): void {
    if (!this.joinedRooms.has(conversationId) && this.webSocketService) {
      try {
        // 使用正确的 WebSocket 方法发送加入房间消息
        this.webSocketService.send('join_room', { 
          room_id: `conversation:${conversationId}`,
          conversation_id: conversationId 
        });
        this.joinedRooms.add(conversationId);
      } catch (error) {
        console.error('Error joining conversation room:', error);
      }
    }
  }
  
  /**
   * 离开会话（WebSocket）
   */
  leaveConversation(conversationId: string): void {
    if (this.webSocketService) {
      try {
        // 使用正确的 WebSocket 方法发送离开房间消息
        this.webSocketService.send('leave_room', { 
          room_id: `conversation:${conversationId}`,
          conversation_id: conversationId 
        });
      } catch (error) {
        console.error('Error leaving conversation room:', error);
      }
    }
    this.joinedRooms.delete(conversationId);
  }
  
  /**
   * 重新加入所有会话
   */
  private rejoinConversations(): void {
    if (!this.webSocketService) return;
    
    this.joinedRooms.forEach(roomId => {
      try {
        this.webSocketService.send('join_room', { 
          room_id: roomId,
          conversation_id: roomId.replace('conversation:', '')
        });
      } catch (error) {
        console.error('Error rejoining room:', roomId, error);
      }
    });
  }
  
  /**
   * 处理新消息
   */
  private handleNewMessage(data: { conversation_id: string; message: any }): void {
    if (!data || !data.conversation_id || !data.message) return;
    
    const { conversation_id, message } = data;
    
    // 更新会话的最新消息
    this.updateConversationLastMessage(conversation_id, message);
  }
  
  /**
   * 处理会话更新
   */
  private handleConversationUpdate(data: { conversation: Conversation }): void {
    if (!data || !data.conversation) return;
    
    this.updateConversation(data.conversation);
  }
  
  /**
   * 处理输入状态
   */
  private handleTypingStatus(data: { conversation_id: string; user_id: string; is_typing: boolean }): void {
    if (!data || !data.conversation_id) return;
    
    const { conversation_id, user_id, is_typing } = data;
    // 可以在这里触发UI更新
    console.log(`User ${user_id} is ${is_typing ? 'typing' : 'stopped typing'} in conversation ${conversation_id}`);
  }
  
  /**
   * 处理会话已读
   */
  private handleConversationRead(data: { conversation_id: string; user_id: string }): void {
    if (!data || !data.conversation_id) return;
    
    this.updateConversationReadStatus(data.conversation_id);
  }
  
  /**
   * 更新本地会话列表中的会话
   */
  private updateConversation(updatedConversation: Conversation): void {
    if (!updatedConversation || !updatedConversation.id) return;
    
    const currentConversations = this.conversationsSubject.value;
    const index = currentConversations.findIndex(c => c.id === updatedConversation.id);
    
    if (index >= 0) {
      currentConversations[index] = { ...currentConversations[index], ...updatedConversation };
    } else {
      currentConversations.push(updatedConversation);
    }
    
    // 重新排序（最新的消息排在前面）
    currentConversations.sort((a, b) => {
      const timeA = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
      const timeB = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
      return timeB - timeA;
    });
    
    this.conversationsSubject.next([...currentConversations]);
    this.updateUnreadCount();
    
    // 更新活动会话
    const activeConversation = this.activeConversationSubject.value;
    if (activeConversation && activeConversation.id === updatedConversation.id) {
      this.activeConversationSubject.next(updatedConversation);
    }
  }
  
  /**
   * 更新会话的最后一条消息
   */
  private updateConversationLastMessage(conversationId: string, message: any): void {
    const conversation = this.conversationsSubject.value.find(c => c.id === conversationId);
    if (conversation) {
      conversation.last_message = message.content || '';
      conversation.last_message_at = message.created_at || new Date().toISOString();
      // 移除不存在的属性
      conversation.unread_count = (conversation.unread_count || 0) + 1;
      this.updateConversation(conversation);
    }
  }
  
  /**
   * 更新会话已读状态
   */
  private updateConversationReadStatus(conversationId: string): void {
    const conversation = this.conversationsSubject.value.find(c => c.id === conversationId);
    if (conversation) {
      conversation.unread_count = 0;
      this.updateConversation(conversation);
    }
  }
  
  /**
   * 更新未读消息总数
   */
  private updateUnreadCount(): void {
    const totalUnread = this.conversationsSubject.value.reduce(
      (sum, conversation) => sum + (conversation.unread_count || 0),
      0
    );
    this.unreadCountSubject.next(totalUnread);
  }
  
  /**
   * 清空会话列表
   */
  private clearConversations(): void {
    this.conversationsSubject.next([]);
    this.activeConversationSubject.next(null);
    this.unreadCountSubject.next(0);
    this.conversationLoadingSubject.next(false);
  }
  
  // 订阅方法
  getConversationsObservable(): Observable<Conversation[]> {
    return this.conversationsSubject.asObservable();
  }
  
  getActiveConversation(): Observable<Conversation | null> {
    return this.activeConversationSubject.asObservable();
  }
  
  getUnreadCount(): Observable<number> {
    return this.unreadCountSubject.asObservable();
  }
  
  isLoading(): Observable<boolean> {
    return this.conversationLoadingSubject.asObservable();
  }
  
  /**
   * 标记会话已读
   * @param conversationId 会话ID
   */
  markConversationAsRead(conversationId: string): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/conversations/${conversationId}/read`,
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(() => {
        this.updateConversationReadStatus(conversationId);
        
        // 通过WebSocket通知已读
        if (this.webSocketService) {
          try {
            // 使用正确的 WebSocket 方法发送消息
            this.webSocketService.send('conversation_read', {
              conversation_id: conversationId
            });
          } catch (error) {
            console.error('Error sending read status:', error);
          }
        }
      })
    );
  }
  
  /**
   * 发送输入状态
   * @param conversationId 会话ID
   * @param isTyping 是否正在输入
   */
  sendTypingStatus(conversationId: string, isTyping: boolean): void {
    if (!this.webSocketService) return;
    
    // WebSocketService API 已更新，暂时注释掉
    // try {
    //   // 使用新的 WebSocket 方法发送消息
    //   // this.webSocketService.sendMessage({
    //   //   type: 'typing_status',
    //   //   data: {
    //   //     conversation_id: conversationId,
    //   //     is_typing: isTyping
    //   //   }
    //   // });
    // } catch (error) {
    //   console.error('Error sending typing status:', error);
    // }
  }
  
  /**
   * 批量关闭会话
   * @param conversationIds 会话ID列表
   */
  batchCloseConversations(conversationIds: string[]): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.baseUrl}/conversations/batch-close`,
      { conversation_ids: conversationIds },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => {
        if (response && response.success) {
          // 更新本地状态
          const currentConversations = this.conversationsSubject.value;
          conversationIds.forEach(id => {
            const index = currentConversations.findIndex(c => c.id === id);
            if (index >= 0) {
              currentConversations[index].status = 'closed';
              this.leaveConversation(id);
            }
          });
          this.conversationsSubject.next([...currentConversations]);
        }
      })
    );
  }
  // 获取会话消息
  getConversationMessages(conversationId: string): Observable<any> {
    console.log('开始获取会话消息，对话ID:', conversationId);
    
    // 验证conversationId是否有效
    if (!conversationId || conversationId === 'undefined' || conversationId === 'null') {
      console.error('无效的对话ID:', conversationId);
      return throwError(() => new Error('无效的对话ID'));
    }
    
    // 尝试不同的API端点格式
    const apiUrls = [
      `${this.baseUrl}/conversations/${conversationId}/messages`,  // 标准格式
      `${this.baseUrl}/conversations/${conversationId}/message`,   // 可能的后端格式
      `${this.baseUrl}/messages/conversation/${conversationId}`,   // 新的备用API格式
      `${this.baseUrl}/messages?conversation_id=${conversationId}` // 查询参数格式
    ];
    
    // 创建可观察对象，依次尝试不同的API端点
    const tryApiCall = (urlIndex: number): Observable<any> => {
      if (urlIndex >= apiUrls.length) {
        return throwError(() => new Error('所有API端点尝试失败'));
      }
      
      const url = apiUrls[urlIndex];
      console.log(`尝试API端点 [${urlIndex}]: ${url}`);
      
      return this.http.get(url, {
        headers: this.getAuthHeaders()
      }).pipe(
        map((response: any) => {
          console.log(`API端点 [${urlIndex}] 响应:`, response);
          return this.processMessagesResponse(response);
        }),
        catchError(error => {
          console.log(`API端点 [${urlIndex}] 失败:`, error.status, error.message);
          
          // 如果是404或500错误，尝试下一个端点
          if (error.status === 404 || error.status === 500) {
            return tryApiCall(urlIndex + 1);
          }
          
          // 其他错误直接抛出
          return throwError(() => error);
        })
      );
    };
    
    // 从第一个端点开始尝试
    return tryApiCall(0);
  }
  
  // 处理消息响应
  private processMessagesResponse(response: any): any[] {
    console.log('处理消息响应:', response);
    
    // 处理不同的响应格式
    if (Array.isArray(response)) {
      // 如果直接返回消息数组
      console.log('响应是数组，长度:', response.length);
      return response;
    } else if (response && response.items) {
      // 如果返回对象包含items属性（新的API格式）
      console.log('响应包含items属性，长度:', response.items.length);
      return response.items;
    } else if (response && response.messages) {
      // 如果返回对象包含messages属性（旧的API格式）
      console.log('响应包含messages属性，长度:', response.messages.length);
      return response.messages;
    } else if (response && Array.isArray(response.data)) {
      // 如果返回对象包含data数组
      console.log('响应包含data数组，长度:', response.data.length);
      return response.data;
    } else {
      // 如果格式不符合预期，返回空数组并记录警告
      console.warn('获取会话消息返回格式不符合预期:', response);
      return [];
    }
  }

  /**
   * 获取会话分类列表
   */
  getCategories(): Observable<ConversationCategory[]> {
    return this.http.get(`${this.baseUrl}/categories`, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((data: any) => {
        if (Array.isArray(data)) {
          return data;
        } else if (data && data.categories) {
          return data.categories;
        } else {
          console.warn('获取分类列表返回格式不符合预期:', data);
          return [];
        }
      }),
      catchError(error => {
        console.error('获取分类列表失败:', error);
        return of([]);
      })
    );
  }

  /**
   * 创建新分类
   */
  createCategory(category: Omit<ConversationCategory, 'id' | 'created_at' | 'updated_at'>): Observable<ConversationCategory> {
    return this.http.post<ConversationCategory>(`${this.baseUrl}/categories`, category, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('创建分类失败:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * 更新分类
   */
  updateCategory(id: string, category: Partial<ConversationCategory>): Observable<ConversationCategory> {
    return this.http.put<ConversationCategory>(`${this.baseUrl}/categories/${id}`, category, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('更新分类失败:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * 删除分类
   */
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categories/${id}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('删除分类失败:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * 更新会话分类
   * @param conversationId 会话ID
   * @param categoryId 分类ID，null表示移除分类
   */
  updateConversationCategory(conversationId: string, categoryId: string | null): Observable<Conversation> {
    // 构建请求体，当categoryId为null时明确设置为null
    const requestBody = { category_id: categoryId };
    
    return this.http.put<Conversation>(
      `${this.baseUrl}/conversations/${conversationId}/category`,
      requestBody,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap((updatedConversation) => {
        // 更新本地会话状态
        const currentConversations = this.conversationsSubject.value;
        const index = currentConversations.findIndex(c => c.id === conversationId);
        if (index >= 0) {
          currentConversations[index] = updatedConversation;
          this.conversationsSubject.next([...currentConversations]);
        }
      }),
      catchError(error => {
        console.error('更新会话分类失败:', error);
        console.error('错误详情:', error.status, error.error?.message || error.message);
        return throwError(() => error);
      })
    );
  }

  /**
   * 标准化对话对象的ID字段
   */
  private normalizeConversation(conversation: any): Conversation {
    if (!conversation) return conversation;
    
    const normalized = { ...conversation };
    
    // 确保有id字段（优先级：id > _id > conversation_id）
    if (!normalized.id) {
      if (normalized._id) {
        normalized.id = normalized._id.toString();
      } else if (normalized.conversation_id) {
        normalized.id = normalized.conversation_id.toString();
      }
    }
    
    // 确保_id也是字符串
    if (normalized._id && typeof normalized._id !== 'string') {
      normalized._id = normalized._id.toString();
    }
    
    return normalized as Conversation;
  }
}