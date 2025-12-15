import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { environment } from '../../environments/environment';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { CategoryManagerComponent } from '../../components/CategoryManager/category-manager.component';
import { ConversationService } from '../../services/conversation.service';
import { Conversation, ConversationCategory } from '../../models/conversation.model';

@Component({
  selector: 'app-user-chat-history',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatListModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatBadgeModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    CategoryManagerComponent
  ],
  templateUrl: './user-chat-history.component.html',
  styleUrl: './user-chat-history.component.scss'
})
export class UserChatHistoryComponent implements OnInit {
  conversations: Conversation[] = [];
  categories: ConversationCategory[] = [];
  selectedCategory: string = 'all';
  searchTerm: string = '';
  isLoading: boolean = false;
  error: string | null = null;
  showCategoryManager: boolean = false;
  
  // 新增：时间范围筛选
  dateRange: { start: Date | null; end: Date | null } = { start: null, end: null };
  
  // 新增：排序选项
  sortBy: 'latest' | 'oldest' | 'unread' = 'latest';
  
  // 新增：分页
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // 新增：搜索范围选项
  searchScope: 'all' | 'message' | 'user' = 'all';
  
  // 新增：会话状态筛选
  selectedStatus: 'all' | 'active' | 'closed' | 'archived' | 'transferred' = 'all';
  
  // 新增：是否显示高级搜索
  showAdvancedSearch: boolean = false;
  
  // 新增：搜索相关状态
  isSearching: boolean = false;
  searchResults: Conversation[] = [];

  constructor(
    private conversationService: ConversationService,
    private dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('用户聊天历史组件初始化');
    
    // 检查用户登录状态
    const userInfo = localStorage.getItem('user_info');
    const token = localStorage.getItem('auth_token');
    
    console.log('用户信息:', userInfo);
    console.log('认证Token:', token ? '存在' : '不存在');
    
    if (userInfo) {
      try {
        const user = JSON.parse(userInfo);
        console.log('当前用户ID:', user.id);
        console.log('当前用户角色:', user.role);
      } catch (e) {
        console.error('解析用户信息失败:', e);
      }
    }
    
    this.loadConversations();
    this.loadCategories();
    
    // 处理URL参数
    this.handleUrlParams();
  }
  
  handleUrlParams() {
    // 获取当前URL的查询参数
    const urlTree = this.router.parseUrl(this.router.url);
    const queryParams = urlTree.queryParams;
    
    // 如果有search参数，自动执行搜索
    if (queryParams['search']) {
      this.searchTerm = queryParams['search'];
      this.onSearch();
    }
  }
  
  // 打开对话详情
  openConversation(conversationId: string) {
    console.log('点击对话，打开会话ID:', conversationId);
    this.router.navigate(['/user/chat', conversationId]);
  }

  loadConversations() {
    // 如果有搜索词，使用搜索API
    if (this.searchTerm.trim()) {
      this.searchConversations();
    } else {
      console.log('用户端：开始加载对话历史...');
      
      this.isLoading = true;
      this.error = null;
      this.isSearching = false;
      
      // ⚠️ 重要：不要传递 customer_user_id，让后端自动处理
      const params = {
        page: this.currentPage,
        page_size: this.itemsPerPage,
        with_last_message: true
        // ⚠️ 不要传递 customer_user_id 参数！
      };
      
      console.log('请求参数:', params);
      
      this.conversationService.getConversations(params)
        .subscribe({
          next: (response) => {
            console.log('用户端对话加载响应:', response);
            console.log('找到对话数量:', response.items?.length || 0);
            
            // 确保 this.conversations 始终是一个数组
            this.conversations = response.items || [];
            
            // 确保每个对话都有正确的ID字段
            this.conversations = this.conversations.map(conv => {
              if (conv._id && !conv.id) {
                conv.id = conv._id.toString();
              }
              return conv;
            });
            
            console.log('处理后的对话列表:', this.conversations);
            
            this.isLoading = false;
            
            // 如果没有对话，显示提示信息
            if (this.conversations.length === 0) {
              console.log('用户没有对话记录');
              this.error = '暂无聊天记录';
            }
          },
          error: (err) => {
            console.error('用户端加载会话失败:', err);
            console.error('错误状态:', err.status);
            console.error('错误信息:', err.message);
            console.error('错误详情:', err.error);
            
            this.error = '加载聊天历史失败，请检查网络连接';
            this.isLoading = false;
            this.conversations = [];
            
            // 尝试备用方法
            this.tryAlternativeLoad();
          }
        });
    }
  }
  
  // 备用加载方法
  private tryAlternativeLoad(): void {
    console.log('尝试备用加载方法...');
    
    // 方法1：直接调用API
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.error('用户未登录');
      this.error = '用户未登录，请先登录';
      return;
    }
    
    console.log('用户Token:', token.substring(0, 20) + '...');
    
    // 直接调用API测试
    fetch(`${environment.apiUrl}/api/conversations?page=1&page_size=20`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => {
      console.log('直接API调用状态:', response.status);
      return response.json();
    })
    .then(data => {
      console.log('直接API响应:', data);
      
      if (data.conversations && Array.isArray(data.conversations)) {
        this.conversations = data.conversations;
      } else if (data.items && Array.isArray(data.items)) {
        this.conversations = data.items;
      }
      
      // 确保ID字段正确
      this.conversations = this.conversations.map(conv => {
        if (conv._id && !conv.id) {
          conv.id = conv._id.toString();
        }
        return conv;
      });
      
      console.log('备用方法加载的对话:', this.conversations);
      
      if (this.conversations.length === 0) {
        this.error = '您还没有任何聊天记录';
      }
    })
    .catch(error => {
      console.error('备用方法也失败:', error);
      this.error = '无法加载数据，请刷新页面重试';
    });
  }

  searchConversations() {
    if (!this.searchTerm.trim()) {
      this.searchResults = [];
      this.isSearching = false;
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.isSearching = true;
    
    // 构建搜索参数，不包含customer_user_id，让后端基于当前登录用户自动查询
    const searchParams = {
      page: this.currentPage,
      page_size: this.itemsPerPage,
      include_messages: true
    };

    this.conversationService.searchConversations(this.searchTerm, searchParams)
      .subscribe({
        next: (data) => {
          // 确保searchResults始终是一个数组
          this.searchResults = data.items || [];
        },
        error: (err) => {
          console.error('搜索对话失败:', err);
          this.error = '搜索失败，请稍后重试';
          // 出错时确保searchResults是一个数组
          this.searchResults = [];
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  loadCategories() {
    this.conversationService.getCategories()
      .subscribe({
        next: (categories) => {
          this.categories = categories;
        },
        error: (err) => {
          console.error('加载分类失败:', err);
          // 使用模拟数据作为后备
          this.categories = [
            { id: '1', name: '产品咨询', color: '#3f51b5', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
            { id: '2', name: '订单问题', color: '#4caf50', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
            { id: '3', name: '售后服务', color: '#ff9800', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
          ];
        }
      });
  }

  openCategoryManager() {
    // 这里可以打开分类管理对话框
    // 暂时直接在页面上显示，后面可以改为对话框形式
  }

  handleCategoryCreated(category: ConversationCategory) {
    // 调用API创建分类
    this.conversationService.createCategory({
      name: category.name,
      color: category.color
    }).subscribe({
      next: (createdCategory) => {
        this.categories.push(createdCategory);
      },
      error: (err) => {
        console.error('创建分类失败:', err);
        // 如果API调用失败，仍然将分类添加到本地，以保证用户体验
        this.categories.push(category);
      }
    });
  }

  handleCategoryUpdated(updatedCategory: ConversationCategory) {
    // 调用API更新分类
    this.conversationService.updateCategory(updatedCategory.id, {
      name: updatedCategory.name,
      color: updatedCategory.color
    }).subscribe({
      next: (updatedCategoryFromApi) => {
        const index = this.categories.findIndex(cat => cat.id === updatedCategoryFromApi.id);
        if (index !== -1) {
          this.categories[index] = updatedCategoryFromApi;
        }
      },
      error: (err) => {
        console.error('更新分类失败:', err);
        // 如果API调用失败，仍然更新本地分类
        const index = this.categories.findIndex(cat => cat.id === updatedCategory.id);
        if (index !== -1) {
          this.categories[index] = updatedCategory;
        }
      }
    });
  }

  handleCategoryDeleted(categoryId: string) {
    // 调用API删除分类
    this.conversationService.deleteCategory(categoryId).subscribe({
      next: () => {
        // 删除本地分类
        this.categories = this.categories.filter(cat => cat.id !== categoryId);
        // 将使用该分类的会话的分类ID设置为null
        // 确保this.conversations是可迭代的
        if (Array.isArray(this.conversations)) {
          this.conversations.forEach(conv => {
            if (conv.category_id === categoryId) {
              conv.category_id = undefined;
              conv.category = undefined;
            }
          });
        }
      },
      error: (err) => {
        console.error('删除分类失败:', err);
        // 如果API调用失败，仍然删除本地分类
        this.categories = this.categories.filter(cat => cat.id !== categoryId);
      }
    });
  }

  // 筛选后的对话
  get filteredConversations() {
    // 根据是否搜索决定使用哪个数据集
    let baseData = this.isSearching ? [...this.searchResults] : [...this.conversations];
    let filtered = [...baseData];
    
    // 1. 按分类筛选
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(conv => conv.category_id === this.selectedCategory);
    }
    
    // 2. 按时间范围筛选
    if (this.dateRange.start) {
      filtered = filtered.filter(conv => {
        const convDate = new Date(conv.last_message_at || conv.created_at).getTime();
        const startDate = new Date(this.dateRange.start!).setHours(0, 0, 0, 0);
        return convDate >= startDate;
      });
    }
    
    if (this.dateRange.end) {
      filtered = filtered.filter(conv => {
        const convDate = new Date(conv.last_message_at || conv.created_at).getTime();
        const endDate = new Date(this.dateRange.end!).setHours(23, 59, 59, 999);
        return convDate <= endDate;
      });
    }
    
    // 3. 会话状态筛选
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(conv => conv.status === this.selectedStatus);
    }
    
    // 4. 按搜索词筛选（本地搜索作为API搜索的补充）
    if (this.searchTerm.trim() && !this.isSearching) {
      filtered = filtered.filter(conv => {
        const searchLower = this.searchTerm.toLowerCase();
        
        // 检查用户名称
        if (this.searchScope === 'all' || this.searchScope === 'user') {
          if (conv.user_name && conv.user_name.toLowerCase().includes(searchLower)) {
            return true;
          }
        }
        
        // 检查消息内容
        if (this.searchScope === 'all' || this.searchScope === 'message') {
          if (conv.last_message) {
            // 安全地获取消息内容
            let messageContent: string = '';
            if (typeof conv.last_message === 'string') {
              messageContent = conv.last_message;
            } else if (typeof conv.last_message === 'object' && conv.last_message !== null) {
              // 使用类型断言确保TypeScript不会报错
              const messageObj = conv.last_message as { content?: string };
              messageContent = messageObj.content || '';
            }
            
            if (messageContent && messageContent.toLowerCase().includes(searchLower)) {
              return true;
            }
          }
        }
        
        return false;
      });
    }
    
    // 4. 排序
    filtered = this.sortConversations(filtered);
    
    return filtered;
  }
  
  // 排序功能
  private sortConversations(conversations: Conversation[]): Conversation[] {
    switch (this.sortBy) {
      case 'oldest':
        return conversations.sort((a, b) => {
          const dateA = new Date(a.last_message_at || a.created_at).getTime();
          const dateB = new Date(b.last_message_at || b.created_at).getTime();
          return dateA - dateB;
        });
      case 'unread':
        return conversations.sort((a, b) => {
          // 未读对话排在前面
          if (a.unread_count && !b.unread_count) return -1;
          if (!a.unread_count && b.unread_count) return 1;
          // 都有或都没有未读消息时，按时间排序
          const dateA = new Date(a.last_message_at || a.created_at).getTime();
          const dateB = new Date(b.last_message_at || b.created_at).getTime();
          return dateB - dateA;
        });
      case 'latest':
      default:
        return conversations.sort((a, b) => {
          const dateA = new Date(a.last_message_at || a.created_at).getTime();
          const dateB = new Date(b.last_message_at || b.created_at).getTime();
          return dateB - dateA;
        });
    }
  }
  
  // 获取分页后的对话
  paginatedConversations() {
    const filtered = this.filteredConversations;
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  }
  
  // 总页数
  get totalPages() {
    const filtered = this.filteredConversations;
    return Math.ceil(filtered.length / this.itemsPerPage);
  }
  
  // 页码数组
  get pageNumbers() {
    const pages = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
  
  // 跳转到指定页码
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  
  // 重置筛选条件
  resetFilters() {
    this.selectedCategory = 'all';
    this.selectedStatus = 'all';
    this.searchTerm = '';
    this.dateRange = { start: null, end: null };
    this.sortBy = 'latest';
    this.searchScope = 'all';
    this.currentPage = 1;
    this.searchResults = [];
    this.isSearching = false;
    // 重置后重新加载对话
    this.loadConversations();
  }
  
  // 切换高级搜索显示
  toggleAdvancedSearch() {
    this.showAdvancedSearch = !this.showAdvancedSearch;
  }

  // 搜索事件处理
  onSearch() {
    if (this.searchTerm.trim()) {
      this.currentPage = 1; // 搜索时重置到第一页
      this.searchConversations();
    }
  }

  // 搜索输入框回车事件
  onSearchKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.onSearch();
    }
  }

  getCategoryById(id: string) {
    return this.categories.find(cat => cat.id === id);
  }

  formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN');
  }

  createNewConversation() {
    // 这里可以实现创建新会话的逻辑
    this.router.navigate(['/user/chat']);
  }
  
  // 格式化日期为YYYY-MM-DD
  formatDateForInput(date: Date | null): string {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  deleteConversation(conversationId: string) {
    // 实现删除对话的逻辑
    if (confirm('确定要删除这个对话吗？此操作不可恢复。')) {
      this.isLoading = true;
      this.conversationService.deleteConversation(conversationId)
        .subscribe({
          next: () => {
            // 从本地列表中移除
            this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
            // 同时从搜索结果中移除
            this.searchResults = this.searchResults.filter(conv => conv.id !== conversationId);
            this.isLoading = false;
            this.error = null;
            alert('对话删除成功');
          },
          error: (err) => {
            console.error('删除对话失败:', err);
            this.isLoading = false;
            this.error = '删除对话失败，请稍后重试';
            alert('删除对话失败，请稍后重试');
          }
        });
    }
  }

  shareConversation(conversationId: string) {
    // 实现分享对话的逻辑
    const shareUrl = `${window.location.origin}/user/chat/${conversationId}`;
    
    // 复制到剪贴板，处理浏览器兼容性
    if (navigator.clipboard && window.isSecureContext) {
      // 现代浏览器支持的安全复制方式
      navigator.clipboard.writeText(shareUrl)
        .then(() => {
          alert('分享链接已复制到剪贴板');
        })
        .catch((err) => {
          console.error('复制失败:', err);
          this.fallbackCopyTextToClipboard(shareUrl);
        });
    } else {
      // 回退方案
      this.fallbackCopyTextToClipboard(shareUrl);
    }
  }

  private fallbackCopyTextToClipboard(text: string) {
    // 创建临时文本区域
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // 设置样式避免影响页面
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.position = 'fixed';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        alert('分享链接已复制到剪贴板');
      } else {
        alert('复制失败，请手动复制链接: ' + text);
      }
    } catch (err) {
      console.error('Fallback: 无法复制文本:', err);
      alert('复制失败，请手动复制链接: ' + text);
    } finally {
      document.body.removeChild(textArea);
    }
  }

  viewDetails(conversationId: string) {
    // 实现查看对话详情的逻辑
    // 先标记该对话为已读
    this.markConversationAsRead(conversationId);
    // 跳转到对话页面
    this.router.navigate(['/user/chat', conversationId]);
  }

  private markConversationAsRead(conversationId: string) {
    // 标记对话为已读
    this.conversationService.markConversationAsRead(conversationId)
      .subscribe({
        next: () => {
          // 更新本地未读计数
          const conversation = this.conversations.find(conv => conv.id === conversationId);
          if (conversation) {
            conversation.unread_count = 0;
          }
          
          // 同时更新搜索结果中的未读计数
          const searchResult = this.searchResults.find(conv => conv.id === conversationId);
          if (searchResult) {
            searchResult.unread_count = 0;
          }
        },
        error: (err) => {
          console.error('标记已读失败:', err);
        }
      });
  }

  archiveConversation(conversationId: string) {
    // 实现归档对话的逻辑
    if (confirm('确定要归档这个对话吗？归档后可以在归档列表中查看。')) {
      this.isLoading = true;
      this.conversationService.archiveConversation(conversationId)
        .subscribe({
          next: () => {
            // 从本地列表中移除
            this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
            // 如果正在搜索，也从搜索结果中移除
            this.searchResults = this.searchResults.filter(conv => conv.id !== conversationId);
            this.isLoading = false;
            alert('对话归档成功');
          },
          error: (err) => {
            console.error('归档对话失败:', err);
            this.isLoading = false;
            this.error = '归档对话失败，请稍后重试';
            alert('归档对话失败，请稍后重试');
          }
        });
    }
  }
}
