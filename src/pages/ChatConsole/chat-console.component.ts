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
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ConversationService } from '../../services/conversation.service';
import { MessageService } from '../../services/message.service';
import { NotificationService } from '../../services/notification.service';
import { UserService } from '../../services/user.service';
import { MessageInputComponent } from '../../components/chat/message-input.component';
import { MessageItemComponent } from '../../components/chat/message-item.component';
import { Conversation, CreateConversationWithHistoryRequest } from '../../models/conversation.model';
import { Message, ContentType, MessageStatus, MessageDirection } from '../../models/message.model';
import { User } from '../../models/user.model';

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
  // 用户搜索相关
  searchResults: User[] = [];
  showSearchResults = false;
  searchUserKeyword = '';
  searchLoading = false;
  hoveredUserId: string | null = null;

  constructor(
    private conversationService: ConversationService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private userService: UserService,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    console.log('ChatConsole组件初始化');
    
    // 直接使用真实API获取对话列表
    this.loadConversations();
    
    // 如果需要测试模拟数据，可以取消下面的注释
    // this.testWithMockData();
    // this.loadConversations();
  }

  // 在 chat-console.component.ts 中添加测试方法
  testWithMockData() {
    console.log('使用模拟数据测试...');
    
    // 模拟对话数据
    this.conversations = [
      {
        id: '60d5f5f5f5f5f5f5f5f5f5f1',
        _id: '60d5f5f5f5f5f5f5f5f5f5f1',
        user_id: 'user-1',
        user_name: '测试用户1',
        last_message: '你好，我想咨询产品',
        status: 'active',
        unread_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_message_at: new Date().toISOString()
      },
      {
        id: '60d5f5f5f5f5f5f5f5f5f5f2',
        _id: '60d5f5f5f5f5f5f5f5f5f5f2',
        user_id: 'user-2',
        user_name: '测试用户2',
        last_message: '我的订单什么时候发货？',
        status: 'active',
        unread_count: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_message_at: new Date().toISOString()
      }
    ];
    
    console.log('模拟对话数据:', this.conversations);
    
    // 默认选中第一个对话
    if (this.conversations.length > 0) {
      this.selectConversation(this.conversations[0]);
    }
  }

  loadConversations() {
    console.log('开始加载对话列表...');
    
    this.conversationService.getConversations().subscribe({
      next: (response) => {
        console.log('对话列表API响应:', response);
        
        // 确保数据格式正确
        let conversations: Conversation[] = [];
        
        if (response && Array.isArray(response.conversations)) {
          conversations = response.conversations;
        } else if (response && response.items && Array.isArray(response.items)) {
          conversations = response.items;
        } else if (Array.isArray(response)) {
          conversations = response;
        }
        
        console.log('解析后的对话列表:', conversations);
        
        // 🔧 关键修复：统一ID字段
        this.conversations = conversations.map((conv, index) => {
          // 确保对话有有效的ID字段
          const normalizedConv = this.normalizeConversationId(conv, index);
          console.log(`对话 ${index} ID处理:`, {
            原_id: conv._id,
            原id: conv.id,
            处理后id: normalizedConv.id
          });
          return normalizedConv;
        });
        
        console.log('处理后的对话列表:', this.conversations);
        
        // 默认选中第一个对话
        if (this.conversations.length > 0) {
          console.log('默认选中第一个对话:', this.conversations[0]);
          this.selectConversation(this.conversations[0]);
        } else {
          console.log('没有找到对话');
          this.selectedConversation = null;
          this.messages = [];
        }
      },
      error: (error) => {
        console.error('加载对话列表失败:', error);
        console.error('错误详情:', error.status, error.error);
        
        // 使用NotificationService显示错误提示
        this.notificationService.showError(
          '加载失败',
          '加载对话列表失败: ' + (error.error?.message || error.message || '未知错误')
        );
      }
    });
  }
  
  // 统一对话对象的ID字段
  private normalizeConversationId(conversation: any, index: number): Conversation {
    // 复制对话对象，避免修改原始数据
    const normalized = { ...conversation };
    
    // 优先使用id字段，如果没有则使用_id
    if (!normalized.id) {
      if (normalized._id) {
        normalized.id = normalized._id.toString();
      } else if (normalized.conversation_id) {
        normalized.id = normalized.conversation_id.toString();
      } else {
        // 如果没有任何ID字段，生成一个临时ID
        normalized.id = `temp-${index}-${Date.now()}`;
        normalized._id = normalized.id;
        console.warn('对话缺少ID字段，使用临时ID:', normalized.id);
      }
    } else if (normalized._id && !normalized._id.toString) {
      // 如果id存在但_id不存在，确保_id也存在
      normalized._id = normalized.id;
    }
    
    // 确保ID是字符串
    normalized.id = normalized.id.toString();
    if (normalized._id) {
      normalized._id = normalized._id.toString();
    }
    
    return normalized as Conversation;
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

  // 搜索用户
  searchUsers() {
    if (!this.searchUserKeyword.trim()) {
      this.searchResults = [];
      this.showSearchResults = false;
      return;
    }

    this.searchLoading = true;
    this.userService.searchUsers(this.searchUserKeyword, 10).subscribe({
      next: (users) => {
        this.searchResults = users;
        this.showSearchResults = users.length > 0;
        this.searchLoading = false;
      },
      error: (error) => {
        console.error('搜索用户失败:', error);
        this.searchResults = [];
        this.showSearchResults = false;
        this.searchLoading = false;
        this.notificationService.showError(
          '搜索用户失败',
          '无法搜索用户: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  // 搜索对话
  searchConversations() {
    if (!this.searchQuery.trim()) {
      // 如果搜索查询为空，重新加载所有对话
      this.loadConversations();
      return;
    }

    this.conversationService.searchConversations(this.searchQuery).subscribe({
      next: (response) => {
        this.conversations = response.items || [];
      },
      error: (error) => {
        console.error('搜索对话失败:', error);
        this.notificationService.showError(
          '搜索失败',
          '无法搜索对话: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  // 归档对话
  archiveConversation(conversationId: string): void {
    if (confirm('确定要归档这个对话吗？归档后将不会在列表中显示。')) {
      this.conversationService.archiveConversation(conversationId).subscribe({
        next: () => {
          // 从本地对话列表中移除归档的对话
          this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
          // 如果当前选中的对话被归档，清除选择
          if (this.selectedConversation?.id === conversationId) {
            this.selectedConversation = null;
            this.messages = [];
          }
          this.notificationService.showSuccess('归档成功', '对话已成功归档');
        },
        error: (error) => {
          console.error('归档对话失败:', error);
          this.notificationService.showError(
            '归档失败',
            '无法归档对话: ' + (error.error?.message || error.message)
          );
        }
      });
    }
  }

  hideSearchResults() {
    setTimeout(() => {
      this.showSearchResults = false;
    }, 200);
  }

  // 选择用户
  selectUser(user: User) {
    this.newConversationForm.userId = user.id;
    this.newConversationForm.customerName = user.name || user.nickname || user.username || '';
    this.newConversationForm.customerEmail = user.email || '';
    // 更新历史消息中的发送者信息
    this.newConversationForm.historyMessages.forEach(msg => {
      msg.sender_id = user.id;
      msg.sender_name = this.newConversationForm.customerName;
    });
    // 清除搜索结果
    this.searchResults = [];
    this.showSearchResults = false;
    this.searchUserKeyword = '';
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
    console.log('开始创建新对话...');
    
    if (!this.newConversationForm.customerName || !this.newConversationForm.userId) {
      this.notificationService.showError('创建失败', '客户名称和用户ID不能为空');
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
        created_at: msg.created_at ? new Date(msg.created_at).toISOString() : new Date().toISOString()
      }));

    // 如果没有历史消息，添加一条默认欢迎消息
    if (historyMessages.length === 0) {
      historyMessages.push({
        content: '您好！我是客服，有什么可以帮助您的吗？',
        sender_type: 'service',
        sender_id: 'system',
        sender_name: '客服助手',
        content_type: 'text',
        created_at: new Date().toISOString()
      });
    }

    console.log('创建对话请求数据:', {
      user_id: this.newConversationForm.userId,
      user_name: this.newConversationForm.customerName,
      messages: historyMessages
    });

    // 创建带历史记录的对话请求
    const request: CreateConversationWithHistoryRequest = {
      user_id: this.newConversationForm.userId,
      user_name: this.newConversationForm.customerName,
      messages: historyMessages
    };

    this.conversationService.createConversationWithHistory(request).subscribe({
      next: (conversation) => {
        console.log('创建对话成功:', conversation);
        
        // 确保对话有正确的ID字段
        if (conversation._id && !conversation.id) {
          conversation.id = conversation._id.toString();
        }
        
        // 添加到对话列表的开头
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
        
        // 显示成功提示
        this.notificationService.showSuccess(
          '创建成功',
          '新对话已创建并添加了默认消息'
        );
        
        // 重新加载对话列表确保数据同步
        setTimeout(() => {
          this.loadConversations();
        }, 1000);
      },
      error: (error) => {
        console.error('创建对话失败:', error);
        console.error('错误详情:', error.status, error.error);
        
        // 尝试使用简化的创建方式
        this.fallbackCreateConversation();
      }
    });
  }

  // 备用创建方式
  private fallbackCreateConversation(): void {
    console.log('尝试备用创建方式...');
    
    const simpleRequest = {
      user_id: this.newConversationForm.userId,
      user_name: this.newConversationForm.customerName,
      initial_message: '新对话已创建，请开始咨询。'
    };

    this.conversationService.createConversation(simpleRequest).subscribe({
      next: (conversation) => {
        console.log('备用创建成功:', conversation);
        
        // 确保对话有正确的ID字段
        if (conversation._id && !conversation.id) {
          conversation.id = conversation._id.toString();
        }
        
        // 添加到对话列表
        this.conversations.unshift(conversation);
        
        // 选择新创建的对话
        this.selectConversation(conversation);
        
        // 关闭对话框
        this.closeAddConversationDialog();
        
        this.notificationService.showSuccess(
          '创建成功',
          '新对话已创建（简化模式）'
        );
      },
      error: (error) => {
        console.error('备用创建也失败:', error);
        this.notificationService.showError(
          '创建失败',
          '无法创建对话，请检查网络和后端服务'
        );
      }
    });
  }

  loadMessages(conversationId: string) {
    console.log('开始加载消息，对话ID:', conversationId); 
    
    // 添加对话ID有效性检查 
    if (!conversationId || conversationId === 'undefined' || conversationId === 'null') { 
      console.error('加载消息失败: 无效的对话ID'); 
      this.notificationService.showError('加载失败', '无效的对话ID'); 
      return; 
    } 
    
    // 先清空当前消息 
    this.messages = []; 
    
    // 使用备用方法获取消息 
    this.tryLoadMessages(conversationId, 0); 
  }

  // 尝试不同的方法加载消息 
  private tryLoadMessages(conversationId: string, attempt: number): void { 
    console.log(`尝试加载消息 (尝试 ${attempt + 1})`); 
    
    // 方法1: 使用标准API 
    if (attempt === 0) { 
      this.conversationService.getConversationMessages(conversationId).subscribe({ 
        next: (messages: any[]) => { 
          console.log('方法1成功，获取到消息:', messages.length); 
          this.messages = messages || []; 
          this.scrollToBottom(); 
        }, 
        error: (error) => { 
          console.error('方法1失败，尝试方法2:', error.message); 
          this.tryLoadMessages(conversationId, 1); 
        } 
      }); 
    } 
    // 方法2: 直接调用HTTP API 
    else if (attempt === 1) { 
      this.directLoadMessages(conversationId).subscribe({ 
        next: (messages: any[]) => { 
          console.log('方法2成功，获取到消息:', messages.length); 
          this.messages = messages || []; 
          this.scrollToBottom(); 
        }, 
        error: (error) => { 
          console.error('方法2失败，尝试方法3:', error.message); 
          this.tryLoadMessages(conversationId, 2); 
        } 
      }); 
    } 
    // 方法3: 使用模拟数据 
    else { 
      console.log('使用模拟消息数据'); 
      this.useMockMessages(conversationId); 
    } 
  } 

  // 直接调用HTTP API 
  private directLoadMessages(conversationId: string): Observable<any[]> { 
    console.log('直接调用消息API，对话ID:', conversationId); 
    
    const token = localStorage.getItem('auth_token'); 
    const headers = new HttpHeaders({ 
      'Authorization': `Bearer ${token}` 
    }); 
    
    const apiUrls = [ 
      `http://localhost:5000/api/conversations/${conversationId}/messages`, 
      `http://localhost:5000/api/messages/conversation/${conversationId}`, 
      `http://localhost:5000/api/messages?conversation_id=${conversationId}` 
    ]; 
    
    // 创建一个可观察对象来尝试不同的URL 
    return new Observable(observer => { 
      let currentAttempt = 0; 
      
      const tryNextUrl = () => { 
        if (currentAttempt >= apiUrls.length) { 
          observer.error(new Error('所有API端点都失败')); 
          return; 
        } 
        
        const url = apiUrls[currentAttempt]; 
        console.log(`尝试URL [${currentAttempt}]: ${url}`); 
        
        this.http.get(url, { headers }).subscribe({ 
          next: (response: any) => { 
            console.log(`URL [${currentAttempt}] 响应:`, response); 
            
            // 提取消息数据 
            let messages = []; 
            if (Array.isArray(response)) { 
              messages = response; 
            } else if (response && Array.isArray(response.items)) { 
              messages = response.items; 
            } else if (response && Array.isArray(response.messages)) { 
              messages = response.messages; 
            } else if (response && Array.isArray(response.data)) { 
              messages = response.data; 
            } 
            
            console.log(`提取到消息: ${messages.length} 条`); 
            observer.next(messages); 
            observer.complete(); 
          }, 
          error: (error) => { 
            console.error(`URL [${currentAttempt}] 失败:`, error.status, error.message); 
            currentAttempt++; 
            setTimeout(tryNextUrl, 100); // 延迟100ms尝试下一个URL 
          } 
        }); 
      }; 
      
      tryNextUrl(); 
    }); 
  } 

  // 使用模拟消息数据 
  private useMockMessages(conversationId: string): void { 
    console.log('生成模拟消息，对话ID:', conversationId); 
    
    this.messages = [ 
      { 
        id: '1', 
        conversation_id: conversationId, 
        content: '你好，我想咨询一下产品信息', 
        sender_type: 'customer', 
        sender_name: '测试用户', 
        content_type: ContentType.TEXT, 
        created_at: new Date(Date.now() - 3600000).toISOString(), // 1小时前 
        status: MessageStatus.SENT,
        sender_id: '1',
        message_direction: MessageDirection.INCOMING
      }, 
      { 
        id: '2', 
        conversation_id: conversationId, 
        content: '您好！很高兴为您服务。请问您想了解哪款产品呢？', 
        sender_type: 'service', 
        sender_name: '客服', 
        content_type: ContentType.TEXT, 
        created_at: new Date(Date.now() - 3500000).toISOString(), // 约58分钟前 
        status: MessageStatus.SENT,
        sender_id: '2',
        message_direction: MessageDirection.OUTGOING
      }, 
      { 
        id: '3', 
        conversation_id: conversationId, 
        content: '我想了解一下最新的智能手机', 
        sender_type: 'customer', 
        sender_name: '测试用户', 
        content_type: ContentType.TEXT, 
        created_at: new Date(Date.now() - 3400000).toISOString(), // 约56分钟前 
        status: MessageStatus.SENT,
        sender_id: '1',
        message_direction: MessageDirection.INCOMING
      } 
    ]; 
    
    console.log('模拟消息生成完成，数量:', this.messages.length); 
    this.scrollToBottom(); 
    this.notificationService.showInfo('提示', '由于网络问题，正在使用模拟数据进行演示'); 
  }



  selectConversation(conversation: Conversation) {
    console.log('选择对话:', conversation);
    
    // 先标准化对话ID
    const normalizedConv = this.normalizeConversationId(conversation, 0);
    console.log('标准化后的对话:', normalizedConv);
    
    // 验证对话对象
    if (!normalizedConv) {
      console.error('选择对话失败: 对话对象为空');
      this.notificationService.showError('选择失败', '对话对象为空');
      return;
    }
    
    // 检查对话ID的有效性
    if (!normalizedConv.id) {
      console.error('选择对话失败: 对话ID为空', normalizedConv);
      this.notificationService.showError('选择失败', '对话ID无效');
      return;
    }
    
    // 检查ID格式
    if (normalizedConv.id === 'undefined' || normalizedConv.id === 'null' || normalizedConv.id === '') {
      console.error('选择对话失败: 对话ID格式无效', normalizedConv.id);
      this.notificationService.showError('选择失败', '对话ID格式无效');
      return;
    }
    
    console.log('有效对话ID:', normalizedConv.id);
    
    // 如果当前已经选择了一个对话，先离开该对话房间
    if (this.selectedConversation && this.selectedConversation.id) {
      this.conversationService.leaveConversation(this.selectedConversation.id);
    }
    
    this.selectedConversation = normalizedConv;
    
    console.log('加载对话消息:', normalizedConv.id);
    this.loadMessages(normalizedConv.id);
    
    // 加入新选择的对话房间
    this.conversationService.joinConversation(normalizedConv.id);
    
    // 标记为已读
    if (normalizedConv.unread_count > 0) {
      this.conversationService.markConversationAsRead(normalizedConv.id).subscribe();
      normalizedConv.unread_count = 0;
    }
    
    console.log('对话选择成功:', normalizedConv.id, normalizedConv.user_name);
  }
  
  ngOnDestroy(): void {
    // 组件销毁时离开所有对话房间
    if (this.selectedConversation) {
      this.conversationService.leaveConversation(this.selectedConversation.id);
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
    
    this.conversationService.closeConversation(this.selectedConversation.id).subscribe({
      next: (response) => {
        this.selectedConversation = response;
        this.notificationService.showSuccess('成功', '对话已关闭');
      },
      error: (error) => {
        console.error('关闭对话失败:', error);
        this.notificationService.showError(
          '失败',
          '关闭对话失败: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  // 恢复对话
  unarchiveConversation() {
    if (!this.selectedConversation) return;
    
    this.conversationService.unarchiveConversation(this.selectedConversation.id).subscribe({
      next: (response) => {
        this.selectedConversation = response;
        this.notificationService.showSuccess('成功', '对话已恢复');
        this.loadConversations(); // 重新加载对话列表
      },
      error: (error) => {
        console.error('恢复对话失败:', error);
        this.notificationService.showError(
          '失败',
          '恢复对话失败: ' + (error.error?.message || error.message)
        );
      }
    });
  }

  filterConversations() {
    const query = this.searchQuery.toLowerCase();
    return this.conversations.filter(c =>
      c.user_name.toLowerCase().includes(query) ||
      (c.last_message && c.last_message.toLowerCase().includes(query)) ||
      (c.customer_info?.phone && c.customer_info.phone.includes(query))
    );
  }

  // 删除对话
  deleteConversation(conversationId: string, event?: Event): void {
    if (event) {
      event.stopPropagation(); // 防止触发选择对话
    }
    
    if (!conversationId) {
      this.notificationService.showError('删除失败', '无效的对话ID');
      return;
    }
    
    console.log('请求删除对话:', conversationId);
    
    if (confirm('确定要删除这个对话吗？此操作不可恢复。')) {
      // 直接调用HTTP API删除对话
      const token = localStorage.getItem('auth_token');
      const headers = new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      });
      
      // 尝试不同的删除API端点
      const deleteUrls = [
        `${environment.apiUrl}/api/conversations/${conversationId}`,
        `${environment.apiUrl}/api/conversations/${conversationId}/delete`
      ];
      
      let deleteAttempt = 0;
      
      const tryDelete = () => {
        if (deleteAttempt >= deleteUrls.length) {
          this.notificationService.showError('删除失败', '无法连接到删除接口');
          return;
        }
        
        const url = deleteUrls[deleteAttempt];
        console.log(`尝试删除API [${deleteAttempt}]: ${url}`);
        
        this.http.delete(url, { headers }).subscribe({
          next: (response: any) => {
            console.log('删除成功:', response);
            
            // 从本地对话列表中移除
            this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
            
            // 如果当前选中的对话被删除，清除选择
            if (this.selectedConversation?.id === conversationId) {
              this.selectedConversation = null;
              this.messages = [];
            }
            
            this.notificationService.showSuccess('删除成功', '对话已成功删除');
          },
          error: (error) => {
            console.error(`删除API [${deleteAttempt}] 失败:`, error);
            
            if (error.status === 404) {
              console.log('API端点不存在，尝试下一个');
              deleteAttempt++;
              setTimeout(tryDelete, 100);
            } else if (error.status === 403) {
              this.notificationService.showError('权限不足', '您没有权限删除此对话');
            } else {
              // 如果API失败，至少从本地列表中移除
              this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
              if (this.selectedConversation?.id === conversationId) {
                this.selectedConversation = null;
                this.messages = [];
              }
              this.notificationService.showWarning('部分成功', '对话已从本地移除，但服务器删除可能失败');
            }
          }
        });
      };
      
      tryDelete();
    }
  }
}