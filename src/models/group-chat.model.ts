export interface GroupChat {
  _id: string;
  name: string;
  product_name: string;
  description?: string;
  shop_id: string;
  merchant_id: string;
  members: GroupChatMember[];
  owner_id: string;
  owner_type: 'shop' | 'merchant';
  status: 'active' | 'archived';
  visibility: 'public' | 'private';
  join_method: 'open' | 'invite_only' | 'approval_required';
  welcome_message?: string;
  max_members?: number;
  current_promotions?: GroupChatPromotion[];
  coupons: GroupChatCoupon[];
  ai_settings?: GroupChatAISettings;
  statistics: GroupChatStatistics;
  settings: {
    allow_merchant_message: boolean;
    allow_user_message: boolean;
    ai_enabled: boolean;
  };
  created_at: Date;
  updated_at: Date;
  unread_count?: number;
}

export interface GroupChatMember {
  user_id: string;
  join_date: Date;
  role: 'member' | 'admin';
  nickname?: string;
  last_read_at?: Date;
}

export interface GroupChatCoupon {
  _id?: string;
  name: string;
  description: string;
  discount_value: number;
  discount_type: 'percentage' | 'fixed';
  minimum_amount?: number;
  applicable_products?: string[];
  start_date: Date;
  expire_date: Date;
  code: string;
  status: 'active' | 'expired' | 'disabled';
  usage_limit?: number;
  used_count?: number;
}

export interface GroupChatPromotion {
  _id?: string;
  name: string;
  description: string;
  start_date: Date;
  expire_date: Date;
  type: 'sale' | 'bundle' | 'flash_sale' | 'other';
  details?: any;
  status: 'active' | 'expired' | 'disabled';
}

export interface GroupChatAISettings {
  enabled: boolean;
  response_mode: 'auto' | 'manual';
  response_delay?: number;
  knowledge_base?: string[];
  personality?: string;
  language?: string;
}

export interface GroupChatStatistics {
  total_messages: number;
  customer_message_count: number;
  ai_message_count: number;
  merchant_message_count: number;
  total_members: number;
  active_members: number;
  last_message_at?: Date;
  last_message?: string;
  messages_per_day?: number;
}

export interface GroupChatMessage {
  _id: string;
  group_chat_id: string;
  content: string;
  sender_type: 'customer' | 'merchant' | 'ai';
  sender_id: string;
  sender_name: string;
  content_type: 'text' | 'image' | 'file' | 'link';
  status: 'sent' | 'delivered' | 'read';
  message_direction: 'incoming' | 'outgoing';
  message_type: 'normal' | 'system' | 'notice' | 'promotion';
  attachments?: GroupChatMessageAttachment[];
  mentions?: GroupChatMessageMention[];
  quoted_message_id?: string;
  is_edited?: boolean;
  is_deleted?: boolean;
  deleted_at?: Date;
  edited_at?: Date;
  ai_metadata?: GroupChatMessageAIMetadata;
  created_at: Date;
  updated_at: Date;
}

export interface GroupChatMessageAttachment {
  _id?: string;
  filename: string;
  filetype: string;
  filesize: number;
  url: string;
  thumbnail_url?: string;
  upload_date: Date;
}

export interface GroupChatMessageMention {
  user_id: string;
  username: string;
  display_name: string;
  start_index: number;
  end_index: number;
}

export interface GroupChatMessageAIMetadata {
  prompt_tokens: number;
  completion_tokens: number;
  model: string;
  response_time: number;
  coze_request_id: string;
  coze_response_id: string;
  intent?: string;
  confidence?: number;
  entities?: any[];
}
