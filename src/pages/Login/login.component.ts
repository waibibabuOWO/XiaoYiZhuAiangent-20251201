import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';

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
    private toastr: ToastrService
  ) {}

  onSubmit() {
    if (!this.email || !this.password) {
      this.toastr.error('请输入邮箱和密码');
      return;
    }

    this.isLoading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.toastr.success('登录成功');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.toastr.error(error.error.message || '登录失败');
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