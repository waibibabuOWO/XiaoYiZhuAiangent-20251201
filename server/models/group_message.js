// 群聊消息模型定义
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

// 定义群聊消息模式
const groupMessageSchema = new mongoose.Schema({
  // 群聊关联
  group_chat_id: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupChat', required: true },
  
  // 消息内容
  content: { type: String, required: true },
  
  // 发送者信息
  sender_type: {
    type: String,
    enum: ['ai', 'customer', 'merchant', 'system', 'bot'],
    required: true
  },
  sender_id: { type: String, required: true },
  sender_name: { type: String, required: true },
  sender_avatar: { type: String },
  
  // 消息类型
  content_type: {
    type: String,
    enum: ['text', 'image', 'file', 'voice', 'video', 'emoji', 'link', 'card', 'location', 'contact', 'product', 'order', 'system_notification', 'typing_indicator', 'recall', 'summary', 'evaluation', 'coupon', 'promotion'],
    required: true
  },
  
  // 消息状态
  status: {
    type: String,
    enum: ['sending', 'sent', 'delivered', 'read', 'failed', 'recalled'],
    default: 'sent'
  },
  
  // 已读信息
  read_at: { type: Date },
  read_by: [{
    user_id: { type: String, required: true },
    user_name: { type: String, required: true },
    read_at: { type: Date, default: Date.now }
  }],
  
  // 附加信息
  attachments: [attachmentSchema],
  quoted_message_id: { type: mongoose.Schema.Types.ObjectId, ref: 'GroupMessage' },
  quoted_message: { type: mongoose.Schema.Types.Mixed },
  mention_users: [mentionUserSchema],
  
  // 撤回信息
  is_recalled: { type: Boolean, default: false },
  recall_reason: { type: String },
  recalled_at: { type: Date },
  recall_operator_id: { type: String },
  recall_operator_name: { type: String },
  
  // 消息方向
  message_direction: {
    type: String,
    enum: ['incoming', 'outgoing', 'system'],
    required: true
  },
  
  // 消息类型
  message_type: {
    type: String,
    enum: ['normal', 'automatic_reply', 'system_announcement', 'ai_recommendation', 'coupon_notification', 'promotion_notification'],
    default: 'normal'
  },
  
  // AI相关元数据
  ai_metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      prompt_tokens: 0,
      completion_tokens: 0,
      model: '',
      response_time: 0, // 响应时间（毫秒）
      coze_request_id: '',
      coze_response_id: ''
    }
  },
  
  // 业务相关数据
  business_data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // 时间戳
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
groupMessageSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出群聊消息模型
const GroupMessage = mongoose.model('GroupMessage', groupMessageSchema);
module.exports = GroupMessage;