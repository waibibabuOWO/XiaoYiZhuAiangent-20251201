import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GroupChatService } from '../../../services/group-chat.service';
import { AuthService } from '../../../services/auth.service';
import { GroupChat } from '../../../models/group-chat.model';
import { UserRole } from '../../../models/user.model';

@Component({
  selector: 'app-merchant-group-chats',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './merchant-group-chats.component.html',
  styleUrls: ['./merchant-group-chats.component.css']
})
export class MerchantGroupChatsComponent implements OnInit, OnDestroy {
  groupChats: GroupChat[] = [];
  loading: boolean = false;
  error: string | null = null;
  page: number = 1;
  limit: number = 20;
  total: number = 0;
  searchTerm: string = '';

  private subscriptions: Subscription = new Subscription();

  constructor(
    private groupChatService: GroupChatService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // 验证用户是否为商家
    const user = this.authService.getUser();
    if (!user || user.role !== UserRole.SHOP_OWNER) {
      this.router.navigate(['/']);
      return;
    }
    this.loadGroupChats();
  }

  loadGroupChats(): void {
    this.loading = true;
    this.error = null;

    this.subscriptions.add(
      this.groupChatService.getMerchantGroupChats(this.page, this.limit).subscribe(
        (response: any) => {
          this.groupChats = response.group_chats;
          this.total = response.total;
          this.loading = false;
        },
        (error: any) => {
          this.error = '加载群聊列表失败，请稍后重试';
          this.loading = false;
          console.error('Error loading group chats:', error);
        }
      )
    );
  }

  viewGroupChatDetails(groupChatId: string): void {
    this.router.navigate(['/merchant/group-chats', groupChatId]);
  }

  searchGroupChats(): void {
    this.page = 1;
    // 目前搜索功能仅支持前端过滤
    this.loadGroupChats();
  }

  get filteredGroupChats(): GroupChat[] {
    if (!this.searchTerm) return this.groupChats;
    
    const term = this.searchTerm.toLowerCase();
    return this.groupChats.filter(groupChat => 
      groupChat.name.toLowerCase().includes(term) ||
      groupChat.description?.toLowerCase().includes(term)
    );
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.loadGroupChats();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
