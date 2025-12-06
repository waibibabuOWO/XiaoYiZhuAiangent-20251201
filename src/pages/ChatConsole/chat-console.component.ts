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
import { ConversationService } from '../../services/conversation.service';
import { MessageInputComponent } from '../../components/chat/message-input.component';
import { MessageItemComponent } from '../../components/chat/message-item.component';
import { Conversation } from '../../models/conversation.model';

interface Message {
  id: string;
  conversation_id: string;
  sender_type: 'customer' | 'ai' | 'service';
  sender_id?: string;
  content: string;
  message_type: 'text' | 'image' | 'file' | 'system';
  metadata?: any;
  intent_detected?: string;
  is_handoff_trigger?: boolean;
  created_at: string;
  read_at?: string;
}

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
    initialMessage: ''
  };

  constructor(
    private conversationService: ConversationService
  ) {}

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
        // 可以在这里添加用户友好的错误提示
        alert('加载对话列表失败: ' + (error.error?.message || error.message));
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
      initialMessage: ''
    };
  }

  // 关闭添加新对话对话框
  closeAddConversationDialog() {
    this.showAddConversationDialog = false;
  }

  // 添加新对话
  addNewConversation() {
    // 转换表单数据为CreateConversationRequest格式
    const conversationData = {
      user_name: this.newConversationForm.customerName,
      initial_message: this.newConversationForm.initialMessage,
      customer_info: {
        name: this.newConversationForm.customerName,
        email: this.newConversationForm.customerEmail
      }
    };
    
    // 调用服务创建新对话
    this.conversationService.createConversation(conversationData).subscribe({
      next: (conversation) => {
        // 将新对话添加到列表开头
        this.conversations.unshift(conversation);
        // 选中新创建的对话
        this.selectConversation(conversation);
        // 关闭对话框
        this.closeAddConversationDialog();
      },
      error: (error) => {
        console.error('创建新对话失败:', error);
        alert('创建新对话失败: ' + (error.error?.message || error.message));
      }
    });
  }

  loadMessages(conversationId: string) {
    // 使用正确的方式调用getConversationMessages
    this.conversationService.getConversationMessages(conversationId).subscribe({
      next: (response: any) => {
        this.messages = response.messages || [];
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
    return {
      id: message.id,
      content: message.content,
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

    const newMessage: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: this.selectedConversation.id,
      sender_type: 'service',
      content: messageText,
      message_type: 'text',
      created_at: new Date().toISOString()
    };

    // 立即显示消息
    this.messages.push(newMessage);
    this.scrollToBottom();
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