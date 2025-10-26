export interface Conversation {
  id: string;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string;
  status: 'active' | 'closed' | 'transferring';
  created_at: string;
  updated_at?: string;
  last_message_time: string;
  last_message: string;
  unread_count: number;
  ai_handled: boolean;
  satisfaction_score?: number;
  tags?: string[];
  // 对话统计信息
  message_count?: number;
  duration_seconds?: number;
  // 转接信息
  transferred_to?: string;
  transferred_at?: string;
  // 会话总结
  summary?: string;
}