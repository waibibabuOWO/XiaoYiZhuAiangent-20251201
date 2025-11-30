// 添加Conversation类型导入
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { ConversationService } from '../../services/conversation.service';
import { Order } from '../../models/order.model';
import { Conversation } from '../../models/conversation.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss'
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedStatus: string = 'all';
  statusOptions: { value: string; label: string }[] = [
    { value: 'all', label: '全部订单' },
    { value: 'pending_payment', label: '待付款' },
    { value: 'paid', label: '已付款' },
    { value: 'processing', label: '处理中' },
    { value: 'shipped', label: '已发货' },
    { value: 'delivered', label: '已完成' },
    { value: 'cancelled', label: '已取消' },
    { value: 'refunded', label: '已退款' }
  ];
  isLoading: boolean = true;
  error: string = '';

  constructor(
    private orderService: OrderService,
    private conversationService: ConversationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = '';
    this.orderService.getOrders().subscribe({
      next: (response) => {
        this.orders = response.orders || [];
        this.applyFilter();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Failed to load orders:', err);
        // 检查是否是404或空数据情况
        if (err.status === 404 || err.status === 200) {
          this.orders = [];
          this.applyFilter();
          this.error = '';
        } else {
          this.error = '加载订单失败';
        }
        this.isLoading = false;
      }
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.selectedStatus === 'all') {
      this.filteredOrders = [...this.orders];
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === this.selectedStatus);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }

  getOrderItemsSummary(order: Order): string {
    if (!order.items || order.items.length === 0) return '';
    
    const itemNames = order.items.slice(0, 2).map(item => item.product_name);
    const remaining = Math.max(0, order.items.length - 2);
    
    let summary = itemNames.join('、');
    if (remaining > 0) {
      summary += ` 等${remaining}件商品`;
    }
    
    return summary;
  }

  onConsultOrder(order: Order): void {
    // 第二个参数设置为undefined或省略
    this.conversationService.createOrderConversation(order.id, undefined).subscribe({
      next: (conversation: Conversation) => {
        // 导航到聊天页面，从Conversation对象中获取id
        window.location.href = `/chat/${conversation.id}`;
      },
      error: (err: any) => {
        console.error('Failed to create conversation:', err);
        // 处理错误
      }
    });
  }

  getStatusText(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.label : status;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'shipped': return 'status-shipped';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  }
}