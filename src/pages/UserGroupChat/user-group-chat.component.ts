import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterModule } from '@angular/router';
import { GroupChatService } from '../../services/group-chat.service';
import { WebSocketService } from '../../services/websocket.service';
import { AuthService } from '../../services/auth.service';
import { GroupChat } from '../../models/group-chat.model';

@Component({
  selector: 'app-user-group-chat',
  standalone: true,
  imports: [
    CommonModule,
    MatListModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  templateUrl: './user-group-chat.html',
  styleUrl: './user-group-chat.scss'
})
export class UserGroupChatComponent implements OnInit, OnDestroy {
  groupChats: GroupChat[] = [];
  loading: boolean = true;
  error: string | null = null;
  userId: string | null = null;
  private messageSubscription: any;

  constructor(
    private groupChatService: GroupChatService,
    private webSocketService: WebSocketService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    this.userId = user?.id || '';
    if (!this.userId) {
      this.router.navigate(['/login']);
    } else {
      this.loadGroupChats();
      this.setupWebSocket();
    }
  }

  ngOnDestroy(): void {
    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }
  }

  loadGroupChats(): void {
    this.loading = true;
    this.error = null;
    
    this.groupChatService.loadGroupChats().subscribe(
      (groupChats: any) => {
        this.groupChats = groupChats;
        this.loading = false;
      },
      (error: any) => {
        console.error('加载群聊列表失败:', error);
        this.error = '网络错误，请稍后重试';
        this.loading = false;
      }
    );
  }

  joinGroupChat(groupChatId: string): void {
    this.router.navigate(['/user/group-chat', groupChatId]);
  }

  createGroupChat(): void {
    // 导航到创建群聊页面（如果有）
    this.router.navigate(['/user/create-group-chat']);
  }

  setupWebSocket(): void {
    const token = localStorage.getItem('auth_token');
    this.webSocketService.connect(token || undefined);
    
    this.messageSubscription = this.webSocketService.onMessage().subscribe((message: any) => {
      // Handle incoming messages
      if (message.event === 'group_message.received') {
        this.loadGroupChats();
      }
    });
  }

  updateGroupChatLastMessage(messageData: any): void {
    const groupChatIndex = this.groupChats.findIndex(gc => gc._id === messageData.group_chat_id);
    if (groupChatIndex !== -1) {
      this.groupChats[groupChatIndex].statistics.last_message = messageData.content;
      this.groupChats[groupChatIndex].statistics.last_message_at = new Date(messageData.created_at);
      // 将更新的群聊移到列表顶部
      const updatedGroupChat = this.groupChats.splice(groupChatIndex, 1)[0];
      this.groupChats.unshift(updatedGroupChat);
    }
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getGroupChatAvatar(groupChat: GroupChat): string {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(groupChat.name)}&background=random&color=fff`;
  }
}
