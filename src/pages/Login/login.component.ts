import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  showRegister: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  onSubmit() {
    if (!this.email || !this.password) {
      this.notificationService.show('错误', '请输入邮箱和密码', { type: 'error' });
      return;
    }

    this.isLoading = true;
    this.authService.login({ username: this.email, email: this.email, password: this.password }).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.notificationService.show('成功', '登录成功', { type: 'success' });
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.notificationService.show('错误', error.error?.message || '登录失败', { type: 'error' });
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  skipLogin() {
    // 为了演示目的，直接设置一个模拟token并跳转到仪表盘
    localStorage.setItem('token', 'mock-guest-token-' + Date.now());
    localStorage.setItem('user', JSON.stringify({
      id: 'guest123',
      email: 'guest@example.com',
      name: '访客用户',
      role: 'guest',
      shop_id: 'shop001'
    }));
    this.router.navigate(['/dashboard']);
  }

  goToRegister(event: Event) {
    event.preventDefault();
    // 导航到注册页面
    this.router.navigate(['/register']);
  }
}