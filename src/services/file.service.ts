import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FileService {
  private baseUrl = `${environment.apiUrl}/api/v1/files`;

  constructor(private http: HttpClient) { }

  /**
   * 上传文件
   * @param file 要上传的文件
   * @param type 文件类型，如'image', 'document', 'audio', 'video'
   * @returns 文件上传结果
   */
  uploadFile(file: File, type: string = 'image'): Observable<{
    id: string;
    url: string;
    filename: string;
    size: number;
    type: string;
    uploaded_at: string;
  }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const headers = new HttpHeaders();
    // 不需要设置Content-Type，让浏览器自动设置为multipart/form-data

    return this.http.post<{
      id: string;
      url: string;
      filename: string;
      size: number;
      type: string;
      uploaded_at: string;
    }>(`${this.baseUrl}/upload`, formData, { headers });
  }

  /**
   * 批量上传文件
   * @param files 要上传的文件数组
   * @param type 文件类型
   * @returns 批量上传结果
   */
  uploadFiles(files: File[], type: string = 'image'): Observable<{
    success: boolean;
    data: Array<{
      id: string;
      url: string;
      filename: string;
      size: number;
      type: string;
      uploaded_at: string;
    }>;
    errors: Array<{
      filename: string;
      error: string;
    }>;
  }> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file);
    });
    formData.append('type', type);

    const headers = new HttpHeaders();

    return this.http.post<{
      success: boolean;
      data: Array<{
        id: string;
        url: string;
        filename: string;
        size: number;
        type: string;
        uploaded_at: string;
      }>;
      errors: Array<{
        filename: string;
        error: string;
      }>;
    }>(`${this.baseUrl}/batch-upload`, formData, { headers });
  }

  /**
   * 获取文件信息
   * @param fileId 文件ID
   * @returns 文件详细信息
   */
  getFileInfo(fileId: string): Observable<{
    id: string;
    url: string;
    filename: string;
    size: number;
    type: string;
    uploaded_by: string;
    uploaded_at: string;
  }> {
    return this.http.get<{
      id: string;
      url: string;
      filename: string;
      size: number;
      type: string;
      uploaded_by: string;
      uploaded_at: string;
    }>(`${this.baseUrl}/${fileId}`);
  }

  /**
   * 删除文件
   * @param fileId 文件ID
   * @returns 删除结果
   */
  deleteFile(fileId: string): Observable<{
    success: boolean;
    message: string;
  }> {
    return this.http.delete<{
      success: boolean;
      message: string;
    }>(`${this.baseUrl}/${fileId}`);
  }

  /**
   * 生成文件预览URL
   * @param fileId 文件ID
   * @returns 预览URL
   */
  getFilePreviewUrl(fileId: string): string {
    return `${this.baseUrl}/${fileId}/preview`;
  }

  /**
   * 生成文件下载URL
   * @param fileId 文件ID
   * @returns 下载URL
   */
  getFileDownloadUrl(fileId: string): string {
    return `${this.baseUrl}/${fileId}/download`;
  }
}