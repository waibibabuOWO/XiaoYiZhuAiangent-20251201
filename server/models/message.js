// 消息模型定义
const mongoose = require('mongoose');

// 定义附件子模式
const attachmentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  file_size: { type: Number, required: true },
  file_type: { type: String, required: true },
  thumbnail_url: { type: String },
  duration: { type: Number },
  width: { type: Number },
  height: { type: Number },
  upload_status: { 
    type: String, 
    enum: ['pending', 'uploading', 'completed', 'failed'], 
    default: 'completed' 
  },
  upload_progress: { type: Number, default: 100 } // 默认100表示已完成
}, { _id: false });

// 定义提及用户子模式
const mentionUserSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  user_name: { type: String, required: true },
  display_text: { type: String },
  start_index: { type: Number },
  length: { type: Number }
}, { _id: false });

// 定义消息模式
const messageSchema = new mongoose.Schema({
  conversation_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  content: { type: String, required: true },
  sender_type: { 
    type: String, 
    enum: ['ai', 'customer', 'service', 'agent', 'system', 'bot'], 
    required: true 
  },
  sender_id: { type: String, required: true },
  sender_name: { type: String, required: true },
  content_type: { 
    type: String, 
    enum: ['text', 'image', 'file', 'voice', 'video', 'emoji', 'link', 'card', 'location', 'contact', 'product', 'order', 'system_notification', 'typing_indicator', 'recall', 'transfer', 'summary', 'evaluation'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['sending', 'sent', 'delivered', 'read', 'failed', 'recalled'], 
    default: 'sent' 
  },
  read_at: { type: Date },
  read_by: [{ // 已读用户列表
    user_id: { type: String, required: true },
    user_name: { type: String, required: true },
    read_at: { type: Date, default: Date.now }
  }],
  attachments: [attachmentSchema],
  quoted_message_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  quoted_message: { type: mongoose.Schema.Types.Mixed },
  mention_users: [mentionUserSchema],
  is_recalled: { type: Boolean, default: false },
  recall_reason: { type: String },
  recalled_at: { type: Date },
  recall_operator_id: { type: String },
  recall_operator_name: { type: String },
  message_direction: { 
    type: String, 
    enum: ['incoming', 'outgoing', 'system'], 
    required: true 
  },
  message_type: { 
    type: String, 
    enum: ['normal', 'automatic_reply', 'transfer_notification', 'session_timeout', 'system_announcement', 'agent_status_change', 'customer_status_change', 'evaluation_request', 'evaluation_submit', 'ai_recommendation'], 
    default: 'normal' 
  },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  // 新增字段 - AI相关元数据
  ai_metadata: { 
    type: mongoose.Schema.Types.Mixed, 
    default: { 
      prompt_tokens: 0,
      completion_tokens: 0,
      model: '',
      response_time: 0 // 响应时间（毫秒）
    } 
  },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
messageSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出消息模型
const Message = mongoose.model('Message', messageSchema);
module.exports = Message;