import { createSlice, createAction, createReducer, PayloadAction } from '@ngrx/store';
import { Notification, NotificationType } from '../../models/notification.model';

// 初始状态
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  };
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  pagination: {
    current_page: 1,
    total_pages: 1,
    total_items: 0,
    page_size: 20
  }
};

// Action creators
export const loadNotifications = createAction(
  '[Notification] Load Notifications',
  (params: {
    page?: number;
    page_size?: number;
    type?: NotificationType;
    unread?: boolean;
  }) => ({ params })
);

export const loadNotificationsSuccess = createAction(
  '[Notification] Load Notifications Success',
  (notifications: Notification[], pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  }, unreadCount: number) => ({ notifications, pagination, unreadCount })
);

export const loadNotificationsFailure = createAction(
  '[Notification] Load Notifications Failure',
  (error: string) => ({ error })
);

export const markAsRead = createAction(
  '[Notification] Mark As Read',
  (notificationId: string) => ({ notificationId })
);

export const markAllAsRead = createAction('[Notification] Mark All As Read');

export const deleteNotification = createAction(
  '[Notification] Delete Notification',
  (notificationId: string) => ({ notificationId })
);

export const clearAllNotifications = createAction('[Notification] Clear All Notifications');

export const addNotification = createAction(
  '[Notification] Add Notification',
  (notification: Notification) => ({ notification })
);

export const updateUnreadCount = createAction(
  '[Notification] Update Unread Count',
  (count: number) => ({ count })
);

export const clearNotificationError = createAction('[Notification] Clear Error');

// Slice
const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // 加载通知列表
      .addCase(loadNotifications, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadNotificationsSuccess, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications;
        state.pagination = action.payload.pagination;
        state.unreadCount = action.payload.unreadCount;
        state.error = null;
      })
      .addCase(loadNotificationsFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 标记单个已读
      .addCase(markAsRead, (state, action) => {
        const notificationId = action.payload.notificationId;
        const notification = state.notifications.find(n => n.id === notificationId);
        
        if (notification && !notification.read_at) {
          notification.read_at = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      
      // 标记全部已读
      .addCase(markAllAsRead, (state) => {
        state.notifications.forEach(notification => {
          if (!notification.read_at) {
            notification.read_at = new Date().toISOString();
          }
        });
        state.unreadCount = 0;
      })
      
      // 删除单个通知
      .addCase(deleteNotification, (state, action) => {
        const notificationId = action.payload.notificationId;
        const notification = state.notifications.find(n => n.id === notificationId);
        
        // 如果删除的是未读通知，减少未读数
        if (notification && !notification.read_at) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        
        // 从列表中移除
        state.notifications = state.notifications.filter(n => n.id !== notificationId);
        state.pagination.total_items = Math.max(0, state.pagination.total_items - 1);
      })
      
      // 清空所有通知
      .addCase(clearAllNotifications, (state) => {
        state.notifications = [];
        state.unreadCount = 0;
        state.pagination.total_items = 0;
      })
      
      // 添加新通知（用于实时推送）
      .addCase(addNotification, (state, action) => {
        const notification = action.payload.notification;
        
        // 避免重复添加
        if (!state.notifications.some(n => n.id === notification.id)) {
          state.notifications.unshift(notification);
          
          // 如果是未读通知，增加未读数
          if (!notification.read_at) {
            state.unreadCount += 1;
          }
          
          // 更新总数
          state.pagination.total_items += 1;
        }
      })
      
      // 更新未读数量
      .addCase(updateUnreadCount, (state, action) => {
        state.unreadCount = action.payload.count;
      })
      
      // 清除错误
      .addCase(clearNotificationError, (state) => {
        state.error = null;
      });
  }
});

export const notificationReducer = notificationSlice.reducer;

// Selectors
export const selectNotifications = (state: { notification: NotificationState }) => state.notification.notifications;
export const selectUnreadCount = (state: { notification: NotificationState }) => state.notification.unreadCount;
export const selectNotificationLoading = (state: { notification: NotificationState }) => state.notification.isLoading;
export const selectNotificationError = (state: { notification: NotificationState }) => state.notification.error;
export const selectNotificationPagination = (state: { notification: NotificationState }) => state.notification.pagination;
export const selectUnreadNotifications = (state: { notification: NotificationState }) => 
  state.notification.notifications.filter(notification => !notification.read_at);
export const selectNotificationsByType = (type: NotificationType) => (state: { notification: NotificationState }) => 
  state.notification.notifications.filter(notification => notification.type === type);