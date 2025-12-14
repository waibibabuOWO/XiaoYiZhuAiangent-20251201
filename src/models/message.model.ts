export interface Message {
  id: string;
  conversation_id: string;
  content: string;
  sender_type: SenderType | 'ai' | 'customer' | 'service'; // 兼容现有类型
  created_at: string;
  updated_at?: string;
  // 扩展字段
  sender_id: string;
  sender_name: string;
  content_type: ContentType;
  status: MessageStatus;
  read_at?: string;
  read_by?: Array<{
    user_id: string;
    user_type: 'customer' | 'service' | 'ai' | 'system';
    user_name?: string;
    read_at: string;
  }>; // 已读用户列表
  attachments?: Attachment[];
  quoted_message_id?: string;
  quoted_message?: Message;
  mention_users?: MentionUser[];
  is_recalled?: boolean;
  recall_reason?: string;
  recalled_at?: string;
  recall_operator_id?: string;
  recall_operator_name?: string;
  message_direction: MessageDirection;
  message_type?: MessageType | 'text' | 'image' | 'file' | 'system'; // 兼容现有类型
  metadata?: Record<string, any>;
  ai_metadata?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
    model?: string;
    response_time?: number;
    conversation_id?: string;
    [key: string]: any;
  }; // AI相关元数据
}

export enum SenderType {
  AGENT = 'agent',
  CUSTOMER = 'customer',
  SYSTEM = 'system',
  AI = 'ai',
  BOT = 'bot'
}

export enum ContentType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  VOICE = 'voice',
  VIDEO = 'video',
  EMOJI = 'emoji',
  LINK = 'link',
  CARD = 'card',
  LOCATION = 'location',
  CONTACT = 'contact',
  PRODUCT = 'product',
  ORDER = 'order',
  SYSTEM_NOTIFICATION = 'system_notification',
  TYPING_INDICATOR = 'typing_indicator',
  RECALL = 'recall',
  TRANSFER = 'transfer',
  SUMMARY = 'summary',
  EVALUATION = 'evaluation'
}

export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  RECALLED = 'recalled'
}

export enum MessageDirection {
  INCOMING = 'incoming',
  OUTGOING = 'outgoing',
  SYSTEM = 'system'
}

export enum MessageType {
  NORMAL = 'normal',
  AUTOMATIC_REPLY = 'automatic_reply',
  TRANSFER_NOTIFICATION = 'transfer_notification',
  SESSION_TIMEOUT = 'session_timeout',
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  AGENT_STATUS_CHANGE = 'agent_status_change',
  CUSTOMER_STATUS_CHANGE = 'customer_status_change',
  EVALUATION_REQUEST = 'evaluation_request',
  EVALUATION_SUBMIT = 'evaluation_submit',
  AI_RECOMMENDATION = 'ai_recommendation'
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  file_size: number;
  file_type: string;
  thumbnail_url?: string;
  duration?: number;
  width?: number;
  height?: number;
  upload_status?: UploadStatus;
  upload_progress?: number;
  // 兼容现有字段
  type?: 'image' | 'document' | 'file';
  size?: number;
}

export enum UploadStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface MentionUser {
  user_id: string;
  user_name: string;
  display_text?: string;
  start_index?: number;
  length?: number;
}

export interface MessageFilter {
  conversation_id: string;
  start_time?: string;
  end_time?: string;
  sender_type?: SenderType[];
  content_type?: ContentType[];
  keyword?: string;
  status?: MessageStatus[];
}

export interface MessageListResponse {
  items: Message[];
  total: number;
  has_more: boolean;
  next_cursor?: string;
  prev_cursor?: string;
}

export interface SendMessageRequest {
  conversation_id: string;
  content: string;
  content_type: ContentType;
  attachments?: Attachment[];
  quoted_message_id?: string;
  mention_users?: MentionUser[];
  metadata?: Record<string, any>;
}

export interface SendMessageResponse {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_type: SenderType;
  content: string;
  content_type: ContentType;
  status: MessageStatus;
  created_at: string;
  attachments?: Attachment[];
}

export interface BatchSendMessageRequest {
  conversation_ids: string[];
  content: string;
  content_type: ContentType;
  attachments?: Attachment[];
  exclude_agent_ids?: string[];
  exclude_department_ids?: string[];
  include_agent_ids?: string[];
  include_department_ids?: string[];
}

export interface BatchSendMessageResponse {
  success_count: number;
  failed_count: number;
  failed_conversations?: FailedConversation[];
}

export interface FailedConversation {
  conversation_id: string;
  error_code: string;
  error_message: string;
}

export interface RecallMessageRequest {
  message_id: string;
  reason?: string;
}

export interface MarkMessageReadRequest {
  message_ids: string[];
}

export interface MarkMessageReadResponse {
  success_count: number;
  failed_count: number;
  failed_ids?: string[];
}

export interface DeleteMessageRequest {
  message_id: string;
  delete_type: DeleteType;
}

export enum DeleteType {
  SELF = 'self',
  ALL = 'all'
}

export interface ForwardMessageRequest {
  message_id: string;
  target_conversation_ids: string[];
  include_attachments?: boolean;
  add_prefix?: boolean;
  prefix_text?: string;
}

export interface ForwardMessageResponse {
  success_count: number;
  failed_count: number;
  new_message_ids?: Record<string, string>; // target_conversation_id -> new_message_id
  failed_conversations?: FailedConversation[];
}

export interface MessageStatistics {
  total_messages: number;
  today_messages: number;
  unread_messages: number;
  by_sender_type: MessageCountBySenderType[];
  by_content_type: MessageCountByContentType[];
  hourly_distribution: HourlyMessageDistribution[];
}

export interface MessageCountBySenderType {
  sender_type: SenderType;
  count: number;
  percentage: number;
}

export interface MessageCountByContentType {
  content_type: ContentType;
  count: number;
  percentage: number;
}

export interface HourlyMessageDistribution {
  hour: number;
  count: number;
  incoming_count: number;
  outgoing_count: number;
}

export interface TypingIndicator {
  conversation_id: string;
  user_id: string;
  user_name: string;
  user_type: SenderType;
  is_typing: boolean;
  timestamp: number;
}

export interface QuickReply {
  id: string;
  title: string;
  content: string;
  content_type: ContentType;
  tags?: string[];
  usage_count?: number;
  created_at: string;
  updated_at: string;
  department_id?: string;
  is_public?: boolean;
  created_by?: string;
}