export interface Message {
  id: string;
  conversation_id: string;
  content: string;
  sender_type: 'ai' | 'customer' | 'service';
  message_type: 'text' | 'image' | 'file' | 'system';
  created_at: string;
  updated_at?: string;
  // 可选的附件信息
  attachments?: Array<{
    type: 'image' | 'document' | 'file';
    url: string;
    name?: string;
    size?: number;
  }>;
  // 消息状态（前端使用）
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
}