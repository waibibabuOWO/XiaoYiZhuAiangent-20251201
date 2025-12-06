import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { STORAGE_KEYS } from '../shared/constants';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  private baseUrl = `${environment.apiUrl}/api`; // 添加/api前缀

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
   * 格式化日期
   * @param date 日期对象或日期字符串
   * @param format 格式化模板
   */
  formatDate(date: Date | string, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }

  /**
   * 格式化文件大小
   * @param bytes 字节数
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 生成唯一ID
   */
  generateUniqueId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * 防抖函数
   * @param func 要执行的函数
   * @param wait 等待时间（毫秒）
   */
  debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    
    return function(this: any, ...args: Parameters<T>) {
      const context = this;
      
      if (timeout) clearTimeout(timeout);
      
      timeout = setTimeout(() => {
        func.apply(context, args);
      }, wait);
    };
  }

  /**
   * 节流函数
   * @param func 要执行的函数
   * @param limit 时间限制（毫秒）
   */
  throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
    let inThrottle = false;
    
    return function(this: any, ...args: Parameters<T>) {
      const context = this;
      
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    };
  }

  /**
   * 深拷贝对象
   * @param obj 要拷贝的对象
   */
  deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    
    if (obj instanceof Date) {
      return new Date(obj.getTime()) as any;
    }
    
    if (obj instanceof Array) {
      const cloneArr: any[] = [];
      for (let i = 0; i < obj.length; i++) {
        cloneArr[i] = this.deepClone(obj[i]);
      }
      return cloneArr as any;
    }
    
    if (obj instanceof Object) {
      const cloneObj: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloneObj[key] = this.deepClone(obj[key]);
        }
      }
      return cloneObj as T;
    }
    
    return obj;
  }

  /**
   * 下载文件
   * @param url 文件URL
   * @param filename 文件名
   */
  downloadFile(url: string, filename?: string): void {
    const link = document.createElement('a');
    link.href = url;
    
    if (filename) {
      link.download = filename;
    }
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 上传文件
   * @param file 文件对象
   * @param params 上传参数
   */
  uploadFile(file: File, params?: {
    upload_url?: string;
    directory?: string;
    overwrite?: boolean;
    extra_data?: Record<string, any>;
  }): Observable<{
    id: string;
    name: string;
    url: string;
    file_size: number;
    file_type: string;
    upload_at: string;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (params?.directory) {
      formData.append('directory', params.directory);
    }
    
    if (params?.overwrite !== undefined) {
      formData.append('overwrite', String(params.overwrite));
    }
    
    if (params?.extra_data) {
      for (const [key, value] of Object.entries(params.extra_data)) {
        formData.append(key, String(value));
      }
    }
    
    const uploadUrl = params?.upload_url || `${this.baseUrl}/upload`;
    
    return this.http.post<{
      id: string;
      name: string;
      url: string;
      file_size: number;
      file_type: string;
      upload_at: string;
    }>(uploadUrl, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)}`,
        // 不设置Content-Type，让浏览器自动处理
      })
    });
  }

  /**
   * 批量上传文件
   * @param files 文件对象数组
   * @param params 上传参数
   */
  batchUploadFiles(files: File[], params?: {
    upload_url?: string;
    directory?: string;
    overwrite?: boolean;
    extra_data?: Record<string, any>;
  }): Observable<{
    success: Array<{
      id: string;
      name: string;
      url: string;
      file_size: number;
      file_type: string;
      upload_at: string;
    }>;
    failed: Array<{
      name: string;
      error: string;
    }>;
  }> {
    const formData = new FormData();
    
    files.forEach(file => {
      formData.append('files[]', file);
    });
    
    if (params?.directory) {
      formData.append('directory', params.directory);
    }
    
    if (params?.overwrite !== undefined) {
      formData.append('overwrite', String(params.overwrite));
    }
    
    if (params?.extra_data) {
      for (const [key, value] of Object.entries(params.extra_data)) {
        formData.append(key, String(value));
      }
    }
    
    const uploadUrl = params?.upload_url || `${this.baseUrl}/upload/batch`;
    
    return this.http.post<{
      success: Array<{
        id: string;
        name: string;
        url: string;
        file_size: number;
        file_type: string;
        upload_at: string;
      }>;
      failed: Array<{
        name: string;
        error: string;
      }>;
    }>(uploadUrl, formData, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)}`,
      })
    });
  }

  /**
   * 验证邮箱格式
   * @param email 邮箱地址
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * 验证手机号格式（中国大陆）
   * @param phone 手机号
   */
  isValidPhone(phone: string): boolean {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  /**
   * 获取文件扩展名
   * @param filename 文件名
   */
  getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  /**
   * 判断是否为图片文件
   * @param file 文件对象
   */
  isImageFile(file: File): boolean {
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
    return imageTypes.includes(file.type);
  }

  /**
   * 截取字符串
   * @param str 原始字符串
   * @param length 截取长度
   * @param suffix 后缀
   */
  truncateString(str: string, length: number, suffix: string = '...'): string {
    if (str.length <= length) {
      return str;
    }
    return str.substring(0, length - suffix.length) + suffix;
  }

  /**
   * 格式化数字（添加千分位分隔符）
   * @param num 数字
   */
  formatNumber(num: number): string {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /**
   * 计算两个日期之间的天数差
   * @param start 开始日期
   * @param end 结束日期
   */
  daysBetween(start: Date | string, end: Date | string): number {
    const d1 = typeof start === 'string' ? new Date(start) : start;
    const d2 = typeof end === 'string' ? new Date(end) : end;
    
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  /**
   * 获取当前时间戳（秒）
   */
  getTimestamp(): number {
    return Math.floor(Date.now() / 1000);
  }

  /**
   * 延迟函数
   * @param ms 延迟毫秒数
   */
  delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 随机生成颜色
   */
  generateRandomColor(): string {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

  /**
   * 复制文本到剪贴板
   * @param text 要复制的文本
   */
  copyToClipboard(text: string): Promise<boolean> {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    } else {
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = text;
      
      // 确保不会显示在屏幕上
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return Promise.resolve(successful);
      } catch (err) {
        document.body.removeChild(textArea);
        return Promise.resolve(false);
      }
    }
  }

  /**
   * 获取浏览器信息
   */
  getBrowserInfo(): {
    name: string;
    version: string;
    os: string;
  } {
    const ua = navigator.userAgent;
    let name = 'Unknown';
    let version = 'Unknown';
    let os = 'Unknown';

    // 检测操作系统
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac OS')) os = 'Mac OS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iOS')) os = 'iOS';

    // 检测浏览器
    if (ua.includes('Chrome') && !ua.includes('Edge')) {
      name = 'Chrome';
      const match = ua.match(/Chrome\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (ua.includes('Edge')) {
      name = 'Edge';
      const match = ua.match(/Edge\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
      name = 'Safari';
      const match = ua.match(/Version\/(\d+\.\d+)/);
      if (match) version = match[1];
    } else if (ua.includes('Firefox')) {
      name = 'Firefox';
      const match = ua.match(/Firefox\/(\d+\.\d+)/);
      if (match) version = match[1];
    }

    return { name, version, os };
  }
}