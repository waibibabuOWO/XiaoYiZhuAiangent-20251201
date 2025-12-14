import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { Message, MessageListResponse } from '../models/message.model';
import { Conversation, ConversationListResponse } from '../models/conversation.model';
import { WebSocketService } from './websocket.service';
import { AuthService } from './auth.service';

// 接口定义
export interface MessageSendRequest {
  conversation_id: string;
  content: string;
  content_type?: 'text' | 'image' | 'file' | 'system';
  sender_id?: string;
  metadata?: any;
  ai_metadata?: any;
}

export interface MessageListRequest {
  conversation_id?: string;
  sender_id?: string;
  start_time?: number;
  end_time?: number;
  content_type?: string;
  limit?: number;
  offset?: number;
  sort_by?: string;
  sort_order?: string;
}

export interface MessageBatchReadRequest {
  message_ids: string[];
  conversation_id?: string;
  mark_time?: number;
}

export interface MessageBatchDeleteRequest {
  message_ids: string[];
  conversation_id?: string;
}

export interface MessageRecallRequest {
  message_id: string;
  reason?: string;
}

export interface MessageForwardRequest {
  message_id: string;
  target_conversation_ids: string[];
  comment?: string;
}

export interface MessageSearchRequest {
  keyword: string;
  sender_id?: string;
  conversation_id?: string;
  content_type?: string;
  start_time?: number;
  end_time?: number;
  limit?: number;
  offset?: number;
}

export interface MessageSearchResponse {
  items: Message[];
  total: number;
  keyword: string;
}

export interface MessageStatisticsRequest {
  conversation_id?: string;
  user_id?: string;
  start_time?: number;
  end_time?: number;
  group_by?: 'day' | 'week' | 'month' | 'user';
}

export interface MessageStatisticsResponse {
  total_count: number;
  by_type?: Record<string, number>;
  by_time?: Array<{ time: number; count: number }>;
  by_user?: Array<{ user_id: string; count: number }>;
}

export interface ConversationListRequest {
  type?: 'private' | 'group';
  participant_id?: string;
  with_unread_only?: boolean;
  limit?: number;
  offset?: number;
  sort_by?: string;
  sort_order?: string;
}

export interface ConversationCreateRequest {
  type: 'private' | 'group';
  name?: string;
  avatar?: string;
  description?: string;
  participant_ids?: string[];
  metadata?: any;
}

export interface ConversationUpdateRequest {
  name?: string;
  avatar?: string;
  description?: string;
  metadata?: any;
}

export interface ConversationMember {
  user_id: string;
  username: string;
  nickname: string;
  avatar?: string;
  join_time: number;
  role: 'owner' | 'admin' | 'member';
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private baseUrl = `${environment.apiUrl}/api/messages`;
  private conversationUrl = `${environment.apiUrl}/api/conversations`;

  constructor(
    private http: HttpClient,
    private websocketService: WebSocketService,
    private authService: AuthService
  ) { }
  
  /**
   * 获取认证头信息
   */
  private getAuthHeaders(): HttpHeaders {
    return this.authService.getAuthHeaders();
  }

  /**
   * 接收消息（通过WebSocket）
   */
  receiveMessage(): Observable<Message> {
    // 使用 onMessageReceived 并过滤特定类型的消息
    return this.websocketService.onMessageReceived.pipe(
      filter(data => data.event === 'message.received')
    );
  }
  
  /**
   * 发送消息
   * @param request 消息发送请求参数
   */
  sendMessage(request: MessageSendRequest): Observable<Message> {
    return this.http.post<Message>(`${this.baseUrl}/send`, request, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取消息列表
   * @param request 消息列表请求参数
   */
  getMessageList(request: MessageListRequest & { include_archived?: boolean }): Observable<MessageListResponse> {
    let params = new HttpParams();
    
    if (request.conversation_id) {
      params = params.set('conversation_id', request.conversation_id);
    }
    if (request.sender_id) {
      params = params.set('sender_id', request.sender_id);
    }
    if (request.start_time) {
      params = params.set('start_time', request.start_time.toString());
    }
    if (request.end_time) {
      params = params.set('end_time', request.end_time.toString());
    }
    if (request.content_type) {
      params = params.set('content_type', request.content_type);
    }
    if (request.limit !== undefined) {
      params = params.set('limit', request.limit.toString());
    }
    if (request.offset !== undefined) {
      params = params.set('offset', request.offset.toString());
    }
    if (request.sort_by) {
      params = params.set('sort_by', request.sort_by);
    }
    if (request.sort_order) {
      params = params.set('sort_order', request.sort_order);
    }
    if (request.include_archived !== undefined) {
      params = params.set('include_archived', request.include_archived.toString());
    }

    return this.http.get<MessageListResponse>(`${this.baseUrl}`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * 获取消息详情
   * @param messageId 消息ID
   */
  getMessageDetail(messageId: string): Observable<Message> {
    return this.http.get<Message>(`${this.baseUrl}/${messageId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 标记消息已读
   * @param messageId 消息ID
   */
  markMessageAsRead(messageId: string): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.baseUrl}/${messageId}/read`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 批量标记消息已读
   * @param request 批量已读请求参数
   */
  batchMarkMessagesAsRead(request: MessageBatchReadRequest): Observable<{
    success: boolean;
    read_count: number;
  }> {
    if (!request || (!request.message_ids?.length && !request.conversation_id)) {
      throw new Error('Either message_ids or conversation_id must be provided');
    }
    return this.http.put<{
      success: boolean;
      read_count: number;
    }>(`${this.baseUrl}/batch/read`, request, {
      headers: this.getAuthHeaders()
    });
  }
  
  /**
   * 删除消息
   * @param messageId 消息ID
   */
  deleteMessage(messageId: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.baseUrl}/${messageId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 批量删除消息
   * @param request 批量删除请求参数
   */
  batchDeleteMessages(request: MessageBatchDeleteRequest): Observable<{
    success: boolean;
    delete_count: number;
  }> {
    if (!request || !request.message_ids?.length) {
      throw new Error('message_ids is required');
    }
    return this.http.post<{
      success: boolean;
      delete_count: number;
    }>(`${this.baseUrl}/batch/delete`, request, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 撤回消息
   * @param request 撤回消息请求参数
   */
  recallMessage(request: MessageRecallRequest): Observable<{ success: boolean }> {
    if (!request || !request.message_id) {
      throw new Error('message_id is required');
    }
    return this.http.put<{ success: boolean }>(`${this.baseUrl}/${request.message_id}/recall`, request, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 转发消息
   * @param request 转发消息请求参数
   */
  forwardMessage(request: MessageForwardRequest): Observable<{ success: boolean; new_message_ids: string[] }> {
    if (!request || !request.message_id || !request.target_conversation_ids?.length) {
      throw new Error('message_id and target_conversation_ids are required');
    }
    return this.http.post<{ success: boolean; new_message_ids: string[] }>(`${this.baseUrl}/forward`, request, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 搜索消息
   * @param request 搜索消息请求参数
   */
  searchMessages(request: MessageSearchRequest): Observable<MessageSearchResponse> {
    if (!request || !request.keyword) {
      throw new Error('keyword is required for search');
    }
    let params = new HttpParams();
    
    if (request.keyword) {
      params = params.set('keyword', request.keyword);
    }
    if (request.sender_id) {
      params = params.set('sender_id', request.sender_id);
    }
    if (request.conversation_id) {
      params = params.set('conversation_id', request.conversation_id);
    }
    if (request.content_type) {
      params = params.set('content_type', request.content_type);
    }
    if (request.start_time) {
      params = params.set('start_time', request.start_time.toString());
    }
    if (request.end_time) {
      params = params.set('end_time', request.end_time.toString());
    }
    if (request.limit !== undefined) {
      params = params.set('limit', request.limit.toString());
    }
    if (request.offset !== undefined) {
      params = params.set('offset', request.offset.toString());
    }

    return this.http.get<MessageSearchResponse>(`${this.baseUrl}/search`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * 获取消息统计
   * @param request 统计请求参数
   */
  getMessageStatistics(request: MessageStatisticsRequest): Observable<MessageStatisticsResponse> {
    // 默认按天分组
    if (!request) {
      request = { group_by: 'day' };
    } else if (!request.group_by) {
      request.group_by = 'day';
    }
    let params = new HttpParams();
    
    if (request.conversation_id) {
      params = params.set('conversation_id', request.conversation_id);
    }
    if (request.user_id) {
      params = params.set('user_id', request.user_id);
    }
    if (request.start_time) {
      params = params.set('start_time', request.start_time.toString());
    }
    if (request.end_time) {
      params = params.set('end_time', request.end_time.toString());
    }
    if (request.group_by) {
      params = params.set('group_by', request.group_by);
    }

    return this.http.get<MessageStatisticsResponse>(`${this.baseUrl}/statistics`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * 获取会话列表
   * @param request 会话列表请求参数
   */
  getConversationList(request: ConversationListRequest): Observable<ConversationListResponse> {
    // 默认分页参数
    if (!request) {
      request = { limit: 20, offset: 0 };
    } else {
      if (request.limit === undefined) request.limit = 20;
      if (request.offset === undefined) request.offset = 0;
    }
    let params = new HttpParams();
    
    if (request.type) {
      params = params.set('type', request.type);
    }
    if (request.participant_id) {
      params = params.set('participant_id', request.participant_id);
    }
    if (request.with_unread_only !== undefined) {
      params = params.set('with_unread_only', request.with_unread_only.toString());
    }
    if (request.limit !== undefined) {
      params = params.set('limit', request.limit.toString());
    }
    if (request.offset !== undefined) {
      params = params.set('offset', request.offset.toString());
    }
    if (request.sort_by) {
      params = params.set('sort_by', request.sort_by);
    }
    if (request.sort_order) {
      params = params.set('sort_order', request.sort_order);
    }

    return this.http.get<ConversationListResponse>(`${this.conversationUrl}`, {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * 获取会话详情
   * @param conversationId 会话ID
   */
  getConversationDetail(conversationId: string): Observable<Conversation> {
    return this.http.get<Conversation>(`${this.conversationUrl}/${conversationId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 创建会话
   * @param request 创建会话请求参数
   */
  createConversation(request: ConversationCreateRequest): Observable<Conversation> {
    if (!request || !request.type) {
      throw new Error('conversation type is required');
    }
    
    // 私聊必须有参与者
    if (request.type === 'private' && (!request.participant_ids || request.participant_ids.length !== 1)) {
      throw new Error('Private conversation must have exactly one participant');
    }
    return this.http.post<Conversation>(`${this.conversationUrl}`, request, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 更新会话
   * @param conversationId 会话ID
   * @param request 更新会话请求参数
   */
  updateConversation(conversationId: string, request: ConversationUpdateRequest): Observable<Conversation> {
    if (!conversationId) {
      throw new Error('conversationId is required');
    }
    
    // 确保请求对象存在
    if (!request) {
      throw new Error('Update request cannot be empty');
    }
    return this.http.put<Conversation>(`${this.conversationUrl}/${conversationId}`, request, {
      headers: this.getAuthHeaders()
    });
  }
  
  /**
   * 删除会话
   * @param conversationId 会话ID
   */
  deleteConversation(conversationId: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.conversationUrl}/${conversationId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 退出会话
   * @param conversationId 会话ID
   */
  leaveConversation(conversationId: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/leave`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 将会话标记为已读
   * @param conversationId 会话ID
   */
  markConversationAsRead(conversationId: string): Observable<{
    success: boolean;
    read_count: number;
  }> {
    return this.http.put<{
      success: boolean;
      read_count: number;
    }>(`${this.conversationUrl}/${conversationId}/read`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取会话未读消息数量
   * @param conversationId 会话ID
   */
  getConversationUnreadCount(conversationId: string): Observable<{ unread_count: number }> {
    return this.http.get<{ unread_count: number }>(`${this.conversationUrl}/${conversationId}/unread-count`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取全部未读消息数量
   */
  getTotalUnreadCount(): Observable<{ total_unread_count: number; conversations: Array<{ conversation_id: string; unread_count: number }> }> {
    return this.http.get<{
      total_unread_count: number;
      conversations: Array<{ conversation_id: string; unread_count: number }>;
    }>(`${this.conversationUrl}/total-unread-count`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 将会话置顶
   * @param conversationId 会话ID
   */
  pinConversation(conversationId: string): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/pin`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 取消会话置顶
   * @param conversationId 会话ID
   */
  unpinConversation(conversationId: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/pin`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 将会话静音
   * @param conversationId 会话ID
   * @param duration 静音时长（分钟），0表示永久静音
   */
  muteConversation(conversationId: string, duration: number = 0): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/mute`, { duration }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 取消会话静音
   * @param conversationId 会话ID
   */
  unmuteConversation(conversationId: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/mute`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取会话成员列表
   * @param conversationId 会话ID
   */
  getConversationMembers(conversationId: string): Observable<ConversationMember[]> {
    return this.http.get<ConversationMember[]>(`${this.conversationUrl}/${conversationId}/members`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 添加会话成员
   * @param conversationId 会话ID
   * @param userIds 用户ID列表
   */
  addConversationMembers(conversationId: string, userIds: string[]): Observable<{
    success: boolean;
    added_count: number;
    failed_users?: Array<{ user_id: string; reason: string }>;
  }> {
    return this.http.post<{
      success: boolean;
      added_count: number;
      failed_users?: Array<{ user_id: string; reason: string }>;
    }>(`${this.conversationUrl}/${conversationId}/members`, { user_ids: userIds }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 移除会话成员
   * @param conversationId 会话ID
   * @param userIds 用户ID列表
   */
  removeConversationMembers(conversationId: string, userIds: string[]): Observable<{
    success: boolean;
    removed_count: number;
  }> {
    return this.http.delete<{
      success: boolean;
      removed_count: number;
    }>(`${this.conversationUrl}/${conversationId}/members`, {
      headers: this.getAuthHeaders(),
      body: { user_ids: userIds }
    });
  }

  /**
   * 更新会话成员角色
   * @param conversationId 会话ID
   * @param userId 用户ID
   * @param role 新角色
   */
  updateConversationMemberRole(conversationId: string, userId: string, role: 'admin' | 'member'): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.conversationUrl}/${conversationId}/members/${userId}/role`, { role }, {
      headers: this.getAuthHeaders()
    });
  }
}