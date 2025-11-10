export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  content: string;
  read: boolean;
  created_at: string;
  metadata?: NotificationMetadata;
}

export type NotificationType = 'message' | 'order_update' | 'campaign' | 'system' | 'service';

export interface NotificationMetadata {
  conversation_id?: string;
  message_id?: string;
  order_id?: string;
  campaign_id?: string;
  product_id?: string;
  action_url?: string;
  sender_id?: string;
  sender_name?: string;
  sender_avatar?: string;
}

export interface NotificationListRequest {
  page?: number;
  page_size?: number;
  type?: NotificationType | 'all';
  read_status?: 'read' | 'unread' | 'all';
}

export interface NotificationListResponse {
  notifications: Notification[];
  total: number;
  unread_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface MarkAsReadRequest {
  notification_ids?: string[];
  all?: boolean;
}

export interface NotificationMarkReadRequest {
  notification_ids: string[];
}