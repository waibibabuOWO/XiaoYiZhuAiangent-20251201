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
import { environment } from '../../environments/environment';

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
    // 使用扩展运算符创建新数组，确保Angular变更检测触发
    this.messages = [...this.messages, message];
    
    // 调试信息
    console.log('用户发送的消息:', message);
    
    const userMessage = this.newMessage.trim();
    this.newMessage = '';

    // 滚动到底部
    this.scrollToBottom();

    // 调用AI聊天API
    this.isTyping = true;
    
    // 使用我们创建的Coze API端点
    fetch(`${environment.apiUrl}/api/ai/chat`, {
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
      if (data.success) {
        // 检查是否需要轮询
        if (data.data && data.data.data && data.data.data.status === 'in_progress' && data.data.data.id) {
          // 使用轮询获取聊天结果
          this.pollForChatResult(data.data.data.id, this.conversationId);
        } else {
          // 直接处理响应结果
          // 检查响应数据结构，支持多种可能的返回格式
          let aiMessage = '';
          
          // 格式1: 后端返回的完整格式
          if (data.data && data.data.data && data.data.data.content) {
            aiMessage = data.data.data.content;
          }
          // 格式2: 后端直接返回的简化格式
          else if (data.data && data.data.content) {
            aiMessage = data.data.content;
          }
          // 格式3: messages数组格式
          else if (data.data && data.data.data && data.data.data.messages) {
            const messages = data.data.data.messages;
            if (messages.length > 0) {
              if (typeof messages[0] === 'string') {
                aiMessage = messages[0];
              } else if (messages[0].content) {
                aiMessage = messages[0].content;
              }
            }
          }
          // 格式4: Coze API标准响应格式
          else if (data.data && data.data.choices && data.data.choices.length > 0) {
            aiMessage = data.data.choices[0].message?.content;
          }
          // 格式5: 轮询返回的messages格式
          else if (data.data && data.data.messages) {
            const messages = data.data.messages;
            if (messages.length > 0) {
              if (typeof messages[0] === 'string') {
                aiMessage = messages[0];
              } else if (messages[0].content) {
                aiMessage = messages[0].content;
              }
            }
          }
          
          if (aiMessage) {
            this.isTyping = false;
            this.receiveMessage(aiMessage);
          } else {
            this.isTyping = false;
            this.receiveMessage('抱歉，我暂时无法回答您的问题。');
          }
        }
      } else {
        this.isTyping = false;
        this.receiveMessage('抱歉，我暂时无法回答您的问题。请稍后再试。');
      }
    })
    .catch(error => {
      this.isTyping = false;
      console.error('AI聊天错误:', error);
      this.receiveMessage('抱歉，我暂时无法回答您的问题。请稍后再试。');
    });
  }

  /**
   * 轮询获取聊天结果
   */
  pollForChatResult(requestId: string, conversationId: string) {
    const maxAttempts = 30; // 最大重试次数
    const interval = 2000; // 重试间隔（毫秒）
    let attempts = 0;

    const poll = () => {
      attempts++;
      
      // 调用后端提供的获取聊天结果的端点
      fetch(`${environment.apiUrl}/api/ai/chat/${requestId}?conversation_id=${conversationId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          // 检查响应数据
            const result = data.data;
            
            // 检查响应数据结构，支持多种可能的返回格式
            let aiMessage = '';
            
            // 格式1: 后端返回的完整格式
            if (result && result.data && result.data.content) {
              aiMessage = result.data.content;
            }
            // 格式2: 后端直接返回的简化格式
            else if (result && result.content) {
              aiMessage = result.content;
            }
            // 格式3: messages数组格式
            else if (result && result.data && result.data.messages) {
              const messages = result.data.messages;
              if (messages.length > 0) {
                if (typeof messages[0] === 'string') {
                  aiMessage = messages[0];
                } else if (messages[0].content) {
                  aiMessage = messages[0].content;
                }
              }
            }
            // 格式4: Coze API标准响应格式
            else if (result && result.choices && result.choices.length > 0) {
              aiMessage = result.choices[0].message?.content;
            }
            // 格式5: 轮询返回的messages格式
            else if (result && result.messages) {
              const messages = result.messages;
              if (messages.length > 0) {
                if (typeof messages[0] === 'string') {
                  aiMessage = messages[0];
                } else if (messages[0].content) {
                  aiMessage = messages[0].content;
                }
              }
            }
            
            if (aiMessage) {
              // 找到了AI回复，处理结果
              this.isTyping = false;
              this.receiveMessage(aiMessage);
              return;
            }
          
          // 如果还没有结果，继续轮询
          if (attempts < maxAttempts) {
            setTimeout(poll, interval);
          } else {
            // 轮询超时
            this.isTyping = false;
            this.receiveMessage('抱歉，AI回复超时，请稍后再试。');
          }
        } else {
          // 请求失败，继续轮询
          if (attempts < maxAttempts) {
            setTimeout(poll, interval);
          } else {
            this.isTyping = false;
            this.receiveMessage('抱歉，AI回复超时，请稍后再试。');
          }
        }
      })
      .catch(error => {
        console.error('轮询聊天结果失败:', error);
        // 轮询出错，继续尝试
        if (attempts < maxAttempts) {
          setTimeout(poll, interval);
        } else {
          this.isTyping = false;
          this.receiveMessage('抱歉，AI回复超时，请稍后再试。');
        }
      });
    };

    // 开始轮询
    setTimeout(poll, interval);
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