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
  currentUser: any = null;
  isMobile = window.innerWidth < 768;

  // 根据用户角色动态生成菜单
  get menuItems() {
    const baseMenu = [
      {
        icon: 'dashboard',
        label: '控制台概览',
        path: 'console-overview'
      },
      {
        icon: 'chat',
        label: '聊天控制台',
        path: 'chat-console'
      }
    ];

    // 根据用户角色添加不同菜单
    if (this.currentUser?.role === 'ADMIN' || this.currentUser?.role === 'SUPERVISOR' || this.currentUser?.role === 'MANAGER') {
      baseMenu.push({
        icon: 'analytics',
        label: '数据分析',
        path: 'analytics'
      });
    }

    // 系统设置只对管理员开放
    if (this.currentUser?.role === 'ADMIN' || this.currentUser?.role === 'SUPERVISOR') {
      baseMenu.push({
        icon: 'settings',
        label: '系统设置',
        path: 'settings'
      });
    }

    // 个人资料对所有角色开放
    baseMenu.push({
      icon: 'person',
      label: '个人资料',
      path: 'profile'
    });

    return baseMenu;
  }

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // 设置当前用户
    this.currentUser = this.authService.getUser();
    
    // 检查是否已登录
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    // 检查用户角色，只有商家用户才能访问商家端
    if (this.currentUser && this.currentUser.role !== 'shop_owner' && this.currentUser.role !== 'ADMIN' && this.currentUser.role !== 'SUPERVISOR' && this.currentUser.role !== 'MANAGER') {
      this.router.navigate(['/user']);
      return;
    }

    // 如果是访客用户，使用默认名称
    if (!this.currentUser || !this.currentUser.name) {
      this.currentUser = {
        ...this.currentUser,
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
    
    // 更新标题
    const menuItem = this.menuItems.find(item => item.path === path);
    if (menuItem) {
      this.title = menuItem.label;
    }
    
    if (this.isMobile) {
      this.isExpanded = false;
    }
  }
}