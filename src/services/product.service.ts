import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from '../environments/environment';
import { AuthService } from './auth.service';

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

  constructor(private authService: AuthService) {
    // 设置axios默认配置
    axios.defaults.headers.common['Content-Type'] = 'application/json';
  }

  // 获取商品列表
  async getProducts(filters?: {
    category?: string;
    searchQuery?: string;
    page?: number;
    pageSize?: number;
  }): Promise<any> {
    try {
      const token = this.authService.getToken();
      const response = await axios.get(`${this.apiUrl}/products`, {
        params: filters || {},
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('获取商品列表失败:', error);
      throw error;
    }
  }

  // 获取单个商品详情
  async getProduct(productId: string): Promise<any> {
    try {
      const token = this.authService.getToken();
      const response = await axios.get(`${this.apiUrl}/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`获取商品 ${productId} 详情失败:`, error);
      throw error;
    }
  }

  // 根据平台ID获取商品
  async getProductByPlatformId(platformProductId: string): Promise<any> {
    try {
      const token = this.authService.getToken();
      // 后端API支持直接通过platform_product_id查找
      const response = await axios.get(`${this.apiUrl}/products/${platformProductId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`根据平台ID获取商品失败:`, error);
      throw error;
    }
  }

  // 搜索商品
  async searchProducts(query: string): Promise<any> {
    try {
      const token = this.authService.getToken();
      // 后端暂时不支持搜索接口，使用列表接口并在前端过滤
      const response = await axios.get(`${this.apiUrl}/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data.products.filter((product: Product) => 
        product.name.toLowerCase().includes(query.toLowerCase()) || 
        product.description.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error('搜索商品失败:', error);
      throw error;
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
  }): Promise<any> {
    try {
      const token = this.authService.getToken();
      const response = await axios.get(`${this.apiUrl}/orders`, {
        params: filters || {},
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('获取订单列表失败:', error);
      throw error;
    }
  }

  // 获取单个订单详情
  async getOrder(orderId: string): Promise<any> {
    try {
      const token = this.authService.getToken();
      const response = await axios.get(`${this.apiUrl}/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`获取订单 ${orderId} 详情失败:`, error);
      throw error;
    }
  }

  // 根据平台订单ID获取订单
  async getOrderByPlatformId(platformOrderId: string): Promise<any> {
    try {
      const token = this.authService.getToken();
      // 后端API支持直接通过platform_order_id查找
      const response = await axios.get(`${this.apiUrl}/orders/${platformOrderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error(`根据平台订单ID获取订单失败:`, error);
      throw error;
    }
  }


}