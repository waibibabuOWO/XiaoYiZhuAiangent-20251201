import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Department } from '../models/user.model';
import { STORAGE_KEYS } from '../shared/constants';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  private baseUrl = `${environment.apiUrl}/api/departments`; // 添加/api前缀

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
   * 获取部门列表
   * @param params 查询参数
   */
  getDepartments(params?: {
    page?: number;
    page_size?: number;
    keyword?: string;
    parent_id?: string;
    include_agents?: boolean;
  }): Observable<{ items: Department[]; total: number }> {
    return this.http.get<{ items: Department[]; total: number }>(this.baseUrl, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 获取部门详情
   * @param id 部门ID
   */
  getDepartmentDetail(id: string): Observable<Department> {
    return this.http.get<Department>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 创建部门
   * @param department 部门信息
   */
  createDepartment(department: {
    name: string;
    parent_id?: string;
    manager_id?: string;
  }): Observable<Department> {
    return this.http.post<Department>(this.baseUrl, department, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 更新部门
   * @param id 部门ID
   * @param department 部门信息
   */
  updateDepartment(id: string, department: {
    name?: string;
    parent_id?: string;
    manager_id?: string;
  }): Observable<Department> {
    return this.http.put<Department>(`${this.baseUrl}/${id}`, department, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 删除部门
   * @param id 部门ID
   */
  deleteDepartment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取部门树形结构
   */
  getDepartmentTree(): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.baseUrl}/tree`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取部门成员
   * @param id 部门ID
   * @param params 查询参数
   */
  getDepartmentAgents(id: string, params?: {
    page?: number;
    page_size?: number;
    keyword?: string;
    status?: string[];
  }): Observable<{ items: any[]; total: number }> {
    return this.http.get<{ items: any[]; total: number }>(`${this.baseUrl}/${id}/agents`, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 添加成员到部门
   * @param id 部门ID
   * @param agentIds 成员ID列表
   */
  addAgentsToDepartment(id: string, agentIds: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/agents`, { agent_ids: agentIds }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 从部门移除成员
   * @param id 部门ID
   * @param agentIds 成员ID列表
   */
  removeAgentsFromDepartment(id: string, agentIds: string[]): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/agents`, {
      headers: this.getAuthHeaders(),
      body: { agent_ids: agentIds }
    });
  }

  /**
   * 转移部门成员
   * @param fromDepartmentId 源部门ID
   * @param toDepartmentId 目标部门ID
   * @param agentIds 成员ID列表
   */
  transferAgents(fromDepartmentId: string, toDepartmentId: string, agentIds: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/agent-transfer`, {
      from_department_id: fromDepartmentId,
      to_department_id: toDepartmentId,
      agent_ids: agentIds
    }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 获取部门统计信息
   * @param id 部门ID
   * @param params 查询参数
   */
  getDepartmentStatistics(id: string, params?: {
    start_date?: string;
    end_date?: string;
  }): Observable<{
    agent_count: number;
    conversation_count: number;
    message_count: number;
    satisfaction_rate: number;
    avg_response_time: number;
    avg_resolution_time: number;
  }> {
    return this.http.get<{
      agent_count: number;
      conversation_count: number;
      message_count: number;
      satisfaction_rate: number;
      avg_response_time: number;
      avg_resolution_time: number;
    }>(`${this.baseUrl}/${id}/statistics`, {
      headers: this.getAuthHeaders(),
      params: params as HttpParams
    });
  }

  /**
   * 设置部门经理
   * @param id 部门ID
   * @param managerId 经理ID
   */
  setDepartmentManager(id: string, managerId: string | null): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/manager`, {
      manager_id: managerId
    }, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 批量创建部门
   * @param departments 部门列表
   */
  batchCreateDepartments(departments: Array<{
    name: string;
    parent_id?: string;
    manager_id?: string;
  }>): Observable<{ success: number; failed: number }> {
    return this.http.post<{ success: number; failed: number }>(`${this.baseUrl}/batch`, departments, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * 导入部门
   * @param file 文件对象
   */
  importDepartments(file: File): Observable<{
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
   * 导出部门
   */
  exportDepartments(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export`, {
      headers: this.getAuthHeaders(),
      responseType: 'blob'
    });
  }
}