import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LogService {
  private apiUrl = `${environment.apiUrl}/api/logs`;

  constructor(private http: HttpClient, private authService: AuthService) { }

  /**
   * 获取最新的日志记录
   * @returns 最新日志记录的Observable数组
   */
  getLatestLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/latest`, {
      headers: this.authService.getAuthHeaders()
    });
  }
}
