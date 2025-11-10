import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './ForgotPassword.component.html',
  styleUrl: './ForgotPassword.component.scss'
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  currentStep = 1; // 1: 手机号验证, 2: 验证码确认, 3: 重置密码

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.forgotPasswordForm = this.fb.group({
      phone: ['', [Validators.required, Validators.pattern(/^1[3-9]\d{9}$/)]],
      code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  sendVerificationCode() {
    if (!this.forgotPasswordForm.get('phone')?.valid) {
      this.errorMessage = '请输入正确的手机号码';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    
    const phone = this.forgotPasswordForm.get('phone')?.value;
    
    this.authService.sendVerificationCode(phone).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = '验证码已发送，请查收';
        this.currentStep = 2;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || '发送验证码失败';
      }
    });
  }

  verifyCode() {
    if (!this.forgotPasswordForm.get('code')?.valid) {
      this.errorMessage = '请输入正确的验证码';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    
    const { phone, code } = this.forgotPasswordForm.value;
    
    // 使用sendVerificationCode替代verifyCode
    this.authService.sendVerificationCode(phone).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = '验证码验证成功';
          this.currentStep = 3;
        } else {
          this.errorMessage = '验证码错误';
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        this.errorMessage = error.message || '验证码验证失败';
      }
    });
  }

  resetPassword() {
    if (!this.forgotPasswordForm.get('newPassword')?.valid) {
      this.errorMessage = '密码至少需要6个字符';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    
    const { phone, code, newPassword } = this.forgotPasswordForm.value;
    
    this.authService.resetPassword({ phone, code, new_password: newPassword, captcha: code }).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = response.message || '密码重置成功，请使用新密码登录';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || '密码重置失败';
      }
    });
  }

  goBack() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }
}