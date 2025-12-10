// 分类接口
export interface ConversationCategory {
  id: string;
  name: string;
  color?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  title?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
  status: 'active' | 'closed' | 'archived';
  created_at: string;
  updated_at: string;
  is_pinned?: boolean;
  rating?: number;
  rating_comment?: string;
  category?: ConversationCategory;
  category_id?: string;
  customer_info?: {
    name: string;
    phone?: string;
    email?: string;
    avatar?: string;
    region?: string;
    device_info?: string;
  };
  related?: {
    product_id?: string;
    product_name?: string;
    order_id?: string;
    order_no?: string;
    store_id?: string;
    store_name?: string;
  };
  metadata?: Record<string, any>;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
  unread_total?: number;
}

export interface CreateConversationRequest {
  user_id?: string;
  user_name: string;
  user_avatar?: string;
  initial_message?: string;
  related?: {
    product_id?: string;
    order_id?: string;
    store_id?: string;
  };
  customer_info?: {
    name: string;
    phone?: string;
    email?: string;
    avatar?: string;
    region?: string;
    device_info?: string;
  };
  metadata?: Record<string, any>;
}

// 创建带历史记录的对话请求接口
export interface CreateConversationWithHistoryRequest {
  user_id: string;
  user_name: string;
  related?: {
    product_id?: string;
    order_id?: string;
    store_id?: string;
  };
  messages?: Array<{
    content: string;
    sender_type: string;
    sender_id: string;
    sender_name: string;
    content_type: string;
    status?: string;
    created_at?: string;
    attachments?: Array<any>;
    metadata?: Record<string, any>;
  }>;
}

export interface ConversationFilter {
  status?: 'active' | 'closed' | 'archived';
  user_id?: string;
  product_id?: string;
  order_id?: string;
  unread_only?: boolean;
  start_date?: string;
  end_date?: string;
  min_rating?: number;
  max_rating?: number;
  has_rating?: boolean;
}

export interface ConversationStats {
  total: number;
  active: number;
  closed: number;
  archived: number;
  unread: number;
  by_status: Record<string, number>;
  by_product?: Record<string, number>;
  by_user?: Record<string, number>;
  by_time?: {
    date: string;
    count: number;
  }[];
  satisfaction_score?: number;
  avg_response_time?: number;
  avg_duration?: number;
  total_messages?: number;
}

export interface ConversationRating {
  rating: number;
  comment?: string;
  rated_by: string;
  rated_at: string;
}

export interface ConversationUpdate {
  status?: 'active' | 'closed' | 'archived';
  user_name?: string;
  user_avatar?: string;
  is_pinned?: boolean;
  category_id?: string;
  metadata?: Record<string, any>;
}