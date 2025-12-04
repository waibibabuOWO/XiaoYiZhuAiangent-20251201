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
        path: '',
        redirectTo: 'chat-console',
        pathMatch: 'full'
      },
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
      },
      {
        path: 'profile/change-password',
        loadComponent: () => import('../pages/Profile/change-password.component').then(m => m.ChangePasswordComponent),
        title: '修改密码'
      }
    ]
  },
  {
    path: 'user-dashboard',
    loadComponent: () => import('../pages/UserDashboard/user-dashboard.component').then(m => m.UserDashboardComponent),
    title: '用户中心 - 销售助手',
    children: [
      {
        path: '',
        redirectTo: 'chat',
        pathMatch: 'full'
      },
      {
        path: 'chat',
        loadComponent: () => import('../pages/UserChat/user-chat.component').then(m => m.UserChatComponent),
        title: '在线咨询'
      },
      {
        path: 'orders',
        loadComponent: () => import('../pages/OrderList/order-list.component').then(m => m.OrderListComponent),
        title: '我的订单'
      },
      {
        path: 'profile',
        loadComponent: () => import('../pages/UserProfile/user-profile.component').then(m => m.UserProfileComponent),
        title: '个人信息'
      },
      {
        path: 'profile/change-password',
        loadComponent: () => import('../pages/UserProfile/change-password.component').then(m => m.ChangePasswordComponent),
        title: '修改密码'
      }
    ]
  },
  // 用户端路由
  {
    path: 'user',
    loadComponent: () => import('../pages/UserDashboard/user-dashboard.component').then(m => m.UserDashboardComponent),
    title: '用户中心 - 销售助手',
    children: [
      {
        path: '',
        redirectTo: 'chat',
        pathMatch: 'full'
      },
      {
        path: 'chat',
        loadComponent: () => import('../pages/UserChat/user-chat.component').then(m => m.UserChatComponent),
        title: '在线咨询'
      },
      {
        path: 'orders',
        loadComponent: () => import('../pages/OrderList/order-list.component').then(m => m.OrderListComponent),
        title: '我的订单'
      },
      {
        path: 'profile',
        loadComponent: () => import('../pages/UserProfile/user-profile.component').then(m => m.UserProfileComponent),
        title: '个人信息'
      },
      {
        path: 'profile/change-password',
        loadComponent: () => import('../pages/UserProfile/change-password.component').then(m => m.ChangePasswordComponent),
        title: '修改密码'
      },
      {
        path: 'products/:id',
        loadComponent: () => import('../pages/ProductDetail/product-detail.component').then(m => m.ProductDetailComponent),
        title: '产品详情'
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
