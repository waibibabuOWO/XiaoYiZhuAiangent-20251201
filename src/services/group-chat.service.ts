import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, Subject, ReplaySubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { GroupChat, GroupChatMessage, GroupChatCoupon } from '../models/group-chat.model';
import { environment } from '../environments/environment';
import { WebSocketService } from './websocket.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class GroupChatService {
  private apiUrl = `${environment.apiUrl}/api`;
  private groupChatsSubject = new ReplaySubject<GroupChat[]>(1);
  private newMessageSubject = new Subject<GroupChatMessage>();
  private groupChatUpdateSubject = new Subject<GroupChat>();

  constructor(
    private http: HttpClient,
    private webSocketService: WebSocketService,
    private authService: AuthService
  ) {
    this.initializeWebSocketListeners();
  }

  private initializeWebSocketListeners(): void {
    this.webSocketService.onMessageType('group_message.received').subscribe((message: GroupChatMessage) => {
      this.newMessageSubject.next(message);
      this.updateGroupChatUnreadCount(message.group_chat_id);
    });

    this.webSocketService.onMessageType('group_chat.updated').subscribe((groupChat: GroupChat) => {
      this.groupChatUpdateSubject.next(groupChat);
    });

    this.webSocketService.onMessageType('group_chat.member_joined').subscribe((data: any) => {
      this.loadGroupChats().subscribe();
    });

    this.webSocketService.onMessageType('group_chat.member_left').subscribe((data: any) => {
      this.loadGroupChats().subscribe();
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  loadGroupChats(): Observable<GroupChat[]> {
    return this.http.get<GroupChat[]>(`${this.apiUrl}/group-chats`, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((groupChats: GroupChat[]) => {
        // Convert string dates to Date objects
        return groupChats.map(groupChat => ({
          ...groupChat,
          created_at: new Date(groupChat.created_at),
          updated_at: new Date(groupChat.updated_at),
          statistics: {
            ...groupChat.statistics,
            last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
          },
          members: groupChat.members.map((member: any) => ({
            ...member,
            join_date: new Date(member.join_date)
          }))
        }));
      }),
      catchError(error => {
        console.error('Error loading group chats:', error);
        throw error;
      })
    );
  }

  getGroupChatDetail(groupChatId: string): Observable<GroupChat> {
    return this.http.get<GroupChat>(`${this.apiUrl}/group-chats/${groupChatId}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((groupChat: GroupChat) => ({
        ...groupChat,
        created_at: new Date(groupChat.created_at),
        updated_at: new Date(groupChat.updated_at),
        statistics: {
          ...groupChat.statistics,
          last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
        },
        members: groupChat.members.map((member: any) => ({
          ...member,
          join_date: new Date(member.join_date)
        }))
      })),
      catchError(error => {
        console.error(`Error getting group chat detail ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  createGroupChat(groupChatData: Partial<GroupChat>): Observable<GroupChat> {
    return this.http.post<GroupChat>(`${this.apiUrl}/group-chats`, groupChatData, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((groupChat: GroupChat) => ({
        ...groupChat,
        created_at: new Date(groupChat.created_at),
        updated_at: new Date(groupChat.updated_at),
        statistics: {
          ...groupChat.statistics,
          last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
        },
        members: groupChat.members.map((member: any) => ({
          ...member,
          join_date: new Date(member.join_date)
        }))
      })),
      catchError(error => {
        console.error('Error creating group chat:', error);
        throw error;
      })
    );
  }

  joinGroupChat(groupChatId: string): Observable<GroupChat> {
    return this.http.post<GroupChat>(`${this.apiUrl}/group-chats/${groupChatId}/join`, {}, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((groupChat: GroupChat) => ({
        ...groupChat,
        created_at: new Date(groupChat.created_at),
        updated_at: new Date(groupChat.updated_at),
        statistics: {
          ...groupChat.statistics,
          last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
        },
        members: groupChat.members.map((member: any) => ({
          ...member,
          join_date: new Date(member.join_date)
        }))
      })),
      catchError(error => {
        console.error(`Error joining group chat ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  leaveGroupChat(groupChatId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/group-chats/${groupChatId}/leave`, {}, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error(`Error leaving group chat ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  sendGroupChatMessage(groupChatId: string, content: string, contentType: 'text' | 'image' | 'file' | 'link' = 'text'): Observable<GroupChatMessage> {
    const messageData = {
      group_chat_id: groupChatId,
      content,
      content_type: contentType
    };

    return this.http.post<GroupChatMessage>(`${this.apiUrl}/group-chats/${groupChatId}/messages`, messageData, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((message: GroupChatMessage) => ({
        ...message,
        created_at: new Date(message.created_at),
        updated_at: new Date(message.updated_at)
      })),
      catchError(error => {
        console.error('Error sending group chat message:', error);
        throw error;
      })
    );
  }

  getGroupChatMessages(groupChatId: string, page: number = 1, limit: number = 20): Observable<GroupChatMessage[]> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<GroupChatMessage[]>(`${this.apiUrl}/group-chats/${groupChatId}/messages`, {
      headers: this.getAuthHeaders(),
      params
    }).pipe(
      map((messages: GroupChatMessage[]) => {
        return messages.map(message => ({
          ...message,
          created_at: new Date(message.created_at),
          updated_at: new Date(message.updated_at)
        }));
      }),
      catchError(error => {
        console.error(`Error getting group chat messages ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  markGroupChatMessagesAsRead(groupChatId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/group-chats/${groupChatId}/messages/read`, {}, {
      headers: this.getAuthHeaders()
    }).pipe(
      map(() => {
        this.resetGroupChatUnreadCount(groupChatId);
      }),
      catchError(error => {
        console.error(`Error marking messages as read for group chat ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  getMerchantGroupChats(page: number = 1, limit: number = 20): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', limit.toString());

    return this.http.get<any>(`${this.apiUrl}/merchant/group-chats`, {
      headers: this.getAuthHeaders(),
      params
    }).pipe(
      map((response: any) => {
        return {
          ...response,
          group_chats: response.group_chats.map((groupChat: GroupChat) => ({
            ...groupChat,
            created_at: new Date(groupChat.created_at),
            updated_at: new Date(groupChat.updated_at),
            statistics: {
              ...groupChat.statistics,
              last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
            },
            members: groupChat.members.map((member: any) => ({
          ...member,
          join_date: new Date(member.join_date)
        }))
          }))
        };
      }),
      catchError(error => {
        console.error('Error loading merchant group chats:', error);
        throw error;
      })
    );
  }

  updateGroupChatSettings(groupChatId: string, settings: any): Observable<GroupChat> {
    return this.http.put<GroupChat>(`${this.apiUrl}/group-chats/${groupChatId}/settings`, { settings }, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((response: any) => {
        const groupChat = response.group_chat;
        return {
          ...groupChat,
          created_at: new Date(groupChat.created_at),
          updated_at: new Date(groupChat.updated_at),
          statistics: {
            ...groupChat.statistics,
            last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
          },
          members: groupChat.members.map((member: any) => ({
          ...member,
          join_date: new Date(member.join_date)
        }))
        };
      }),
      catchError(error => {
        console.error(`Error updating group chat settings ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  addCouponToGroupChat(groupChatId: string, coupons: GroupChatCoupon[]): Observable<GroupChat> {
    // 转换日期格式
    const formattedCoupons = coupons.map(coupon => ({
      ...coupon,
      start_time: typeof coupon.start_time === 'string' ? coupon.start_time : coupon.start_time.toISOString(),
      end_time: typeof coupon.end_time === 'string' ? coupon.end_time : coupon.end_time.toISOString()
    }));

    return this.http.post<GroupChat>(`${this.apiUrl}/group-chats/${groupChatId}/coupons`, { coupons: formattedCoupons }, {
      headers: this.getAuthHeaders()
    }).pipe(
      map((response: any) => {
        const groupChat = response.group_chat;
        return {
          ...groupChat,
          created_at: new Date(groupChat.created_at),
          updated_at: new Date(groupChat.updated_at),
          statistics: {
            ...groupChat.statistics,
            last_message_at: groupChat.statistics?.last_message_at ? new Date(groupChat.statistics.last_message_at) : undefined
          },
          members: groupChat.members.map((member: any) => ({
            ...member,
            join_date: new Date(member.join_date)
          })),
          coupons: groupChat.coupons.map((coupon: any) => ({
            ...coupon,
            start_time: new Date(coupon.start_time),
            end_time: new Date(coupon.end_time)
          }))
        };
      }),
      catchError(error => {
        console.error(`Error adding coupon to group chat ${groupChatId}:`, error);
        throw error;
      })
    );
  }

  private updateGroupChatUnreadCount(groupChatId: string): void {
    this.groupChatsSubject.subscribe((groupChats: GroupChat[]) => {
      const updatedGroupChats = groupChats.map(groupChat => {
        if (groupChat._id === groupChatId) {
          return {
            ...groupChat,
            unread_count: (groupChat.unread_count || 0) + 1
          };
        }
        return groupChat;
      });
      this.groupChatsSubject.next(updatedGroupChats);
    });
  }

  private resetGroupChatUnreadCount(groupChatId: string): void {
    this.groupChatsSubject.subscribe((groupChats: GroupChat[]) => {
      const updatedGroupChats = groupChats.map(groupChat => {
        if (groupChat._id === groupChatId) {
          return {
            ...groupChat,
            unread_count: 0
          };
        }
        return groupChat;
      });
      this.groupChatsSubject.next(updatedGroupChats);
    });
  }

  onNewMessage(): Observable<GroupChatMessage> {
    return this.newMessageSubject.asObservable();
  }

  onGroupChatUpdate(): Observable<GroupChat> {
    return this.groupChatUpdateSubject.asObservable();
  }

  getGroupChatsObservable(): Observable<GroupChat[]> {
    return this.groupChatsSubject.asObservable();
  }
}
