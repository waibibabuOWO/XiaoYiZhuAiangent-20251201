import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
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
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  showEmailError: boolean = false;
  showPasswordError: boolean = false;
  errorMessage: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  onSubmit() {
    // 清除之前的错误状态
    this.showEmailError = false;
    this.showPasswordError = false;
    this.errorMessage = '';

    if (!this.email) {
      this.showEmailError = true;
      this.errorMessage = '请输入邮箱';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.showEmailError = true;
      this.errorMessage = '请输入有效的邮箱地址';
      return;
    }

    if (!this.password) {
      this.showPasswordError = true;
      this.errorMessage = '请输入密码';
      return;
    }

    if (this.password.length < 6) {
      this.showPasswordError = true;
      this.errorMessage = '密码长度不能少于6个字符';
      return;
    }

    this.isLoading = true;
    this.authService.login({ username: this.email, email: this.email, password: this.password }).subscribe({
      next: (response) => {
        this.notificationService.show('成功', '登录成功', { type: 'success' });
        
        // 根据用户角色跳转到不同的仪表盘
        if (response.user.role === 'user') {
          // 普通用户跳转到用户端聊天页面
          this.router.navigate(['/user/chat']);
        } else {
          // 商家角色跳转到商家端仪表盘
          this.router.navigate(['/dashboard/chat-console']);
        }
      },
      error: (error) => {
        this.notificationService.show('错误', error.error?.message || '登录失败', { type: 'error' });
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }



  goToRegister(event: Event) {
    event.preventDefault();
    // 导航到注册页面
    this.router.navigate(['/register']);
  }

  goToForgotPassword(event: Event) {
    event.preventDefault();
    // 导航到忘记密码页面
    this.router.navigate(['/forgot-password']);
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}