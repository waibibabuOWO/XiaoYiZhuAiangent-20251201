import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet, NavigationEnd } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { User } from '../../models/user.model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatMenuModule,
    MatListModule,
    MatSidenavModule
  ],
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.scss'
})
export class UserDashboardComponent implements OnInit, AfterViewInit {
  currentUser: User | null = null;
  isSidenavOpen = false;

  constructor(private router: Router) {}

  ngAfterViewInit(): void {
    // 监听路由变化，在路由切换时重新加载用户信息
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadUserInfo();
    });
  }

  ngOnInit(): void {
    this.loadUserInfo();
  }

  private loadUserInfo(): void {
    // 从本地存储获取当前用户信息
    const userStr = localStorage.getItem('user_info');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
  }

  menuItems = [
    { path: 'chat', icon: 'chat', label: '在线咨询' },
    { path: 'chat-history', icon: 'history', label: '聊天历史' },
    { path: 'orders', icon: 'receipt', label: '我的订单' },
    { path: 'profile', icon: 'person', label: '个人信息' }
  ];

  toggleSidenav() {
    this.isSidenavOpen = !this.isSidenavOpen;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user_info');
    window.location.href = '/login';
  }
}