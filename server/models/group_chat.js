// 群聊模型定义
const mongoose = require('mongoose');

// 定义群聊成员子模式
const groupMemberSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  user_name: { type: String, required: true },
  user_type: {
    type: String,
    enum: ['customer', 'merchant', 'ai'],
    required: true
  },
  joined_at: { type: Date, default: Date.now },
  last_read_at: { type: Date },
  role: {
    type: String,
    enum: ['member', 'admin', 'readonly_admin'],
    default: 'member'
  },
  avatar: { type: String },
  unread_count: { type: Number, default: 0 }
}, { _id: false });

// 定义群聊设置子模式
const groupSettingSchema = new mongoose.Schema({
  allow_ai_response: { type: Boolean, default: true },
  allow_user_message: { type: Boolean, default: true },
  allow_merchant_message: { type: Boolean, default: false }, // 商家默认只读
  auto_generate_title: { type: Boolean, default: true },
  max_members: { type: Number, default: 1000 },
  enable_history: { type: Boolean, default: true },
  enable_notifications: { type: Boolean, default: true }
}, { _id: false });

// 定义群聊优惠券子模式
const couponSchema = new mongoose.Schema({
  coupon_id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  discount: { type: Number, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  terms: { type: String },
  status: { type: String, enum: ['active', 'expired', 'disabled'], default: 'active' }
}, { _id: false });

// 定义群聊模式
const groupChatSchema = new mongoose.Schema({
  // 基础信息
  name: { type: String, required: true },
  description: { type: String },
  avatar: { type: String },
  status: {
    type: String,
    enum: ['active', 'closed', 'archived'],
    default: 'active'
  },
  
  // 关联信息
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  product_name: { type: String, required: true },
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  merchant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  merchant_name: { type: String, required: true },
  
  // 成员信息
  members: [groupMemberSchema],
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // 群聊设置
  settings: groupSettingSchema,
  
  // AI相关
  ai_agent_id: { type: String },
  ai_agent_name: { type: String, default: '智能客服' },
  
  // 优惠券/活动信息
  coupons: [couponSchema],
  current_promotions: [{
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String },
    start_time: { type: Date },
    end_time: { type: Date },
    status: { type: String, enum: ['active', 'upcoming', 'ended'], default: 'active' }
  }],
  
  // 统计信息
  statistics: {
    total_members: { type: Number, default: 0 },
    total_messages: { type: Number, default: 0 },
    last_message_at: { type: Date },
    last_message: { type: String },
    user_message_count: { type: Number, default: 0 },
    ai_message_count: { type: Number, default: 0 },
    merchant_message_count: { type: Number, default: 0 }
  },
  
  // 时间戳
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
groupChatSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 更新统计信息
groupChatSchema.methods.updateStatistics = async function() {
  const Message = require('./group_message');
  const messageCount = await Message.countDocuments({ group_chat_id: this._id });
  const lastMessage = await Message.findOne({ group_chat_id: this._id })
    .sort({ created_at: -1 })
    .limit(1);
  
  this.statistics.total_messages = messageCount;
  if (lastMessage) {
    this.statistics.last_message_at = lastMessage.created_at;
    this.statistics.last_message = lastMessage.content;
  }
};

// 导出群聊模型
const GroupChat = mongoose.model('GroupChat', groupChatSchema);
module.exports = GroupChat;