import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatGridListModule } from '@angular/material/grid-list';
import { AuthService } from '../../services/auth.service';
import { ConversationService } from '../../services/conversation.service';
import { LogService } from '../../services/log.service';
import { RouterModule } from '@angular/router';
import { Conversation } from '../../models/conversation.model';

@Component({
  selector: 'app-console-overview',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatGridListModule,
    RouterModule
  ],
  templateUrl: './console-overview.component.html',
  styleUrl: './console-overview.component.scss'
})
export class ConsoleOverviewComponent implements OnInit {
  user: any;
  stats = {
    todayConversations: 0,
    pendingReplies: 0,
    newCustomersThisMonth: 0,
    avgResponseTime: '--'
  };
  
  logs: any[] = [];

  constructor(
    private authService: AuthService,
    private conversationService: ConversationService,
    private logService: LogService
  ) { }

  ngOnInit(): void {
    this.user = this.authService.getUser();
    this.loadStats();
    this.loadLatestLogs();
  }

  loadStats(): void {
    this.conversationService.getConversations({
      with_last_message: true
    }).subscribe(response => {
      if (response && response.items) {
          this.calculateStats(response.items);
      }
    });
  }

  loadLatestLogs(): void {
    this.logService.getLatestLogs().subscribe(
      (logs) => {
        this.logs = logs;
      },
      (error) => {
        console.error('Failed to load latest logs:', error);
      }
    );
  }

  calculateStats(conversations: Conversation[]): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    // 计算今日对话数
    this.stats.todayConversations = conversations.filter(conv => {
      const convDate = new Date(conv.created_at || conv.updated_at);
      return convDate >= today;
    }).length;

    // 计算待回复消息数
    this.stats.pendingReplies = conversations.filter(conv => {
      // 使用unread_count来计算待回复消息数
      return conv.unread_count > 0;
    }).length;

    // 计算本月新客户数
    const customerIds = new Set();
    conversations.forEach(conv => {
      if (conv.user_id) {
        const convDate = new Date(conv.created_at);
        if (convDate >= thisMonth) {
          customerIds.add(conv.user_id);
        }
      }
    });
    this.stats.newCustomersThisMonth = customerIds.size;

    // 平均响应时间暂时不实现，因为需要更复杂的计算
  }
}