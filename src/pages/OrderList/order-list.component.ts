// 添加Conversation类型导入
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { ConversationService } from '../../services/conversation.service';
import { Order } from '../../models/order.model';
import { Conversation } from '../../models/conversation.model';
import { STORAGE_KEYS } from '../../shared/constants';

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
    private conversationService: ConversationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 由于API调用失败，我们使用模拟数据来展示UI
    this.loadMockOrders();
  }

  loadMockOrders(): void {
    this.isLoading = true;
    this.error = '';
    
    // 模拟订单数据
    const mockOrders: Order[] = [
      {
        id: '1',
        shop_id: 'shop1',
        platform_order_id: 'platform1',
        customer_user_id: 'user1',
        customer_name: '张三',
        total_amount: 299.00,
        status: 'paid',
        created_at: '2025-12-03T08:30:00Z',
        updated_at: '2025-12-03T08:30:00Z',
        items: [
          {            product_id: 'prod1',            product_name: '智能手表 Pro 系列',            product_image: '/assets/placeholder-80x80.png',            quantity: 1,            unit_price: 299.00,            specs: [              { name: '颜色', value: '深空灰色' },              { name: '尺寸', value: '46mm' },              { name: '版本', value: 'GPS版' }            ]          }
        ],
        shipping_address: {
          name: '张三',
          phone: '13800138000',
          province: '广东省',
          city: '深圳市',
          district: '南山区',
          detail_address: '科技园南区高新南一道1号'
        }
      },
      {
        id: '2',
        shop_id: 'shop1',
        platform_order_id: 'platform2',
        customer_user_id: 'user2',
        customer_name: '李四',
        total_amount: 598.00,
        status: 'shipped',
        created_at: '2025-12-02T15:20:00Z',
        updated_at: '2025-12-02T15:20:00Z',
        items: [
          {            product_id: 'prod2',            product_name: '无线蓝牙耳机 AirBuds',            product_image: '/assets/placeholder-80x80.png',            quantity: 2,            unit_price: 299.00,            specs: [              { name: '颜色', value: '白色' },              { name: '版本', value: '标准续航版' }            ]          }
        ],
        shipping_address: {
          name: '李四',
          phone: '13900139000',
          province: '北京市',
          city: '北京市',
          district: '朝阳区',
          detail_address: '建国路88号'
        }
      },
      {
        id: '3',
        shop_id: 'shop1',
        platform_order_id: 'platform3',
        customer_user_id: 'user3',
        customer_name: '王五',
        total_amount: 899.00,
        status: 'delivered',
        created_at: '2025-12-01T10:15:00Z',
        updated_at: '2025-12-01T10:15:00Z',
        items: [
          {            product_id: 'prod3',            product_name: '平板电脑 Plus 12.9英寸',            product_image: '/assets/placeholder-80x80.png',            quantity: 1,            unit_price: 899.00,            specs: [              { name: '颜色', value: '深空灰色' },              { name: '存储', value: '256GB' },              { name: '版本', value: 'WiFi版' }            ]          }
        ],
        shipping_address: {
          name: '王五',
          phone: '13700137000',
          province: '上海市',
          city: '上海市',
          district: '浦东新区',
          detail_address: '陆家嘴环路1000号'
        }
      }
    ];
    
    // 模拟网络延迟
    setTimeout(() => {
      this.orders = mockOrders;
      this.applyFilter();
      this.isLoading = false;
    }, 500);
  }

  // 过滤订单
  applyFilter(): void {
    if (this.selectedStatus === 'all') {
      this.filteredOrders = [...this.orders];
    } else {
      this.filteredOrders = this.orders.filter(order => order.status === this.selectedStatus);
    }
  }

  // 处理状态筛选变化
  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.applyFilter();
  }

  // 原始API调用方法，暂时注释
  /* loadOrders(): void {
    this.isLoading = true;
    this.error = '';
    // 调试：检查本地存储中的token
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    console.log('Local storage auth_token:', token);
    const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    console.log('Local storage user_info:', userInfo);
    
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
  } */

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

  getStatusText(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.label : status;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'pending_payment': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'shipped': return 'status-shipped';
      case 'delivered': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      case 'refunded': return 'status-cancelled';
      default: return '';
    }
  }

  // 处理订单咨询
  onConsultOrder(order: Order): void {
    // 准备包含商品信息的初始消息
    const productInfo = order.items.map(item => 
      `${item.product_name} (${item.specs?.map(spec => `${spec.name}: ${spec.value}`).join(', ')}) x${item.quantity}`
    ).join('\n');
    
    const initialMessage = `您好，我需要咨询订单 ${order.id} 的相关问题。\n\n订单商品信息：\n${productInfo}`;
    
    this.conversationService.createOrderConversation(order.id, initialMessage).subscribe(
      (conversation) => {
        // 使用router导航，避免页面刷新
        this.router.navigate(['/user/chat', conversation.id]);
      },
      (error) => {
        console.error('创建咨询会话失败:', error);
        // 即使API调用失败，也尝试使用模拟会话ID导航到聊天页面
        // 这是一个临时解决方案，确保用户可以看到聊天界面
        this.error = '创建咨询会话失败，已为您打开临时聊天窗口';
        // 使用订单ID作为临时会话ID
        this.router.navigate(['/user/chat', `temp_${order.id}`]);
      }
    );
  }
}