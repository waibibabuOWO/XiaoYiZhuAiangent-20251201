import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { LogService } from '../../../services/log.service';

@Component({
  selector: 'app-console-overview',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule],
  templateUrl: './console-overview.component.html',
  styleUrl: './console-overview.component.scss'
})
export class ConsoleOverviewComponent implements OnInit {
  latestLogs: any[] = [];
  loading = true;

  constructor(private logService: LogService) { }

  ngOnInit(): void {
    console.log('ConsoleOverviewComponent 初始化');
    // 获取最新的2条日志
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
  }
}
