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
  _id?: string; // MongoDB ID
  conversation_id?: string; // 对话ID的另一种表示
  user_id: string;
  user_name: string;
  customer_name?: string; // 兼容旧数据格式
  user_avatar?: string;
  title?: string;
  type?: 'normal' | 'ai' | 'service' | 'system'; // 对话类型
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
  status: 'active' | 'closed' | 'archived' | 'transferred';
  created_at: string;
  updated_at: string;
  is_pinned?: boolean;
  rating?: number;
  rating_comment?: string;
  category?: ConversationCategory;
  category_id?: string;
  shop_id?: string; // 商家ID
  ai_handled?: boolean; // 是否由AI处理
  customer_user_id?: string; // 用户ID
  assigned_to?: string; // 分配的客服ID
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
  participants?: Array<{
    user_id: string;
    user_type: 'customer' | 'service' | 'ai' | 'system';
    user_name: string;
    joined_at: string;
  }>; // 参与者列表
  metadata?: {
    message_count?: number;
    last_message_type?: string;
    last_sender_type?: string;
    first_message_at?: string;
    session_duration?: number;
    [key: string]: any;
  };
}

export interface ConversationListResponse {
  items: Conversation[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
  unread_total?: number;
  conversations?: Conversation[]; // 支持另一种响应格式
}

export interface CreateConversationRequest {
  user_id?: string;
  user_name: string;
  user_avatar?: string;
  title?: string;
  type?: 'normal' | 'ai' | 'service' | 'system';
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