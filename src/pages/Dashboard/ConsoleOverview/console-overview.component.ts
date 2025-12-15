import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { LogService } from '../../../services/log.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-console-overview',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule, MatIconModule],
  templateUrl: './console-overview.component.html',
  styleUrl: './console-overview.component.scss'
})
export class ConsoleOverviewComponent implements OnInit {
  latestLogs: any[] = [];
  loading = true;
  username: string | null = null;
  stats = {
    totalConversations: 0,
    pendingConversations: 0,
    totalCustomers: 0,
    averageResponseTime: 0
  };

  constructor(private logService: LogService, private authService: AuthService) { }

  ngOnInit(): void {
    console.log('ConsoleOverviewComponent 初始化');
    
    // 获取用户信息
    this.username = this.authService.currentUserValue?.username || '管理员';
    
    // 获取最新日志
    this.logService.getLatestLogs().subscribe({
      next: (logs) => {
        console.log('获取日志成功:', logs);
        this.latestLogs = logs;
        this.loading = false;
      },
      error: (error) => {
        console.error('获取日志失败:', error);
        this.loading = false;
      }
    });
    
    // 模拟统计数据
    this.loadMockStats();
  }
  
  // 获取日志图标
  getLogIcon(action: string | undefined): string {
    if (!action) return 'info';
    
    const actionIcons: { [key: string]: string } = {
      'login': 'login',
      'logout': 'logout',
      'create': 'add',
      'update': 'edit',
      'delete': 'delete',
      'archive': 'archive',
      'restore': 'restore',
      'view': 'visibility'
    };
    
    return actionIcons[action.toLowerCase()] || 'info';
  }
  
  // 加载模拟统计数据
  private loadMockStats(): void {
    // 这里可以替换为真实的API调用
    this.stats = {
      totalConversations: 125,
      pendingConversations: 8,
      totalCustomers: 342,
      averageResponseTime: 15
    };
  }
}
