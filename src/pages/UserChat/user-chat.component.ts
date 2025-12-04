import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MessageService } from '../../services/message.service';
import { ConversationService } from '../../services/conversation.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-user-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatListModule
  ],
  templateUrl: './user-chat.component.html',
  styleUrl: './user-chat.component.scss'
})
export class UserChatComponent implements OnInit {
  messages: any[] = [];
  newMessage: string = '';
  isTyping: boolean = false;
  conversationId: string = 'default-conversation';
  
  constructor(
    private messageService: MessageService,
    private conversationService: ConversationService,
    private route: ActivatedRoute
  ) {}


  ngOnInit(): void {
    // 从路由参数获取会话ID
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.conversationId = id;
      // 只有当不是临时会话ID时，才尝试从API加载消息
      if (!this.conversationId.startsWith('temp_')) {
        this.loadConversationMessages(id);
      } else {
        // 对于临时会话，初始化一个空的消息列表
        this.messages = [];
      }
    } else {
      // 如果没有会话ID，创建一个默认会话
      this.loadDefaultMessages();
    }
  }

  private loadDefaultMessages(): void {
    this.messages = [
      {
        id: 1,
        content: '您好，有什么可以帮助您的吗？',
        sender: 'agent',
        timestamp: new Date().toISOString()
      }
    ];
    // 模拟客服正在输入
    setTimeout(() => {
      this.isTyping = true;
      setTimeout(() => {
        this.isTyping = false;
        this.receiveMessage('好的，请问您对哪款产品感兴趣？');
      }, 1500);
    }, 2000);
  }

  private loadConversationMessages(conversationId: string): void {
    // 从会话服务加载消息
    this.conversationService.getConversationMessages(conversationId).subscribe(
      (messages) => {
        this.messages = messages;
        this.scrollToBottom();
      },
      (error) => {
        console.error('加载会话消息失败:', error);
        this.loadDefaultMessages();
      }
    );
  }

  sendMessage() {
    if (!this.newMessage.trim()) return;

    // 添加用户消息
    const message = {
      id: Date.now(),
      content: this.newMessage.trim(),
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    this.messages.push(message);
    const userMessage = this.newMessage.trim();
    this.newMessage = '';

    // 滚动到底部
    this.scrollToBottom();

    // 调用AI聊天API
    this.isTyping = true;
    
    // 使用我们创建的Coze API端点
    fetch('http://localhost:5000/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        conversation_id: this.conversationId
      })
    })
    .then(response => response.json())
    .then(data => {
      this.isTyping = false;
      if (data.success) {
        this.receiveMessage(data.response);
      } else {
        this.receiveMessage('抱歉，我暂时无法回答您的问题。请稍后再试。');
      }
    })
    .catch(error => {
      this.isTyping = false;
      console.error('AI聊天错误:', error);
      this.receiveMessage('抱歉，我暂时无法回答您的问题。请稍后再试。');
    });
  }

  handleEnterKey(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (!keyboardEvent.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  receiveMessage(content: string) {
    const message = {
      id: Date.now() + 1,
      content: content,
      sender: 'agent',
      timestamp: new Date().toISOString()
    };
    this.messages.push(message);
    this.scrollToBottom();
  }

  scrollToBottom() {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  }

  formatTime(timestamp: string) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  }
}