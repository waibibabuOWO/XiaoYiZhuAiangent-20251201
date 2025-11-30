import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { User } from '../../models/user.model';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule
  ],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss'
})
export class UserProfileComponent implements OnInit {
  currentUser: User | null = null;
  userForm: any = {
    nickname: '',
    email: '',
    phone: ''
  };
  isEditing = false;
  isLoading = false;

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // 从本地存储获取当前用户信息
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
      if (this.currentUser) {
        this.userForm = {
          nickname: this.currentUser.nickname || this.currentUser.username || '',
          email: this.currentUser.email || '',
          phone: this.currentUser.phone || ''
        };
      }
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing && this.currentUser) {
      // 取消编辑，恢复原始数据
      this.userForm = {
        nickname: this.currentUser.nickname || this.currentUser.username || '',
        email: this.currentUser.email || '',
        phone: this.currentUser.phone || ''
      };
    }
  }

  // 格式化日期
  formatDate(dateString: string | undefined): string {
    if (!dateString) return '暂无记录';
    return new Date(dateString).toLocaleString();
  }

  onSubmit() {
    if (!this.userForm.nickname || !this.userForm.email) {
      this.notificationService.show('错误', '请填写必填字段', { type: 'error' });
      return;
    }

    this.isLoading = true;

    // 模拟更新用户信息
    setTimeout(() => {
      if (this.currentUser) {
        // 更新本地存储中的用户信息
        const updatedUser = {
          ...this.currentUser,
          nickname: this.userForm.nickname,
          email: this.userForm.email,
          phone: this.userForm.phone
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        this.currentUser = updatedUser;
      }

      this.notificationService.show('成功', '个人信息更新成功', { type: 'success' });
      this.isEditing = false;
      this.isLoading = false;
    }, 1000);
  }



  updateAvatar(event: any) {
    const file = event.target.files[0];
    if (file) {
      // 模拟上传头像
      const reader = new FileReader();
      reader.onload = (e) => {
        if (this.currentUser && e.target?.result) {
          const updatedUser = {
            ...this.currentUser,
            avatar: e.target.result as string
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          this.currentUser = updatedUser;
          this.notificationService.show('成功', '头像更新成功', { type: 'success' });
        }
      };
      reader.readAsDataURL(file);
    }
  }
}