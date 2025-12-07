import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

interface SettingOption {
  id: string;
  name: string;
  description: string;
  value: any;
  type: 'boolean' | 'string' | 'number' | 'select';
  options?: Array<{ value: any; label: string }>;
}

interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  role: string;
  status: string;
}

interface CreateUserForm {
  email: string;
  username: string;
  password: string;
  name: string;
  role: string;
}

interface CreateUserByIdForm {
  user_id: string;
  role: string;
}

interface AIPromptTemplates {
  name?: string;
  role?: string;
  welcome?: string;
  [key: string]: string | undefined;
}

interface AIConfig {
  id?: string;
  shop_id?: string;
  model_name?: string;
  temperature?: number;
  max_tokens?: number;
  prompt_templates: AIPromptTemplates;
  handoff_triggers?: any[];
  product_knowledge_base?: any;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatListModule,
    MatIconModule,
    MatDividerModule,
    MatTableModule,
    MatDialogModule
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent implements OnInit {
  selectedTabIndex = 0;
  users: User[] = [];
  isLoading = false;
  showAddUserDialog = false;
  showAddUserByIdDialog = false;
  createUserForm: CreateUserForm = {
    email: '',
    username: '',
    password: '',
    name: '',
    role: 'user'
  };
  createUserByIdForm: CreateUserByIdForm = {
    user_id: '',
    role: 'user'
  };
  
  // AI配置
  aiConfig: AIConfig = {
    model_name: 'gpt-3.5-turbo',
    temperature: 0.7,
    max_tokens: 500,
    prompt_templates: {
      name: '销售助手',
      role: '你是一位专业的销售助手，负责解答客户关于产品的问题，提供专业的销售建议，引导客户完成购买流程。',
      welcome: '您好！欢迎来到我们的店铺。我是您的专属销售助手，请问有什么可以帮助您的吗？'
    },
    handoff_triggers: [],
    product_knowledge_base: {},
    is_active: true
  };

  displayedColumns: string[] = ['name', 'email', 'username', 'role', 'status', 'actions'];

  constructor(private http: HttpClient, private dialog: MatDialog) {}

  ngOnInit(): void {
    // 检查用户是否为管理员角色
    const userInfo = localStorage.getItem('user_info');
    if (userInfo) {
      try {
        const user = JSON.parse(userInfo);
        // 只有管理员可以获取用户列表
        if (user.role === 'admin') {
          this.getUsers();
        }
      } catch (error) {
        console.error('解析用户信息失败:', error);
      }
    }
    
    // 加载AI配置
    this.getAIConfig();
  }

  // 获取认证头信息
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // 获取用户列表
  getUsers(): void {
    this.isLoading = true;
    this.http.get<any>(`${environment.apiUrl}/api/users`, {
      headers: this.getAuthHeaders()
    }).subscribe({
      next: (response) => {
        this.users = response.users;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('获取用户列表失败:', error);
        this.isLoading = false;
      }
    });
  }

  // 添加用户
  addUser(): void {
    this.http.post<any>(`${environment.apiUrl}/api/users`, this.createUserForm, {
      headers: this.getAuthHeaders()
    }).subscribe({
      next: () => {
        this.getUsers();
        this.closeAddUserDialog();
        alert('用户添加成功');
      },
      error: (error) => {
        console.error('添加用户失败:', error);
        alert('添加用户失败: ' + (error.error?.message || error.message));
      }
    });
  }
  
  // 通过用户ID添加用户
  addUserById(): void {
    this.http.post<any>(`${environment.apiUrl}/api/users/by-id`, this.createUserByIdForm, {
      headers: this.getAuthHeaders()
    }).subscribe({
      next: (response) => {
        this.getUsers();
        this.closeAddUserByIdDialog();
        alert(`用户创建成功！\n用户ID: ${response.user.id}\n默认密码: ${response.user.default_password}`);
      },
      error: (error) => {
        console.error('通过ID添加用户失败:', error);
        alert('添加用户失败: ' + (error.error?.message || error.message));
      }
    });
  }

  // 删除用户
  deleteUser(userId: string): void {
    if (confirm('确定要删除此用户吗？')) {
      this.http.delete<any>(`${environment.apiUrl}/api/users/${userId}`, {
        headers: this.getAuthHeaders()
      }).subscribe({
        next: () => {
          this.getUsers();
          alert('用户删除成功');
        },
        error: (error) => {
          console.error('删除用户失败:', error);
          alert('删除用户失败: ' + (error.error?.message || error.message));
        }
      });
    }
  }

  // 打开添加用户对话框
  openAddUserDialog(): void {
    this.showAddUserDialog = true;
    // 重置表单
    this.createUserForm = {
      email: '',
      username: '',
      password: '',
      name: '',
      role: 'user'
    };
  }

  // 关闭添加用户对话框
  closeAddUserDialog(): void {
    this.showAddUserDialog = false;
  }
  
  // 打开通过ID添加用户对话框
  openAddUserByIdDialog(): void {
    this.showAddUserByIdDialog = true;
    this.createUserByIdForm = {
      user_id: '',
      role: 'user'
    };
  }
  
  // 关闭通过ID添加用户对话框
  closeAddUserByIdDialog(): void {
    this.showAddUserByIdDialog = false;
  }

  // 系统设置选项
  systemSettings: SettingOption[] = [
    {
      id: 'enableRealTimeChat',
      name: '实时聊天',
      description: '启用WebSocket实时消息推送',
      value: true,
      type: 'boolean'
    },
    {
      id: 'autoAcceptConversations',
      name: '自动接受对话',
      description: '新对话自动分配给在线客服',
      value: false,
      type: 'boolean'
    },
    {
      id: 'maxConversationsPerAgent',
      name: '客服最大会话数',
      description: '单个客服同时处理的最大会话数',
      value: 5,
      type: 'number'
    },
    {
      id: 'defaultLanguage',
      name: '默认语言',
      description: '系统默认显示语言',
      value: 'zh-CN',
      type: 'select',
      options: [
        { value: 'zh-CN', label: '简体中文' },
        { value: 'en-US', label: 'English' },
        { value: 'ja-JP', label: '日本語' }
      ]
    },
    {
      id: 'sessionTimeout',
      name: '会话超时时间',
      description: '空闲会话自动结束的时间（分钟）',
      value: 30,
      type: 'number'
    }
  ];

  // 通知设置选项
  notificationSettings: SettingOption[] = [
    {
      id: 'notifyNewConversation',
      name: '新对话通知',
      description: '收到新对话时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notifyMessageReceived',
      name: '新消息通知',
      description: '收到新消息时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notifyTransferRequest',
      name: '转接请求通知',
      description: '收到转接请求时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notificationSound',
      name: '通知声音',
      description: '收到通知时播放声音',
      value: true,
      type: 'boolean'
    }
  ];

  // 保存设置
  saveSettings(settings: SettingOption[]) {
    console.log('保存设置:', settings);
    // 这里应该发送请求到服务器保存设置
    // 模拟保存成功
    alert('设置已保存！');
  }

  // 恢复默认设置
  restoreDefaults(settings: SettingOption[]) {
    if (confirm('确定要恢复默认设置吗？这将丢失所有自定义设置。')) {
      // 恢复默认值的逻辑
      console.log('恢复默认设置');
      alert('已恢复默认设置！');
    }
  }
  
  // 获取AI配置
  private getAIConfig(): void {
    this.http.get<any>(`${environment.apiUrl}/api/ai/config`, {
      headers: this.getAuthHeaders()
    }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.aiConfig = response.data;
          // 确保prompt_templates属性存在
          if (!this.aiConfig.prompt_templates) {
            this.aiConfig.prompt_templates = {
              name: '销售助手',
              role: '你是一位专业的销售助手，负责解答客户关于产品的问题，提供专业的销售建议，引导客户完成购买流程。',
              welcome: '您好！欢迎来到我们的店铺。我是您的专属销售助手，请问有什么可以帮助您的吗？'
            };
          }
        }
      },
      error: (error) => {
        console.error('获取AI配置失败:', error);
      }
    });
  }
  
  // 保存AI配置
  saveAIConfig(): void {
    this.http.put<any>(`${environment.apiUrl}/api/ai/config`, this.aiConfig, {
      headers: this.getAuthHeaders()
    }).subscribe({
      next: (response) => {
        if (response.success) {
          alert('AI配置已保存！');
        }
      },
      error: (error) => {
        console.error('保存AI配置失败:', error);
        alert('保存AI配置失败: ' + (error.error?.message || error.message));
      }
    });
  }

  // 获取当前选中的设置组
  getCurrentSettings(): SettingOption[] {
    switch (this.selectedTabIndex) {
      case 0:
        return this.systemSettings;
      case 1:
        return this.notificationSettings;
      default:
        return [];
    }
  }

  // 处理设置值变更
  onSettingChange(setting: SettingOption, event: any) {
    setting.value = event.target?.checked ?? event.target?.value ?? event;
  }
}