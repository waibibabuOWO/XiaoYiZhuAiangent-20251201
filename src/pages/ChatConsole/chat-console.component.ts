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
import { ConversationService } from '../../services/conversation.service';
import { MessageInputComponent } from '../../components/chat/message-input.component';
import { MessageItemComponent } from '../../components/chat/message-item.component';

interface Conversation {
  id: string;
  customer_name: string;
  customer_phone?: string;
  status: 'active' | 'closed' | 'transferring' | 'transferred';
  last_message: string;
  last_message_time: string;
  unread_count: number;
  ai_handled: boolean;
  assigned_to?: string;
  satisfaction_score?: number;
  tags?: string[];
}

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
    MessageInputComponent,
    MessageItemComponent
  ],
  templateUrl: './chat-console.component.html',
  styleUrl: './chat-console.component.scss'
})
export class ChatConsoleComponent implements OnInit {
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: Message[] = [];
  activeTab = 0;
  searchQuery = '';
  currentMessageId = 0;
  newMessage = '';
  
  @ViewChild('messageList', { static: false }) messageList: ElementRef | null = null;
  @ViewChild('newMessageInput', { static: false }) newMessageInput: ElementRef | null = null;

  constructor(
    private conversationService: ConversationService
  ) {}

  ngOnInit(): void {
    this.loadConversations();
  }

  async loadConversations() {
    try {
      // 使用await获取模拟数据
      this.conversations = await this.conversationService.getConversations();
      // 默认选中第一个对话
      if (this.conversations.length > 0) {
        this.selectConversation(this.conversations[0]);
      }
    } catch (error) {
      console.error('加载对话列表失败:', error);
      // 如果出错，直接使用硬编码的模拟数据
      this.conversations = this.getMockConversations();
      if (this.conversations.length > 0) {
        this.selectConversation(this.conversations[0]);
      }
    }
  }

  // 直接在组件中提供模拟数据作为后备
  getMockConversations(): Conversation[] {
    return [
      {
        id: 'conv-001',
        customer_name: '张三',
        customer_phone: '13800138000',
        status: 'active',
        last_message: '你好，我想咨询一下智能手表的功能',
        last_message_time: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        unread_count: 2,
        ai_handled: false,
        assigned_to: 'user-001',
        tags: ['产品咨询']
      },
      {
        id: 'conv-002',
        customer_name: '李四',
        customer_phone: '13900139000',
        status: 'active',
        last_message: '我的订单什么时候能发货？',
        last_message_time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        unread_count: 0,
        ai_handled: true,
        tags: ['订单查询']
      },
      {
        id: 'conv-003',
        customer_name: '王五',
        status: 'closed',
        last_message: '谢谢，问题已经解决了',
        last_message_time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        unread_count: 0,
        ai_handled: true,
        satisfaction_score: 5,
        tags: ['售后服务']
      }
    ];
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

  async loadMessages(conversationId: string) {
    try {
      // 使用await获取模拟数据，方法名修正为getConversationMessages
      this.messages = await this.conversationService.getConversationMessages(conversationId);
      this.scrollToBottom();
    } catch (error) {
      console.error('加载消息失败:', error);
      // 使用组件内的模拟消息数据
      this.messages = this.getMockMessages(conversationId);
      this.scrollToBottom();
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

  // 提供模拟消息数据
  getMockMessages(conversationId: string): Message[] {
    return [
      {
        id: 'msg-001',
        conversation_id: conversationId,
        sender_type: 'customer',
        content: '你好，我想咨询一下产品',
        message_type: 'text',
        created_at: new Date(Date.now() - 20 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-002',
        conversation_id: conversationId,
        sender_type: 'service',
        content: '您好！请问有什么可以帮助您的？',
        message_type: 'text',
        created_at: new Date(Date.now() - 19 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-003',
        conversation_id: conversationId,
        sender_type: 'customer',
        content: '我想了解一下智能手表的功能和价格',
        message_type: 'text',
        created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString()
      }
    ];
  }

  // 模拟发送消息
  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedConversation) return;
    
    const mockMessage: Message = {
      id: `msg-${++this.currentMessageId}`,
      conversation_id: this.selectedConversation?.id || '',
      sender_type: 'service',
      content: this.newMessage.trim(),
      message_type: 'text',
      created_at: new Date().toISOString()
    };
    
    this.messages.push(mockMessage);
    this.newMessage = '';
    this.scrollToBottom();
    
    // 模拟客户回复
    setTimeout(() => {
      const replyMessage: Message = {
        id: `msg-${++this.currentMessageId}`,
        conversation_id: this.selectedConversation?.id || '',
        sender_type: 'customer',
        content: '感谢您的回复！',
        message_type: 'text',
        created_at: new Date().toISOString()
      };
      this.messages.push(replyMessage);
      this.scrollToBottom();
    }, 1000);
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
    if (!this.selectedConversation) return;
    
    // 模拟转移对话
    setTimeout(() => {
      if (this.selectedConversation) this.selectedConversation.status = 'transferred';
    }, 500);
  }

  closeConversation() {
    if (!this.selectedConversation) return;
    
    // 模拟关闭对话
    setTimeout(() => {
      if (this.selectedConversation) this.selectedConversation.status = 'closed';
    }, 500);
  }

  filterConversations() {
    if (!this.searchQuery.trim()) {
      return this.conversations;
    }
    const query = this.searchQuery.toLowerCase();
    return this.conversations.filter(c => 
      c.customer_name.toLowerCase().includes(query) ||
      c.last_message.toLowerCase().includes(query) ||
      (c.customer_phone && c.customer_phone.includes(query))
    );
  }
}