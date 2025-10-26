import { Routes } from '@angular/router';

// 懒加载页面组件
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('../pages/Login/login.component').then(m => m.LoginComponent),
    title: '登录 - 销售助手'
  },
  {
    path: 'register',
    loadComponent: () => import('../pages/Register/register.component').then(m => m.RegisterComponent),
    title: '注册 - 销售助手'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('../pages/Dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: '仪表盘 - 销售助手',
    children: [
      {
        path: 'chat-console',
        loadComponent: () => import('../pages/ChatConsole/chat-console.component').then(m => m.ChatConsoleComponent),
        title: '聊天控制台'
      },
      {
        path: 'analytics',
        loadComponent: () => import('../pages/Analytics/analytics.component').then(m => m.AnalyticsComponent),
        title: '数据分析'
      },
      {
      path: 'settings',
      loadComponent: () => import('../pages/Settings/settings.component').then(m => m.SettingsComponent),
      title: '系统设置'
    },
    {
      path: 'profile',
      loadComponent: () => import('../pages/Profile/profile.component').then(m => m.ProfileComponent),
      title: '个人资料'
    }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
