import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ChartConfiguration, ChartType, Chart } from 'chart.js';
import {
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController
} from 'chart.js';

// 注册Chart.js组件
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController
);
import { BaseChartDirective } from 'ng2-charts';

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string;
    borderWidth?: number;
  }>;
}

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatTabsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    BaseChartDirective
  ],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss'
})
export class AnalyticsComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  
  selectedTabIndex = 0;
  dateRange = 'week'; // 'day', 'week', 'month', 'quarter', 'year'
  customStartDate: Date = new Date();
  customEndDate: Date = new Date();

  // 统计概览数据
  summaryStats = {
    totalConversations: 128,
    newConversations: 24,
    avgResponseTime: 45, // 秒
    satisfactionRate: 92, // 百分比
    aiHandledRate: 78, // 百分比
    peakHours: [10, 14, 19] // 高峰时段
  };

  // 对话趋势图表配置
  conversationChartData: ChartConfiguration['data'] = {
    labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    datasets: [
      {
        label: '对话数量',
        data: [18, 25, 22, 30, 28, 12, 8],
        backgroundColor: 'rgba(102, 126, 234, 0.2)',
        borderColor: '#667eea',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#667eea',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#667eea',
        pointRadius: 5,
        pointHoverRadius: 8
      }
    ]
  };

  conversationChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#667eea',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  conversationChartType: ChartType = 'line';

  // 满意度分布图表配置
  satisfactionChartData: ChartConfiguration['data'] = {
    labels: ['非常满意', '满意', '一般', '不满意', '非常不满意'],
    datasets: [
      {
        label: '客户满意度',
        data: [45, 35, 15, 3, 2],
        backgroundColor: [
          '#4caf50',
          '#8bc34a',
          '#ffc107',
          '#ff9800',
          '#f44336'
        ],
        borderColor: '#fff',
        borderWidth: 2,
        hoverOffset: 10
      }
    ]
  };

  satisfactionChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#f5576c',
        borderWidth: 1
      }
    }
  };

  satisfactionChartType: ChartType = 'doughnut';

  ngOnInit() {
    this.initializeDateRange();
    this.loadAnalyticsData();
  }

  private initializeDateRange() {
    // 设置默认日期范围为过去7天
    const today = new Date();
    this.customEndDate = today;
    this.customStartDate = new Date();
    this.customStartDate.setDate(today.getDate() - 7);
  }

  private loadAnalyticsData() {
    // 这里应该从API获取数据，现在使用模拟数据
    console.log('加载分析数据...');
  }

  onDateRangeChange() {
    // 根据选择的时间范围更新数据
    console.log('日期范围变更:', this.dateRange);
    this.loadAnalyticsData();
  }

  onCustomDateRangeChange() {
    // 自定义日期范围变更
    console.log('自定义日期范围:', this.customStartDate, this.customEndDate);
    this.loadAnalyticsData();
  }

  exportReport() {
    // 导出报告功能
    console.log('导出报告');
  }

  // 获取高峰时段的可读文本
  getPeakHoursText(): string {
    return this.summaryStats.peakHours.map(h => `${h}点`).join('、');
  }

  // 格式化响应时间显示
  formatResponseTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds}秒`;
    } else {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分钟`;
    }
  }
}