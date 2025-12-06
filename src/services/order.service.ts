import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { Order, OrderListRequest, OrderListResponse, OrderDetailResponse, OrderStatus } from '../models/order.model';
import { STORAGE_KEYS } from '../shared/constants';

// 扩展OrderDetailResponse接口，确保包含订单商品信息
export interface ExtendedOrderDetailResponse extends OrderDetailResponse {
  // 继承OrderDetailResponse中的items: OrderItem[]，无需重新定义
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private baseUrl = `${environment.apiUrl}/api/orders`;

  constructor(private http: HttpClient) { }

  /**
   * 获取认证头信息
   */
  private getAuthHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /**
   * 获取订单列表
   * @param queryParams 查询参数
   * @returns 订单列表响应
   */
  getOrders(queryParams?: OrderListRequest): Observable<OrderListResponse> {
    let params = new HttpParams();
    
    // 安全地将查询参数转换为HttpParams
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, String(value));
        }
      });
    }
    
    return this.http.get<OrderListResponse>(this.baseUrl, {
      params,
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取订单详情
   * @param orderId 订单ID
   * @returns 订单详情
   */
  getOrderDetail(orderId: string): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(`${this.baseUrl}/${orderId}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('获取订单详情失败:', error);
        // 重新抛出错误，让上层服务处理
        throw error;
      })
    );
  }

  /**
   * 根据平台订单号获取订单
   * @param platformOrderId 平台订单号
   * @returns 订单详情
   */
  getOrderByPlatformId(platformOrderId: string): Observable<OrderDetailResponse> {
    return this.http.get<OrderDetailResponse>(`${this.baseUrl}/platform/${platformOrderId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取订单状态统计
   * @returns 各状态订单数量统计
   */
  getOrderStatistics(): Observable<{
    pending_payment: number;
    paid: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    refunded: number;
    total: number;
  }> {
    return this.http.get<{
      pending_payment: number;
      paid: number;
      processing: number;
      shipped: number;
      delivered: number;
      cancelled: number;
      refunded: number;
      total: number;
    }>(`${this.baseUrl}/statistics`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取订单支付信息
   * @param orderId 订单ID
   * @returns 支付信息
   */
  getOrderPaymentInfo(orderId: string): Observable<{
    order_id: string;
    total_amount: number;
    payment_methods: PaymentMethod[];
    expire_time: string;
  }> {
    return this.http.get<{
      order_id: string;
      total_amount: number;
      payment_methods: PaymentMethod[];
      expire_time: string;
    }>(`${this.baseUrl}/${orderId}/payment`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取物流追踪信息
   * @param orderId 订单ID
   * @returns 物流信息
   */
  getOrderTracking(orderId: string): Observable<{
    order_id: string;
    tracking_number: string;
    carrier: string;
    status: string;
    tracking_url: string;
    events: TrackingEvent[];
  }> {
    return this.http.get<{
      order_id: string;
      tracking_number: string;
      carrier: string;
      status: string;
      tracking_url: string;
      events: TrackingEvent[];
    }>(`${this.baseUrl}/${orderId}/tracking`, {
      headers: this.getAuthHeaders()
    });
  }
}

// 扩展模型
export interface PaymentMethod {
  id: string;
  name: string;
  type: 'online' | 'offline' | 'cod';
  icon_url?: string;
  supported_currencies?: string[];
}

export interface TrackingEvent {
  time: string;
  location: string;
  status: string;
  description: string;
}