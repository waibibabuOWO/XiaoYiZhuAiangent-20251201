import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatCardModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  title = '仪表盘';
  isExpanded = true;
  user: any = null;
  currentUser: any = null; // 添加currentUser属性
  isMobile = window.innerWidth < 768;

  // 根据用户角色动态生成菜单
  get menuItems() {
    const baseMenu = [
      {
        icon: 'chat',
        label: '聊天控制台',
        path: 'chat-console'
      },
      {
        icon: 'person',
        label: '个人资料',
        path: 'profile'
      }
    ];

    // 根据用户角色添加不同菜单
    if (this.currentUser?.role === 'ADMIN' || this.currentUser?.role === 'SUPERVISOR' || this.currentUser?.role === 'MANAGER') {
      baseMenu.splice(1, 0, {
        icon: 'analytics',
        label: '数据分析',
        path: 'analytics'
      });
      baseMenu.splice(2, 0, {
        icon: 'settings',
        label: '系统设置',
        path: 'settings'
      });
    }

    return baseMenu;
  }

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.user = this.authService.getUser();
    
    // 检查是否已登录
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    // 检查用户角色，只有商家用户才能访问商家端
    if (this.user && this.user.role !== 'shop_owner') {
      this.router.navigate(['/user']);
      return;
    }

    // 如果是访客用户，使用默认名称
    if (!this.user || !this.user.name) {
      this.user = {
        ...this.user,
        name: '访客用户'
      };
    }

    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 768;
      if (this.isMobile) {
        this.isExpanded = false;
      }
    });
  }

  toggleMenu() {
    this.isExpanded = !this.isExpanded;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // 导航到指定页面
  navigateTo(path: string) {
    this.router.navigate([`/dashboard/${path}`]);
    if (this.isMobile) {
      this.isExpanded = false;
    }
  }
}