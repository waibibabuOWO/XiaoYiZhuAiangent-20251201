import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatSelectModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  name: string = '';
  phone: string = '';
  role: string = 'user'; // 默认角色为普通用户
  isLoading: boolean = false;
  
  // 角色选项
  roleOptions = [
    { value: 'user', label: '普通用户' },
    { value: 'shop_owner', label: '商家' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  onSubmit() {
    // 表单验证
    if (!this.email || !this.password || !this.confirmPassword || !this.name) {
      this.notificationService.show('错误', '请填写所有必填字段', { type: 'error' });
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.notificationService.show('错误', '两次输入的密码不一致', { type: 'error' });
      return;
    }

    this.isLoading = true;
    
    // 调用注册服务
    const registerData = {
      email: this.email,
      password: this.password,
      name: this.name,
      phone: this.phone,
      username: this.email, // 添加 username 字段，使用 email 作为 username
      role: this.role // 添加角色字段
    };
    
    this.authService.register(registerData).subscribe({
      next: () => {
        this.notificationService.show('成功', '注册成功，请登录', { type: 'success' });
        this.router.navigate(['/login']);
      },
      error: (error: any) => {
        this.notificationService.show('错误', error.error?.message || '注册失败', { type: 'error' });
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}