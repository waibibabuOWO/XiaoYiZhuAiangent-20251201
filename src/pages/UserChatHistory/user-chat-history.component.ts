import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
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
  
  // 新增：是否显示高级搜索
  showAdvancedSearch: boolean = false;

  constructor(
    private conversationService: ConversationService,
    private dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadConversations();
    this.loadCategories();
  }

  loadConversations() {
    this.isLoading = true;
    this.error = null;
    
    this.conversationService.getConversations()
      .subscribe({
        next: (response) => {
          this.conversations = response.conversations;
          this.isLoading = false;
        },
        error: (err) => {
          this.error = '加载聊天历史失败';
          this.isLoading = false;
          console.error('加载会话失败:', err);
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
        this.conversations.forEach(conv => {
          if (conv.category_id === categoryId) {
            conv.category_id = undefined;
            conv.category = undefined;
          }
        });
      },
      error: (err) => {
        console.error('删除分类失败:', err);
        // 如果API调用失败，仍然删除本地分类
        this.categories = this.categories.filter(cat => cat.id !== categoryId);
      }
    });
  }

  filteredConversations() {
    let filtered = [...this.conversations];
    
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
    
    // 3. 按搜索词筛选
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(conv => {
        const messageMatch = conv.last_message?.toLowerCase().includes(term);
        const userMatch = conv.user_name.toLowerCase().includes(term);
        
        if (this.searchScope === 'all') {
          return messageMatch || userMatch;
        } else if (this.searchScope === 'message') {
          return messageMatch;
        } else {
          return userMatch;
        }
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
    const filtered = this.filteredConversations();
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  }
  
  // 总页数
  get totalPages() {
    const filtered = this.filteredConversations();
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
    this.searchTerm = '';
    this.dateRange = { start: null, end: null };
    this.sortBy = 'latest';
    this.searchScope = 'all';
    this.currentPage = 1;
  }
  
  // 切换高级搜索显示
  toggleAdvancedSearch() {
    this.showAdvancedSearch = !this.showAdvancedSearch;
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
      this.conversationService.deleteConversation(conversationId)
        .subscribe({
          next: () => {
            // 从本地列表中移除
            this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
          },
          error: (err) => {
            console.error('删除对话失败:', err);
            // 可以添加错误提示
          }
        });
    }
  }

  shareConversation(conversationId: string) {
    // 实现分享对话的逻辑
    const shareUrl = `${window.location.origin}/user/chat/${conversationId}`;
    // 复制到剪贴板
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        // 可以添加成功提示
        console.log('分享链接已复制到剪贴板');
      })
      .catch((err) => {
        console.error('复制失败:', err);
      });
  }

  viewDetails(conversationId: string) {
    // 实现查看对话详情的逻辑
    // 这里简单地跳转到对话页面
    this.router.navigate(['/user/chat', conversationId]);
  }
}
