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

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  position: string;
  department: string;
  joinDate: Date;
  skills: string[];
  workingHours: string;
  languages: string[];
  status: 'online' | 'offline' | 'busy' | 'away';
}

interface SkillOption {
  value: string;
  label: string;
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
  // 密码修改相关
  showChangePasswordDialog = false;
  changePasswordData = {
    old_password: '',
    new_password: ''
  };
  isSubmitting = false;
  userProfile: UserProfile = {
    id: 'user123',
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138000',
    avatar: '/assets/avatars/default-avatar.png',
    position: '销售顾问',
    department: '销售部',
    joinDate: new Date('2022-01-15'),
    skills: ['产品咨询', '客户关系'],
    workingHours: '09:00 - 18:00',
    languages: ['zh-CN'],
    status: 'online'
  };

  // 技能选项
  skillOptions: SkillOption[] = [
    { value: 'product_consulting', label: '产品咨询' },
    { value: 'customer_relationship', label: '客户关系' },
    { value: 'negotiation', label: '谈判技巧' },
    { value: 'after_sales', label: '售后支持' },
    { value: 'data_analysis', label: '数据分析' },
    { value: 'solution_design', label: '解决方案设计' }
  ];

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
    skills: [],
    joinDate: new Date(),
    workingHours: '',
    status: 'offline'
  };

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.originalProfile = { ...this.userProfile };
    this.loadUserProfile();
  }

  private loadUserProfile() {
    // 这里应该从API获取用户资料
    console.log('加载用户资料');
    // 实际项目中应该从authService获取用户信息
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
      // 这里应该发送请求到服务器保存资料
      console.log('保存用户资料:', this.userProfile);
      this.isEditing = false;
      alert('个人资料已更新！');
    }
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      // 在实际项目中，这里应该上传文件到服务器
      console.log('头像文件选择:', input.files[0]);
      // 模拟更新头像
      // 实际项目中应该使用FileReader读取图片预览
      alert('头像更新功能将在实际项目中实现');
    }
  }

  // 打开修改密码弹窗
  openChangePasswordDialog() {
    this.showChangePasswordDialog = true;
    this.changePasswordData = {
      old_password: '',
      new_password: ''
    };
  }

  // 关闭修改密码弹窗
  closeChangePasswordDialog() {
    this.showChangePasswordDialog = false;
  }

  // 提交修改密码
  submitChangePassword(form: NgForm) {
    if (form.valid) {
      this.isSubmitting = true;
      this.authService.changePassword(this.changePasswordData).subscribe({
        next: (response) => {
          alert(response.message);
          this.closeChangePasswordDialog();
        },
        error: (error) => {
          alert('修改密码失败: ' + (error.error?.message || '未知错误'));
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    }
  }

  getStatusLabel() {
    const status = this.statusOptions.find(s => s.value === this.userProfile.status);
    return status ? status.label : '';
  }

  getStatusColor() {
    const status = this.statusOptions.find(s => s.value === this.userProfile.status);
    return status ? status.color : 'default';
  }

  getSkillLabels() {
    return this.userProfile.skills.map(skillId => {
      const skill = this.skillOptions.find(s => s.value === skillId);
      return skill ? skill.label : skillId;
    }).join(', ');
  }

  getLanguageLabels() {
    return this.userProfile.languages.map(langCode => {
      const language = this.languageOptions.find(l => l.value === langCode);
      return language ? language.label : langCode;
    }).join(', ');
  }
}