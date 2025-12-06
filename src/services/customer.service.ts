import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  Customer,
  CustomerFilter,
  CustomerListResponse,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerDetailResponse,
  CustomerContact,
  CustomerTag,
  CustomerStatistics,
  InteractionRecord,
  InteractionType
} from '../models/customer.model';
import { STORAGE_KEYS } from '../shared/constants';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private baseUrl = `${environment.apiUrl}/api/customers`; // 添加/api前缀

  constructor(private http: HttpClient) { }

  /**
   * 获取认证头信息
   */
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * 获取客户列表
   * @param params 查询参数
   */
  getCustomers(params?: {
    page?: number;
    page_size?: number;
    keyword?: string;
    source?: string[];
    level?: string[];
    status?: string[];
    tags?: string[];
    start_date?: string;
    end_date?: string;
    department_id?: string;
    agent_id?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
  }): Observable<CustomerListResponse> {
    return this.http.get<CustomerListResponse>(this.baseUrl, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 获取客户详情
   * @param id 客户ID
   */
  getCustomerDetail(id: string): Observable<CustomerDetailResponse> {
    return this.http.get<CustomerDetailResponse>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 创建客户
   * @param customer 客户信息
   */
  createCustomer(customer: CreateCustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(this.baseUrl, customer, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 更新客户信息
   * @param id 客户ID
   * @param customer 客户信息
   */
  updateCustomer(id: string, customer: UpdateCustomerRequest): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/${id}`, customer, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 删除客户
   * @param id 客户ID
   */
  deleteCustomer(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 批量删除客户
   * @param ids 客户ID列表
   */
  batchDeleteCustomers(ids: string[]): Observable<{ success: number; failed: number }> {
    return this.http.post<{ success: number; failed: number }>(`${this.baseUrl}/batch-delete`, { ids }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 添加客户联系方式
   * @param id 客户ID
   * @param contact 联系方式
   */
  addCustomerContact(id: string, contact: {
    contact_type: string;
    contact_value: string;
    is_primary?: boolean;
  }): Observable<CustomerContact> {
    return this.http.post<CustomerContact>(`${this.baseUrl}/${id}/contacts`, contact, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 更新客户联系方式
   * @param id 客户ID
   * @param contactId 联系方式ID
   * @param contact 联系方式
   */
  updateCustomerContact(id: string, contactId: string, contact: {
    contact_type?: string;
    contact_value?: string;
    is_primary?: boolean;
  }): Observable<CustomerContact> {
    return this.http.put<CustomerContact>(`${this.baseUrl}/${id}/contacts/${contactId}`, contact, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 删除客户联系方式
   * @param id 客户ID
   * @param contactId 联系方式ID
   */
  deleteCustomerContact(id: string, contactId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/contacts/${contactId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 添加客户标签
   * @param id 客户ID
   * @param tags 标签列表
   */
  addCustomerTags(id: string, tags: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/tags`, { tags }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 移除客户标签
   * @param id 客户ID
   * @param tags 标签列表
   */
  removeCustomerTags(id: string, tags: string[]): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/tags`, {
      headers: this.getAuthHeaders(),
      body: { tags }
    });
  }

  /**
   * 获取客户标签列表
   */
  getCustomerTags(): Observable<CustomerTag[]> {
    return this.http.get<CustomerTag[]>('/api/customer-tags', {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 创建客户标签
   * @param tag 标签信息
   */
  createCustomerTag(tag: { name: string; color?: string }): Observable<CustomerTag> {
    return this.http.post<CustomerTag>('/api/customer-tags', tag, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 更新客户标签
   * @param id 标签ID
   * @param tag 标签信息
   */
  updateCustomerTag(id: string, tag: { name?: string; color?: string }): Observable<CustomerTag> {
    return this.http.put<CustomerTag>(`/api/customer-tags/${id}`, tag, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 删除客户标签
   * @param id 标签ID
   */
  deleteCustomerTag(id: string): Observable<void> {
    return this.http.delete<void>(`/api/customer-tags/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 添加客户互动记录
   * @param id 客户ID
   * @param record 互动记录
   */
  addInteractionRecord(id: string, record: {
    type: InteractionType;
    content: string;
  }): Observable<InteractionRecord> {
    return this.http.post<InteractionRecord>(`${this.baseUrl}/${id}/interactions`, record, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取客户互动记录
   * @param id 客户ID
   * @param params 查询参数
   */
  getInteractionRecords(id: string, params?: {
    page?: number;
    page_size?: number;
    type?: InteractionType[];
    start_date?: string;
    end_date?: string;
  }): Observable<{ items: InteractionRecord[]; total: number }> {
    return this.http.get<{ items: InteractionRecord[]; total: number }>(`${this.baseUrl}/${id}/interactions`, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 获取客户统计信息
   * @param params 查询参数
   */
  getCustomerStatistics(params?: {
    start_date?: string;
    end_date?: string;
    department_id?: string;
    agent_id?: string;
  }): Observable<CustomerStatistics> {
    return this.http.get<CustomerStatistics>('/api/customer-statistics', {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 更新客户状态
   * @param id 客户ID
   * @param status 状态
   */
  updateCustomerStatus(id: string, status: string): Observable<Customer> {
    return this.http.patch<Customer>(`${this.baseUrl}/${id}/status`, { status }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 搜索客户
   * @param keyword 关键词
   * @param limit 限制数量
   */
  searchCustomers(keyword: string, limit?: number): Observable<Customer[]> {
    let params = new HttpParams();
    params = params.set('keyword', keyword);
    if (limit !== undefined) {
      params = params.set('limit', limit.toString());
    }
    return this.http.get<Customer[]>('/api/customers/search', {
      headers: this.getAuthHeaders(),
      params
    });
  }

  /**
   * 导入客户
   * @param file 文件对象
   */
  importCustomers(file: File): Observable<{
    success: number;
    failed: number;
    errors?: Array<{ line: number; error: string }>;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<{
      success: number;
      failed: number;
      errors?: Array<{ line: number; error: string }>;
    }>(`${this.baseUrl}/import`, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)}`
      })
    });
  }

  /**
   * 导出客户
   * @param params 筛选参数
   */
  exportCustomers(params?: CustomerFilter): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export`, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams,
      responseType: 'blob'
    });
  }

  /**
   * 合并客户
   * @param primaryId 主要客户ID
   * @param secondaryIds 次要客户ID列表
   */
  mergeCustomers(primaryId: string, secondaryIds: string[]): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/merge`, {
      primary_id: primaryId,
      secondary_ids: secondaryIds
    }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取客户最近活动
   * @param id 客户ID
   * @param limit 限制数量
   */
  getCustomerRecentActivities(id: string, limit?: number): Observable<Array<{
    id: string;
    type: string;
    title: string;
    content: string;
    created_at: string;
    created_by?: string;
  }>> {
    let params = new HttpParams();
    if (limit !== undefined) {
      params = params.set('limit', limit.toString());
    }
    return this.http.get<Array<{
      id: string;
      type: string;
      title: string;
      content: string;
      created_at: string;
      created_by?: string;
    }>>(`${this.baseUrl}/${id}/activities`, {
      headers: this.getAuthHeaders(),
      params
    });
  }
}