import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from '../environments/environment';

interface Product {
  id: string;
  shop_id: string;
  platform_product_id: string;
  name: string;
  description: string;
  price: number;
  original_price: number;
  stock: number;
  images: string[];
  category: string;
  tags: string[];
  specs: any;
  is_active: boolean;
  last_synced_at: string;
  created_at: string;
  updated_at: string;
}

interface Order {
  id: string;
  shop_id: string;
  platform_order_id: string;
  customer_user_id: string;
  customer_name: string;
  total_amount: number;
  status: string;
  items: any[];
  shipping_address: any;
  created_at: string;
  updated_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = environment.apiUrl;

  constructor() {
    // 设置axios默认配置
    axios.defaults.headers.common['Content-Type'] = 'application/json';
  }

  // 获取商品列表
  async getProducts(filters?: {
    category?: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
  }): Promise<Product[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/products`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取商品列表失败:', error);
      // 返回模拟数据
      return this.getMockProducts(filters);
    }
  }

  // 获取单个商品详情
  async getProduct(productId: string): Promise<Product> {
    try {
      const response = await axios.get(`${this.apiUrl}/products/${productId}`);
      return response.data;
    } catch (error) {
      console.error(`获取商品 ${productId} 详情失败:`, error);
      // 返回模拟数据
      return this.getMockProduct(productId);
    }
  }

  // 根据平台ID获取商品
  async getProductByPlatformId(platformProductId: string): Promise<Product> {
    try {
      const response = await axios.get(`${this.apiUrl}/products/platform/${platformProductId}`);
      return response.data;
    } catch (error) {
      console.error(`根据平台ID获取商品失败:`, error);
      // 返回模拟数据
      return this.getMockProduct(platformProductId);
    }
  }

  // 搜索商品
  async searchProducts(query: string): Promise<Product[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/products/search`, {
        params: { query }
      });
      return response.data;
    } catch (error) {
      console.error('搜索商品失败:', error);
      // 返回模拟数据
      return this.getMockProducts({ searchQuery: query });
    }
  }

  // 获取订单列表
  async getOrders(filters?: {
    customerId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<Order[]> {
    try {
      const response = await axios.get(`${this.apiUrl}/orders`, {
        params: filters || {}
      });
      return response.data;
    } catch (error) {
      console.error('获取订单列表失败:', error);
      // 返回模拟数据
      return this.getMockOrders(filters);
    }
  }

  // 获取单个订单详情
  async getOrder(orderId: string): Promise<Order> {
    try {
      const response = await axios.get(`${this.apiUrl}/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error(`获取订单 ${orderId} 详情失败:`, error);
      // 返回模拟数据
      return this.getMockOrder(orderId);
    }
  }

  // 根据平台订单ID获取订单
  async getOrderByPlatformId(platformOrderId: string): Promise<Order> {
    try {
      const response = await axios.get(`${this.apiUrl}/orders/platform/${platformOrderId}`);
      return response.data;
    } catch (error) {
      console.error(`根据平台订单ID获取订单失败:`, error);
      // 返回模拟数据
      return this.getMockOrder(platformOrderId);
    }
  }

  // 模拟数据方法
  private getMockProducts(filters?: any): Product[] {
    const mockProducts: Product[] = [
      {
        id: 'prod-001',
        shop_id: 'shop-001',
        platform_product_id: 'P001',
        name: '智能手表 Pro',
        description: '多功能智能手表，支持心率监测、GPS定位等功能',
        price: 1299,
        original_price: 1599,
        stock: 150,
        images: ['https://example.com/watch1.jpg', 'https://example.com/watch2.jpg'],
        category: '电子产品',
        tags: ['智能穿戴', '手表', '健康监测'],
        specs: { color: '黑色', size: '42mm' },
        is_active: true,
        last_synced_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prod-002',
        shop_id: 'shop-001',
        platform_product_id: 'P002',
        name: '无线蓝牙耳机',
        description: '主动降噪，持久续航，舒适佩戴',
        price: 799,
        original_price: 999,
        stock: 200,
        images: ['https://example.com/earphone1.jpg', 'https://example.com/earphone2.jpg'],
        category: '电子产品',
        tags: ['耳机', '无线', '降噪'],
        specs: { color: '白色', version: '2023款' },
        is_active: true,
        last_synced_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prod-003',
        shop_id: 'shop-001',
        platform_product_id: 'P003',
        name: '轻薄笔记本电脑',
        description: '高性能处理器，16GB内存，512GB SSD',
        price: 5999,
        original_price: 6999,
        stock: 50,
        images: ['https://example.com/laptop1.jpg', 'https://example.com/laptop2.jpg'],
        category: '电子产品',
        tags: ['笔记本', '轻薄', '高性能'],
        specs: { cpu: 'i7', ram: '16GB', storage: '512GB SSD' },
        is_active: true,
        last_synced_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    // 根据筛选条件过滤
    if (filters?.category) {
      return mockProducts.filter(p => p.category === filters.category);
    }
    if (filters?.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return mockProducts.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    return mockProducts;
  }

  private getMockProduct(productId: string): Product {
    return this.getMockProducts().find(p => p.id === productId || p.platform_product_id === productId) || 
      this.getMockProducts()[0];
  }

  private getMockOrders(filters?: any): Order[] {
    const mockOrders: Order[] = [
      {
        id: 'order-001',
        shop_id: 'shop-001',
        platform_order_id: 'O123456',
        customer_user_id: 'cust-001',
        customer_name: '张三',
        total_amount: 1299,
        status: '已完成',
        items: [
          { product_id: 'prod-001', quantity: 1, price: 1299 }
        ],
        shipping_address: {
          name: '张三',
          phone: '13800138000',
          province: '北京市',
          city: '北京市',
          district: '朝阳区',
          detail: '某某街道某某小区1号楼101室'
        },
        created_at: '2023-05-15T10:30:00Z',
        updated_at: '2023-05-15T14:20:00Z'
      },
      {
        id: 'order-002',
        shop_id: 'shop-001',
        platform_order_id: 'O123457',
        customer_user_id: 'cust-002',
        customer_name: '李四',
        total_amount: 6798,
        status: '已发货',
        items: [
          { product_id: 'prod-002', quantity: 1, price: 799 },
          { product_id: 'prod-003', quantity: 1, price: 5999 }
        ],
        shipping_address: {
          name: '李四',
          phone: '13900139000',
          province: '上海市',
          city: '上海市',
          district: '浦东新区',
          detail: '某某路某某大厦25楼'
        },
        created_at: '2023-05-16T09:15:00Z',
        updated_at: '2023-05-16T11:30:00Z'
      }
    ];

    // 根据筛选条件过滤
    if (filters?.customerId) {
      return mockOrders.filter(o => o.customer_user_id === filters.customerId);
    }
    if (filters?.status) {
      return mockOrders.filter(o => o.status === filters.status);
    }

    return mockOrders;
  }

  private getMockOrder(orderId: string): Order {
    return this.getMockOrders().find(o => o.id === orderId || o.platform_order_id === orderId) || 
      this.getMockOrders()[0];
  }
}