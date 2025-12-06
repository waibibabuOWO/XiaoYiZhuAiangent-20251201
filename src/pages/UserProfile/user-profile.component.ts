import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface UserProfile {
  id: string;
  name: string;
  nickname: string;
  email: string;
  phone: string;
  avatar: string;
  lastLogin: string;
}

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss'
})
export class UserProfileComponent implements OnInit {
  userProfile: UserProfile = {
    id: '',
    name: '',
    nickname: '',
    email: '',
    phone: '',
    avatar: '/assets/avatars/default-avatar.svg',
    lastLogin: ''
  };

  isEditing = false;
  originalProfile: UserProfile = {
    id: '',
    name: '',
    nickname: '',
    email: '',
    phone: '',
    avatar: '',
    lastLogin: ''
  };

  isUploading = false;

  constructor(private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  private async loadUserProfile() {
    try {
      // 使用AuthService获取当前用户信息，将Observable转换为Promise
      const response = await this.authService.getProfile().toPromise();
      if (response && response.user) {
          const userData = response.user;
          // 更新用户信息
          this.userProfile = {
            id: userData.id || '',
            name: userData.name || userData.nickname || userData.username || '',
            nickname: userData.nickname || userData.username || '',
            email: userData.email || '',
            phone: userData.phone || '',
            avatar: userData.avatar || userData.avatar_url || '/assets/avatars/default-avatar.svg',
            lastLogin: userData.last_login_at ? this.formatDate(userData.last_login_at) : ''
          };
        } else {
          // 如果服务器返回的用户信息为空，尝试从本地存储获取
          this.loadUserProfileFromLocalStorage();
        }
    } catch (error) {
      console.error('获取用户信息失败:', error);
      // 如果请求出错，使用本地存储的数据
      this.loadUserProfileFromLocalStorage();
    }
    
    this.originalProfile = { ...this.userProfile };
  }
  
  private loadUserProfileFromLocalStorage() {
    const storedUser = localStorage.getItem('user_info');
    if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        this.userProfile = {
          id: parsedUser.id || '',
          name: parsedUser.name || parsedUser.nickname || parsedUser.username || '',
          nickname: parsedUser.nickname || parsedUser.username || '',
          email: parsedUser.email || '',
          phone: parsedUser.phone || '',
          avatar: parsedUser.avatar || parsedUser.avatar_url || '/assets/avatars/default-avatar.svg',
          lastLogin: parsedUser.last_login_at ? this.formatDate(parsedUser.last_login_at) : ''
        };
      }
  }

  startEditing() {
    this.isEditing = true;
    this.originalProfile = { ...this.userProfile };
  }

  cancelEditing() {
    this.isEditing = false;
    this.userProfile = { ...this.originalProfile };
  }

  async saveProfile(form: NgForm) {
    if (form.valid) {
      try {
        // 使用AuthService保存用户信息，将Observable转换为Promise
        const response = await this.authService.updateProfile({
          name: this.userProfile.name,
          nickname: this.userProfile.nickname,
          email: this.userProfile.email,
          phone: this.userProfile.phone
        }).toPromise();
        
        if (response && response.user) {
            const userData = response.user;
            // 更新用户信息
            this.userProfile = {
              id: userData.id || '',
              name: userData.name || userData.nickname || userData.username || '',
              nickname: userData.nickname || userData.username || '',
              email: userData.email || '',
              phone: userData.phone || '',
              avatar: userData.avatar || userData.avatar_url || '/assets/avatars/default-avatar.svg',
              lastLogin: userData.last_login_at ? this.formatDate(userData.last_login_at) : ''
            };
            
            alert('个人资料已更新！');
            this.isEditing = false;
          }
      } catch (error) {
        console.error('保存失败:', error);
        alert('保存失败，请检查网络连接');
      }
    }
  }

  updateAvatar(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // 检查文件大小（最大2MB）
      if (file.size > 2 * 1024 * 1024) {
        alert('文件大小不能超过2MB');
        return;
      }

      this.isUploading = true;
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const avatarUrl = e.target?.result as string;
          
          // 使用AuthService更新头像，将Observable转换为Promise
          const response = await this.authService.updateProfile({ avatar: avatarUrl }).toPromise();
          
          if (response && response.user) {
            // 更新用户信息
            this.userProfile.avatar = response.user.avatar || response.user.avatar_url || '/assets/avatars/default-avatar.svg';
            
            alert('头像已更新！');
          }
        } catch (error) {
          console.error('头像上传失败:', error);
          alert('头像上传失败，请检查网络连接');
        } finally {
          this.isUploading = false;
        }
      };
      reader.readAsDataURL(file);
    }
  }

  changePassword() {
    this.router.navigate(['/user-dashboard/profile/change-password']);
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return '暂无记录';
    return new Date(dateString).toLocaleString();
  }
}