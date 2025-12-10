import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ConversationService } from '../../services/conversation.service';
import { MessageService } from '../../services/message.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';
import { MessageInputComponent } from '../../components/chat/message-input.component';
import { MessageItemComponent } from '../../components/chat/message-item.component';
import { Conversation, CreateConversationWithHistoryRequest } from '../../models/conversation.model';
import { Message } from '../../models/message.model';

// Using imported Conversation model from models/conversation.model

@Component({
  selector: 'app-chat-console',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatListModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatTabsModule,
    MatBadgeModule,
    MatChipsModule,
    MatFormFieldModule,
    MatSelectModule,
    MessageInputComponent,
    MessageItemComponent
  ],
  templateUrl: './chat-console.component.html',
  styleUrl: './chat-console.component.scss'
})
export class ChatConsoleComponent implements OnInit {
  // 对话列表
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: Message[] = [];
  searchQuery: string = '';
  // 是否显示新消息的下拉通知
  showNewMessageNotification = false;
  // 新消息的数量
  newMessageCount = 0;
  // 搜索关键词
  searchKeyword = '';
  // 当前激活的标签页
  activeTab = 'all';
  currentMessageId = 0;
  newMessage = '';
  
  @ViewChild('messageList', { static: false }) messageList: ElementRef | null = null;
  @ViewChild('newMessageInput', { static: false }) newMessageInput: ElementRef | null = null;
  // 用于自动滚动到最新消息
  @ViewChild('messageListEnd') messageListEnd!: ElementRef;
  // 是否显示添加新对话对话框
  showAddConversationDialog = false;
  // 新对话表单数据
  newConversationForm = {
    customerName: '',
    customerEmail: '',
    userId: '',
    historyMessages: [] as Array<{
      content: string;
      sender_type: 'customer' | 'ai' | 'service';
      sender_id: string;
      sender_name: string;
      content_type: 'text' | 'image' | 'file' | 'system';
      created_at?: string;
    }>
  };

  constructor(
    private conversationService: ConversationService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    // 初始化时加载对话列表
    this.loadConversations();
  }

  loadConversations() {
    // 修复类型不匹配问题，使用订阅方式获取数据
    this.conversationService.getConversations().subscribe({
      next: (response) => {
        this.conversations = response.conversations || [];
        // 默认选中第一个对话
        if (this.conversations.length > 0) {
          this.selectConversation(this.conversations[0]);
        }
      },
      error: (error) => {
        console.error('加载对话列表失败:', error);
        // 使用NotificationService显示错误提示
        this.notificationService.showError(
          '加载失败',
          '加载对话列表失败: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  // 打开添加新对话对话框
  openAddConversationDialog() {
    this.showAddConversationDialog = true;
    // 重置表单
    this.newConversationForm = {
        customerName: '',
        customerEmail: '',
        userId: '',
        historyMessages: [
          {
            content: '',
            sender_type: 'customer',
            sender_id: '',
            sender_name: '',
            content_type: 'text'
          }
        ]
      };
  }

  // 根据用户ID获取用户信息并填充表单
  getCustomerInfoByUserId() {
    if (!this.newConversationForm.userId.trim()) {
      return;
    }

    console.log('开始根据用户ID获取用户信息:', this.newConversationForm.userId);
    this.userService.getUserById(this.newConversationForm.userId).subscribe({
      next: (response) => {
        if (response && response.user) {
          const userData = response.user;
          // 填充用户信息到表单
          this.newConversationForm.customerName = userData.name || userData.nickname || userData.username || '';
          this.newConversationForm.customerEmail = userData.email || '';
          // 更新历史消息中的发送者信息
          this.newConversationForm.historyMessages.forEach(msg => {
            msg.sender_id = userData.id;
            msg.sender_name = this.newConversationForm.customerName;
          });
        }
      },
      error: (error) => {
        console.error('获取用户信息失败:', error);
        console.error('错误详情:', error.status, error.error?.message || error.message);
        // 显示错误提示
        this.notificationService.showError(
          '获取用户信息失败',
          '无法获取用户信息: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  // 关闭添加新对话对话框
  closeAddConversationDialog() {
    this.showAddConversationDialog = false;
  }

  // 添加历史消息
  addHistoryMessage() {
    this.newConversationForm.historyMessages.push({
      content: '',
      sender_type: 'customer',
      sender_id: this.newConversationForm.userId,
      sender_name: this.newConversationForm.customerName,
      content_type: 'text'
    });
  }

  // 删除历史消息
  removeHistoryMessage(index: number) {
    this.newConversationForm.historyMessages.splice(index, 1);
  }

  // 添加新对话
  addNewConversation(): void {
    if (!this.newConversationForm.customerName || !this.newConversationForm.userId) {
      return;
    }

    // 准备历史消息数据
    const historyMessages = this.newConversationForm.historyMessages
      .filter(msg => msg.content.trim())
      .map(msg => ({
        content: msg.content,
        sender_type: msg.sender_type,
        sender_id: msg.sender_id || this.newConversationForm.userId,
        sender_name: msg.sender_name || this.newConversationForm.customerName,
        content_type: msg.content_type,
        created_at: msg.created_at ? new Date(msg.created_at).toISOString() : undefined
      }));

    // 创建带历史记录的对话请求
    const request: CreateConversationWithHistoryRequest = {
      user_id: this.newConversationForm.userId,
      user_name: this.newConversationForm.customerName,
      messages: historyMessages
    };

    this.conversationService.createConversationWithHistory(request).subscribe({
      next: (conversation) => {
        // 添加到对话列表
        this.conversations.unshift(conversation);
        // 选择新创建的对话
        this.selectConversation(conversation);
        // 关闭对话框
        this.closeAddConversationDialog();
        // 重置表单
        this.newConversationForm = {
          customerName: '',
          customerEmail: '',
          userId: '',
          historyMessages: []
        };
        // 使用NotificationService显示成功提示
        this.notificationService.showSuccess(
          '创建成功',
          '新对话已创建'
        );
      },
      error: (error) => {
        console.error('创建对话失败:', error);
        // 使用NotificationService显示错误提示
        this.notificationService.showError(
          '创建失败',
          '创建对话失败: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  loadMessages(conversationId: string) {
    // 使用正确的方式调用getConversationMessages
    this.conversationService.getConversationMessages(conversationId).subscribe({
      next: (messages: any[]) => {
        // 保存原始消息
        this.messages = messages || [];
        this.scrollToBottom();
      },
      error: (error) => {
        console.error('加载消息失败:', error);
        // 可以在这里添加用户友好的错误提示
        alert('加载消息失败: ' + (error.error?.message || error.message));
      }
    });
  }



  selectConversation(conversation: Conversation) {
    this.selectedConversation = conversation;
    this.loadMessages(conversation.id);
    // 标记为已读
    if (conversation.unread_count > 0) {
      // 直接更新本地状态，不调用不存在的方法
      conversation.unread_count = 0;
    }
  }

  // 滚动到底部的辅助方法
  scrollToBottom() {
    setTimeout(() => {
      if (this.messageList && this.messageList.nativeElement) {
        this.messageList.nativeElement.scrollTop = this.messageList.nativeElement.scrollHeight;
      }
    }, 100);
  }

  // 将Message转换为MessageItem组件所需的格式
  convertMessageForDisplay(message: Message): {id: string; content: string; sender: 'user' | 'assistant' | 'system'; timestamp: Date} {
    let sender: 'user' | 'assistant' | 'system';
    if (message.sender_type === 'customer') {
      sender = 'user';
    } else if (message.sender_type === 'ai') {
      sender = 'assistant';
    } else {
      sender = 'system';
    }
    
    // 处理JSON格式的消息内容
    let displayContent = message.content;
    try {
      const parsedContent = JSON.parse(message.content);
      
      // 处理空数组情况
      if (Array.isArray(parsedContent) && parsedContent.length === 0) {
        displayContent = 'AI回复内容为空，请稍后重试。';
      }
      // 如果是time_capsule_recall类型的消息，解析data字段
      else if (parsedContent.msg_type === 'time_capsule_recall') {
        if (parsedContent.data) {
          try {
            // 尝试解析data字段的JSON内容
            const dataContent = JSON.parse(parsedContent.data);
            // 检查是否有wraped_text字段
            if (dataContent.wraped_text) {
              displayContent = dataContent.wraped_text;
            }
            // 检查是否有content字段
            else if (dataContent.content) {
              displayContent = dataContent.content;
            }
            // 检查是否有其他文本内容
            else if (typeof dataContent === 'object') {
              // 尝试提取有意义的文本
              displayContent = Object.values(dataContent).join(' ');
            }
            // 如果是字符串
            else {
              displayContent = String(dataContent);
            }
          } catch (dataError) {
            // 如果data字段解析失败，直接显示data内容
            displayContent = parsedContent.data;
          }
        } else {
          // 如果没有data字段，显示msg_type
          displayContent = parsedContent.msg_type;
        }
      } 
      // 可以添加其他类型消息的处理逻辑
      else if (parsedContent.msg_type) {
        displayContent = parsedContent.content || parsedContent.data || `${parsedContent.msg_type}: 内容为空`;
      }
      // 如果是普通JSON对象
      else {
        // 尝试提取有意义的文本内容
        displayContent = parsedContent.content || JSON.stringify(parsedContent);
      }
    } catch (error) {
      // 如果不是JSON格式，直接显示原始内容
      displayContent = message.content;
    }
    
    return {
      id: message.id,
      content: displayContent,
      sender: sender,
      timestamp: new Date(message.created_at)
    };
  }

  // 搜索对话方法
  searchConversations() {
    // 实际项目中这里会调用服务进行搜索
    console.log('搜索对话:', this.searchQuery);
    // 这里可以添加过滤逻辑
  }





  handleSendMessage(messageText: string) {
    if (!this.selectedConversation || !messageText.trim()) return;

    // 创建临时消息
    const newMessage = {
      id: `temp-${Date.now()}`,
      conversation_id: this.selectedConversation.id,
      sender_type: 'service' as any,
      sender_id: '',
      sender_name: '客服',
      content: messageText,
      content_type: 'text' as any,
      message_type: 'text' as any,
      message_direction: 'outgoing' as any,
      status: 'sending' as any,
      created_at: new Date().toISOString()
    };

    // 立即显示消息
    this.messages.push(newMessage);
    this.scrollToBottom();

    // 调用服务发送消息到后端
    this.messageService.sendMessage({
      conversation_id: this.selectedConversation.id,
      content: messageText,
      content_type: 'text'
    }).subscribe(
      response => {
        console.log('消息发送成功:', response);
        // 可以更新临时消息为真实消息
        const index = this.messages.findIndex(msg => msg.id === newMessage.id);
        if (index !== -1) {
          this.messages[index] = response;
        }
      },
      error => {
        console.error('消息发送失败:', error);
        // 可以在这里添加消息发送失败的处理逻辑
        const index = this.messages.findIndex(msg => msg.id === newMessage.id);
        if (index !== -1) {
          // 更新消息状态为发送失败
          this.messages[index] = { ...this.messages[index], status: 'failed' as any };
        }
      }
    );
  }

  transferToHuman() {
    // 实现转接人工客服功能
    console.log('Transferring to human agent');
    // 这里应该调用相应的服务方法
    if (this.selectedConversation) this.selectedConversation.status = 'active';
    // 显示转接成功提示
    alert('已转接人工客服');
  }

  closeConversation() {
    if (!this.selectedConversation) return;
    
    // 模拟关闭对话
    setTimeout(() => {
      if (this.selectedConversation) this.selectedConversation.status = 'closed';
    }, 500);
  }

  filterConversations() {
    const query = this.searchQuery.toLowerCase();
    return this.conversations.filter(c =>
      c.user_name.toLowerCase().includes(query) ||
      (c.last_message && c.last_message.toLowerCase().includes(query)) ||
      (c.customer_info?.phone && c.customer_info.phone.includes(query))
    );
  }
}