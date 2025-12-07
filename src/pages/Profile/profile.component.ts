import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  position: string;
  department: string;
  joinDate: Date;
  workingHours: string;
  languages: string[];
  status: 'online' | 'offline' | 'busy' | 'away';
  lastLogin?: string;
  loginDevice?: string;
  lastPasswordChange?: string;
}

interface LanguageOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatIconModule,
    MatListModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  userProfile: UserProfile = {
    id: 'user123',
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138000',
    avatar: '/assets/avatars/default-avatar.svg',
    position: '销售顾问',
    department: '销售部',
    joinDate: new Date('2022-01-15'),
    workingHours: '09:00 - 18:00',
    languages: ['zh-CN'],
    status: 'online'
  };

  // 语言选项
  languageOptions: LanguageOption[] = [
    { value: 'zh-CN', label: '简体中文' },
    { value: 'en-US', label: 'English' },
    { value: 'ja-JP', label: '日本語' },
    { value: 'ko-KR', label: '한국어' },
    { value: 'fr-FR', label: 'Français' },
    { value: 'es-ES', label: 'Español' }
  ];

  // 状态选项
  statusOptions = [
    { value: 'online', label: '在线', color: 'success' },
    { value: 'offline', label: '离线', color: 'default' },
    { value: 'busy', label: '忙碌', color: 'warn' },
    { value: 'away', label: '离开', color: 'accent' }
  ];

  isEditing = false;
  originalProfile: UserProfile = {
    id: '',
    email: '',
    phone: '',
    avatar: '',
    name: '',
    department: '',
    position: '',
    languages: [],
    joinDate: new Date(),
    workingHours: '',
    status: 'offline'
  };

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.originalProfile = { ...this.userProfile };
    this.loadUserProfile();
  }

  private loadUserProfile() {
    // 从API获取用户资料
    console.log('加载用户资料');
    this.authService.getProfile().subscribe(
      (response) => {
        if (response && response.user) {
          const userData = response.user;
          // 格式化日期
          const formatDate = (dateString: string | undefined) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleString('zh-CN', { 
              year: 'numeric', 
              month: '2-digit', 
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            });
          };
          
          // 更新用户信息
          this.userProfile = {
            id: userData.id || '',
            name: userData.name || userData.nickname || userData.username || '',
            email: userData.email || '',
            phone: userData.phone || '',
            avatar: userData.avatar || userData.avatar_url || '/assets/avatars/default-avatar.svg',
            position: userData.position || '',
            department: userData.department_id || '',
            joinDate: userData.created_at ? new Date(userData.created_at) : new Date(),
            workingHours: userData.working_hours || '09:00 - 18:00',
            languages: userData.languages || [],
            status: userData.status === 'active' ? 'online' : 'offline',
            lastLogin: formatDate(userData.last_login_at),
            loginDevice: userData.login_device || '',
            lastPasswordChange: userData.last_password_change ? formatDate(userData.last_password_change) : ''
          };
        }
      },
      (error) => {
        console.error('获取用户信息失败:', error);
        // 如果请求出错，使用本地存储的数据
        const storedUser = localStorage.getItem('user_info');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          // 格式化日期
          const formatDate = (dateString: string | undefined) => {
            if (!dateString) return '';
            const date = new Date(dateString);
            return date.toLocaleString('zh-CN', { 
              year: 'numeric', 
              month: '2-digit', 
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            });
          };
          
          this.userProfile = {
            id: parsedUser.id || '',
            name: parsedUser.name || parsedUser.nickname || parsedUser.username || '',
            email: parsedUser.email || '',
            phone: parsedUser.phone || '',
            avatar: parsedUser.avatar || parsedUser.avatar_url || '/assets/avatars/default-avatar.svg',
            position: parsedUser.position || '',
            department: parsedUser.department_id || '',
            joinDate: parsedUser.created_at ? new Date(parsedUser.created_at) : new Date(),
            workingHours: parsedUser.working_hours || '09:00 - 18:00',
            languages: parsedUser.languages || [],
            status: parsedUser.status === 'active' ? 'online' : 'offline',
            lastLogin: formatDate(parsedUser.last_login_at),
            loginDevice: parsedUser.login_device || '',
            lastPasswordChange: parsedUser.last_password_change ? formatDate(parsedUser.last_password_change) : ''
          };
        }
      }
    );
  }

  startEditing() {
    this.isEditing = true;
    this.originalProfile = { ...this.userProfile };
  }

  cancelEditing() {
    this.isEditing = false;
    this.userProfile = { ...this.originalProfile };
  }

  saveProfile(form: NgForm) {
    if (form.valid) {
      // 发送请求到服务器保存资料
      this.authService.updateProfile({
        name: this.userProfile.name,
        nickname: this.userProfile.name, // 暂时使用name作为nickname，因为后端可能需要
        email: this.userProfile.email,
        phone: this.userProfile.phone,
        position: this.userProfile.position,
        department_id: this.userProfile.department, // 可能需要调整字段名
        languages: this.userProfile.languages,
        working_hours: this.userProfile.workingHours
      }).subscribe(
        (response) => {
          if (response && response.user) {
            const userData = response.user;
            // 更新用户信息
            this.userProfile = {
            id: userData.id || '',
            name: userData.name || userData.nickname || userData.username || '',
            email: userData.email || '',
            phone: userData.phone || '',
            avatar: userData.avatar || userData.avatar_url || '/assets/avatars/default-avatar.svg',
            position: userData.position || '',
            department: userData.department_id || '',
            joinDate: userData.created_at ? new Date(userData.created_at) : new Date(),
            workingHours: userData.working_hours || '09:00 - 18:00',
            languages: userData.languages || [],
            status: userData.status === 'active' ? 'online' : 'offline'
          };
            this.isEditing = false;
            alert('个人资料已更新！');
          }
        },
        (error) => {
          console.error('保存用户资料失败:', error);
          alert('保存失败，请检查网络连接');
        }
      );
    }
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }
      
      // 检查文件大小（限制为5MB）
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert('图片大小不能超过5MB');
        return;
      }
      
      // 读取图片文件用于预览
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && e.target.result) {
          // 更新头像预览
          this.userProfile.avatar = e.target.result as string;
          
          // 上传文件到服务器
          this.authService.updateAvatar(file).subscribe(
            (response) => {
              console.log('头像更新成功:', response);
              // 更新用户头像URL
              if (response.avatar_url) {
                this.userProfile.avatar = response.avatar_url;
              }
            },
            (error) => {
              console.error('头像上传失败:', error);
              alert('头像上传失败，请重试');
              // 如果上传失败，恢复原来的头像
              const originalAvatar = this.originalProfile.avatar;
              this.userProfile.avatar = originalAvatar;
            }
          );
        }
      };
      reader.readAsDataURL(file);
    }
  }

  changePassword() {
    this.router.navigate(['/dashboard/profile/change-password']);
  }


  getStatusLabel() {
    const status = this.statusOptions.find(s => s.value === this.userProfile.status);
    return status ? status.label : '';
  }

  getStatusColor() {
    const status = this.statusOptions.find(s => s.value === this.userProfile.status);
    return status ? status.color : 'default';
  }

  getLanguageLabels() {
    return this.userProfile.languages.map(langCode => {
      const language = this.languageOptions.find(l => l.value === langCode);
      return language ? language.label : langCode;
    }).join(', ');
  }
}