import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MessageService } from '../../services/message.service';
import { ConversationService } from '../../services/conversation.service';
import { AuthService } from '../../services/auth.service';
import { Message, ContentType, MessageStatus, MessageDirection } from '../../models/message.model';
import { Conversation, ConversationUpdate, ConversationCategory } from '../../models/conversation.model';
import { environment } from '../../environments/environment';
import { MatSnackBar } from '@angular/material/snack-bar';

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
    MatListModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatMenuModule,
    MatSelectModule,
    MatTooltipModule
  ],
  templateUrl: './user-chat.component.html',
  styleUrl: './user-chat.component.scss'
})
export class UserChatComponent implements OnInit, AfterViewInit, OnDestroy {
  messages: Message[] = [];
  newMessage: string = '';
  isTyping: boolean = false;
  conversationId: string | null = null;
  isTempConversation: boolean = false;
  conversation: Conversation | null = null;
  isSending: boolean = false;
  isLoading: boolean = false;
  error: string | null = null;
  categories: ConversationCategory[] = [];
  selectedCategory: string | null = null;
  // 保存状态相关
  savingStatus: 'saved' | 'saving' | 'failed' | 'not-saved' = 'not-saved';
  lastSavedTime: Date | null = null;
  showSaveSuccess: boolean = false;
  
  constructor(
    private messageService: MessageService,
    private conversationService: ConversationService,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}


  ngOnInit(): void {
    // 从路由参数获取会话ID
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.conversationId = id;
      // 只有当不是临时会话ID时，才尝试从API加载消息和会话详情
      if (!this.conversationId.startsWith('temp_')) {
        this.loadConversationDetail();
        this.loadConversationMessages(id);
      } else {
        // 对于临时会话，初始化一个空的消息列表
        this.messages = [];
      }
    } else {
      // 如果没有会话ID，创建一个默认会话
      this.loadDefaultMessages();
    }
    this.loadCategories();
    
    // 检查是否有订单信息需要加载到聊天输入框
    this.loadOrderInfo();
  }

  private loadDefaultMessages(): void {
    this.messages = [
      {
        id: '1',
        conversation_id: this.conversationId || 'temp_default',
        content: '您好，有什么可以帮助您的吗？',
        sender_type: 'service',
        created_at: new Date().toISOString(),
        sender_id: 'default_agent',
        sender_name: '客服',
        content_type: ContentType.TEXT,
        status: MessageStatus.READ,
        message_direction: MessageDirection.INCOMING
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
    console.log('开始加载会话消息，会话ID:', conversationId);
    // 从会话服务加载消息
    this.conversationService.getConversationMessages(conversationId).subscribe(
      (messages) => {
        console.log('成功加载会话消息:', messages);
        this.messages = messages;
        this.scrollToBottom();
      },
      (error) => {
        console.error('加载会话消息失败:', error);
        // 加载失败时显示空消息列表，而不是默认消息
        this.messages = [];
        // 显示加载失败提示
        this.error = '加载聊天记录失败，请刷新页面重试';
      }
    );
  }

  sendMessage() {
    if (!this.newMessage.trim()) return;

    // 添加用户消息
    const message: Partial<Message> = {
      id: Date.now().toString(),
      conversation_id: this.conversationId || 'temp',
      content: this.newMessage.trim(),
      sender_type: 'customer',
      created_at: new Date().toISOString(),
      sender_id: 'current_user',
      sender_name: '我',
      content_type: ContentType.TEXT,
        status: MessageStatus.SENT,
        message_direction: MessageDirection.OUTGOING
    };
    // 使用扩展运算符创建新数组，确保Angular变更检测触发
    this.messages = [...this.messages, message as Message];
    
    // 调试信息
    console.log('用户发送的消息:', message);
    
    const userMessage = this.newMessage.trim();
    this.newMessage = '';
    
    // 设置保存状态为保存中
    this.savingStatus = 'saving';

    // 滚动到底部
    this.scrollToBottom();

    // 调用AI聊天API
    this.isTyping = true;
    
    // 使用我们创建的Coze API端点
    const token = localStorage.getItem('auth_token');
    fetch(`${environment.apiUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify({
        message: userMessage,
        conversation_id: this.conversationId
      })
    })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        // 如果是新创建的对话，更新conversationId
        if (data.data?.is_new_conversation && data.data?.conversation_id) {
          this.conversationId = data.data.conversation_id;
          console.log('更新为新的对话ID:', this.conversationId);
          
          // 更新现有消息的conversation_id
          this.messages = this.messages.map(msg => {
            if (msg.conversation_id === 'temp' || msg.conversation_id.startsWith('temp_')) {
              return { ...msg, conversation_id: this.conversationId || 'temp' };
            }
            return msg;
          });
        }
        
        // 更新保存状态为已保存
        this.savingStatus = 'saved';
        this.lastSavedTime = new Date();
        this.showSaveSuccess = true;
        
        // 显示保存成功的提示
        this.snackBar.open('对话已保存', '关闭', {
          duration: 2000,
          verticalPosition: 'bottom',
          horizontalPosition: 'center'
        });
        
        // 3秒后隐藏成功提示
        setTimeout(() => {
          this.showSaveSuccess = false;
        }, 3000);
        
        // 检查是否需要轮询
        if (data.data && data.data.data && data.data.data.status === 'in_progress' && data.data.data.id) {
          // 使用轮询获取聊天结果
          this.pollForChatResult(data.data.data.id, this.conversationId || 'temp');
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
      // 更新保存状态为失败
      this.savingStatus = 'failed';
      
      // 显示保存失败的提示
      this.snackBar.open('对话保存失败', '关闭', {
        duration: 3000,
        verticalPosition: 'bottom',
        horizontalPosition: 'center',
        panelClass: ['error-snackbar']
      });
    });
  }

  /**
   * 轮询获取聊天结果
   */
 private pollForChatResult(requestId: string, conversationId: string) {
    const maxAttempts = 30; // 最大重试次数
    const interval = 2000; // 重试间隔（毫秒）
    let attempts = 0;

    const poll = () => {
      attempts++;
      
      // 调用后端提供的获取聊天结果的端点
      const token = localStorage.getItem('auth_token');
      fetch(`${environment.apiUrl}/api/ai/chat/${requestId}?conversation_id=${conversationId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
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
            // 格式3: messages数组格式 (来自轮询结果)
            else if (result && result.messages) {
              const messages = result.messages;
              if (messages.length > 0) {
                // 寻找assistant角色的消息
                const assistantMessage = messages.find((msg: { role: string; content?: string }) => msg.role === 'assistant');
                if (assistantMessage && assistantMessage.content) {
                  aiMessage = assistantMessage.content;
                } else if (typeof messages[0] === 'string') {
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
    const message: Partial<Message> = {
      id: (Date.now() + 1).toString(),
      conversation_id: this.conversationId || 'temp',
      content: content,
      sender_type: 'service',
      created_at: new Date().toISOString(),
      sender_id: 'default_agent',
      sender_name: '客服',
      content_type: ContentType.TEXT,
        status: MessageStatus.READ,
        message_direction: MessageDirection.INCOMING
    };
    this.messages.push(message as Message);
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

  formatDate(timestamp: string | undefined): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  copyConversationLink() {
    if (!this.conversationId || this.conversationId.startsWith('temp_')) {
      this.snackBar.open('临时会话无法分享', '关闭', { duration: 2000 });
      return;
    }

    const link = `${window.location.origin}/chat/${this.conversationId}`;
    navigator.clipboard.writeText(link)
      .then(() => {
        this.snackBar.open('会话链接已复制到剪贴板', '关闭', { duration: 2000 });
      })
      .catch(err => {
        console.error('复制链接失败:', err);
        this.snackBar.open('复制链接失败，请手动复制', '关闭', { duration: 2000 });
      });
  }

  viewConversationDetails() {
    if (!this.conversationId || this.conversationId.startsWith('temp_')) {
      this.snackBar.open('临时会话无法查看详情', '关闭', { duration: 2000 });
      return;
    }

    // 这里可以跳转到会话详情页面
    this.router.navigate(['/conversation', this.conversationId]);
  }

  loadCategories() {
    this.conversationService.getCategories().subscribe(
      (categories) => {
        this.categories = categories;
      },
      (error) => {
        console.error('加载分类列表失败:', error);
        // 加载失败时使用模拟数据作为后备
        this.categories = [
          { id: '1', name: '产品咨询', color: '#3f51b5', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: '2', name: '订单问题', color: '#4caf50', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          { id: '3', name: '售后服务', color: '#ff9800', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
        ];
      }
    );
  }

  // 加载会话详情
  loadConversationDetail() {
    if (this.conversationId && !this.conversationId.startsWith('temp_')) {
      this.conversationService.getConversationDetail(this.conversationId).subscribe(
        (data) => {
          this.conversation = data;
          if (data.category) {
            this.selectedCategory = data.category.id;
          } else {
            this.selectedCategory = 'none';
          }
        },
        (error) => {
          console.error('加载会话详情失败:', error);
        }
      );
    }
  }

  assignCategory() {
    if (!this.conversationId || this.selectedCategory === null) return;

    const categoryId = this.selectedCategory === 'none' ? null : this.selectedCategory;

    this.conversationService.updateConversationCategory(this.conversationId, categoryId)
      .subscribe({
        next: (updatedConversation) => {
          this.conversation = updatedConversation;
          this.snackBar.open('分类分配成功', '关闭', { duration: 2000 });
        },
        error: (err) => {
          console.error('更新分类失败:', err);
          this.snackBar.open('分类分配失败', '关闭', { duration: 3000 });
        }
      });
  }

  loadOrderInfo(): void {
    // 从localStorage中获取订单信息
    const orderInfo = localStorage.getItem('orderChatInfo');
    if (orderInfo) {
      // 将订单信息添加到聊天输入框
      this.newMessage = orderInfo;
      // 清除localStorage中的订单信息，避免下次打开聊天页面时重复加载
      localStorage.removeItem('orderChatInfo');
    }
  }

  goBack(): void {
    // 导航回聊天历史页面，并传递当前会话ID作为参数
    if (this.conversationId && !this.conversationId.startsWith('temp_')) {
      this.router.navigate(['/user/chat-history'], { queryParams: { conversationId: this.conversationId } });
    } else {
      this.router.navigate(['/user/chat-history']);
    }
  }

  ngAfterViewInit(): void {
    // 实现AfterViewInit接口的方法
  }

  ngOnDestroy(): void {
    // 实现OnDestroy接口的方法
  }
}