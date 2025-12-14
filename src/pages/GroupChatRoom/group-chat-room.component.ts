import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subscription, BehaviorSubject } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { GroupChat, GroupChatMessage } from '../../models/group-chat.model';
import { GroupChatService } from '../../services/group-chat.service';
import { WebSocketService } from '../../services/websocket.service';
import { AuthService } from '../../services/auth.service';
import { MessageService } from '../../services/message.service';

@Component({
  selector: 'app-group-chat-room',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatListModule,
    MatCardModule,
    MatMenuModule
  ],
  templateUrl: './group-chat-room.html',
  styleUrls: ['./group-chat-room.scss']
})
export class GroupChatRoomComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  groupChatId: string | null = null;
  groupChat: GroupChat | null = null;
  messages: GroupChatMessage[] = [];
  messageForm: FormGroup;
  loading = true;
  loadingMessages = false;
  sending = false;
  error: string | null = null;
  page = 1;
  hasMoreMessages = true;
  isAtBottom = true;
  autoScroll = true;
  userInfo: any;

  private subscriptions: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private groupChatService: GroupChatService,
    private webSocketService: WebSocketService,
    private authService: AuthService,
    private messageService: MessageService
  ) {
    this.messageForm = this.fb.group({
      message: ['', [Validators.required, Validators.maxLength(1000)]]
    });
  }

  ngOnInit(): void {
    this.groupChatId = this.route.snapshot.paramMap.get('id');
    this.userInfo = this.authService.currentUserValue;

    if (!this.groupChatId) {
      this.error = '群聊ID无效';
      this.loading = false;
      return;
    }

    this.loadGroupChatDetail();
    this.loadMessages();
    this.setupEventListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.markMessagesAsRead();
  }

  loadGroupChatDetail(): void {
    this.subscriptions.add(
      this.groupChatService.getGroupChatDetail(this.groupChatId!).subscribe({
        next: (groupChat: GroupChat) => {
          this.groupChat = groupChat;
          this.loading = false;
          this.markMessagesAsRead();
        },
        error: (error) => {
          this.error = '加载群聊详情失败';
          this.loading = false;
          console.error('Error loading group chat detail:', error);
        }
      })
    );
  }

  private loadMessages(): void {
    if (!this.groupChatId) return;

    this.loadingMessages = true;
    this.subscriptions.add(
      this.groupChatService.getGroupChatMessages(this.groupChatId, this.page, 20).subscribe({
        next: (newMessages: GroupChatMessage[]) => {
          if (newMessages.length > 0) {
            // Append messages to the beginning of the list
            this.messages = [...newMessages, ...this.messages];
            this.page++;
          } else {
            this.hasMoreMessages = false;
          }
          this.loadingMessages = false;

          // Scroll to bottom only if we're loading the first page
          if (this.page === 2) {
            this.scrollToBottom();
          }
        },
        error: (error) => {
          console.error('加载消息失败');
          this.loadingMessages = false;
          console.error('Error loading messages:', error);
        }
      })
    );
  }

  private setupEventListeners(): void {
    // Listen for new messages from WebSocket
    this.subscriptions.add(
      this.groupChatService.onNewMessage().subscribe((message: GroupChatMessage) => {
        if (message.group_chat_id === this.groupChatId) {
          this.messages.push(message);
          if (this.autoScroll) {
            this.scrollToBottom();
          }
        }
      })
    );

    // Listen for group chat updates
    this.subscriptions.add(
      this.groupChatService.onGroupChatUpdate().subscribe((groupChat: GroupChat) => {
        if (groupChat._id === this.groupChatId) {
          this.groupChat = groupChat;
        }
      })
    );

    // Scroll event listener to detect if user is at bottom
    if (this.messagesContainer) {
      const container = this.messagesContainer.nativeElement;
      container.addEventListener('scroll', () => {
        this.isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50;
        this.autoScroll = this.isAtBottom;
      });
    }
  }

  private markMessagesAsRead(): void {
    if (!this.groupChatId) return;
    
    this.groupChatService.markGroupChatMessagesAsRead(this.groupChatId).subscribe({
      error: (error) => {
        console.error('Error marking messages as read:', error);
      }
    });
  }

  sendMessage(): void {
    if (!this.groupChatId || !this.messageForm.valid) return;

    const content = this.messageForm.get('message')?.value;
    this.sending = true;

    this.groupChatService.sendGroupChatMessage(this.groupChatId, content).subscribe({
      next: (message: GroupChatMessage) => {
        this.messages.push(message);
        this.messageForm.reset();
        this.sending = false;
        this.scrollToBottom();
        this.focusMessageInput();
      },
      error: (error) => {
        console.error('发送消息失败');
        this.sending = false;
        console.error('Error sending message:', error);
      }
    });
  }

  loadMoreMessages(): void {
    if (this.loadingMessages || !this.hasMoreMessages) return;
    this.loadMessages();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.messagesContainer) {
        const container = this.messagesContainer.nativeElement;
        container.scrollTop = container.scrollHeight;
      }
    }, 100);
  }

  private focusMessageInput(): void {
    if (this.messageInput) {
      this.messageInput.nativeElement.focus();
    }
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }

  formatFullDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  isToday(date: Date | string | undefined): boolean {
    if (!date) return false;
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
  }

  isYesterday(date: Date | string | undefined): boolean {
    if (!date) return false;
    const d = new Date(date);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return d.toDateString() === yesterday.toDateString();
  }

  isCurrentUserMessage(message: GroupChatMessage): boolean {
    return message.sender_id === this.userInfo?._id;
  }

  getMessageClass(message: GroupChatMessage): string {
    let className = 'message ';
    className += message.sender_type === 'customer' ? 'customer' : message.sender_type;
    if (message.sender_id === this.userInfo?._id) {
      className += ' current-user';
    }
    return className;
  }

  goBack(): void {
    this.router.navigate(['/user/group-chats']);
  }

  showUserProfile(userId: string): void {
    // Navigate to user profile or show user info
    console.log('Show user profile:', userId);
  }

  toggleAutoScroll(): void {
    this.autoScroll = !this.autoScroll;
    if (this.autoScroll) {
      this.scrollToBottom();
    }
  }

  onContainerScroll(): void {
    if (this.messagesContainer) {
      const container = this.messagesContainer.nativeElement;
      this.isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50;
      if (this.isAtBottom) {
        this.autoScroll = true;
      }
    }
  }

  onMessageInputKeydown(event: KeyboardEvent): void {
    // Send message on Enter key, shift+Enter for new line
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  showDateDivider(message: GroupChatMessage, index: number): boolean {
    if (index === 0) return true;
    
    const currentDate = new Date(message.created_at);
    const previousDate = new Date(this.messages[index - 1].created_at);
    
    return currentDate.toDateString() !== previousDate.toDateString();
  }

  getDateDividerText(date: Date | string | undefined): string {
    if (!date) return '';
    
    const d = new Date(date);
    
    if (this.isToday(d)) {
      return '今天';
    } else if (this.isYesterday(d)) {
      return '昨天';
    } else {
      return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
    }
  }

  getSenderAvatar(senderName: string | undefined): string {
    if (!senderName) return '?';
    
    const name = senderName.trim();
    if (name.length === 0) return '?';
    
    // Return the first character of the name (in uppercase)
    return name.charAt(0).toUpperCase();
  }

  showProducts(): void {
    // Implement show products functionality
    console.log('Show products in group chat');
  }

  showCoupons(): void {
    // Implement show coupons functionality
    console.log('Show coupons in group chat');
  }

  leaveGroup(): void {
    if (!this.groupChatId) return;
    
    if (confirm('确定要退出该群聊吗？')) {
      this.groupChatService.leaveGroupChat(this.groupChatId).subscribe({
        next: () => {
          console.log('已成功退出群聊');
          this.router.navigate(['/user/group-chats']);
        },
        error: (error) => {
          console.error('退出群聊失败');
          console.error('Error leaving group chat:', error);
        }
      });
    }
  }

  showGroupDetails(): void {
    // Implement show group details functionality
    console.log('Show group details');
  }

  showMembers(): void {
    // Implement show members functionality
    console.log('Show group members');
  }
}
