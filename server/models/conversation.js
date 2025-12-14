// 会话模型定义
const mongoose = require('mongoose');

// 定义会话模式
const conversationSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: false },
  customer_user_id: { type: String, required: false }, // 平台用户ID
  customer_name: { type: String, required: false },
  customer_phone: { type: String },
  category_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' }, // 分类ID
  status: { 
    type: String, 
    enum: ['active', 'closed', 'transferred', 'archived'], 
    default: 'active' 
  },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // 分配的人工客服
  ai_handled: { type: Boolean, default: true }, // 是否AI处理
  satisfaction_score: { type: Number }, // 满意度评分
  tags: { type: mongoose.Schema.Types.Mixed, default: [] }, // 会话标签
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
  // 扩展字段
  user_avatar: { type: String },
  last_message: { type: String },
  last_message_at: { type: Date },
  unread_count: { type: Number, default: 0 },
  is_pinned: { type: Boolean, default: false },
  rating_comment: { type: String },
  customer_info: { 
    type: mongoose.Schema.Types.Mixed, 
    default: { 
      name: '',
      phone: '',
      email: '',
      avatar: '',
      region: '',
      device_info: ''
    } 
  },
  related: { 
    type: mongoose.Schema.Types.Mixed, 
    default: { 
      product_id: '',
      product_name: '',
      order_id: '',
      order_no: '',
      store_id: '',
      store_name: ''
    } 
  },
  // 新增字段 - 对话功能增强
  title: { type: String }, // 对话标题
  type: { 
    type: String, 
    enum: ['user_ai', 'user_merchant', 'mixed'], 
    default: 'user_ai' 
  }, // 对话类型
  participants: [{ // 参与者列表
    user_id: { type: String, required: true },
    user_name: { type: String, required: true },
    user_type: { 
      type: String, 
      enum: ['customer', 'merchant', 'ai'], 
      required: true 
    }, // 用户类型
    joined_at: { type: Date, default: Date.now },
    last_read_at: { type: Date } // 最后阅读时间
  }],
  metadata: { 
    type: mongoose.Schema.Types.Mixed, 
    default: { 
      // 增强的元数据
      auto_generated_title: true, // 标题是否自动生成
      last_ai_response_at: null, // 最后一次AI响应时间
      total_messages: 0, // 对话总消息数
      customer_message_count: 0, // 用户消息数
      ai_message_count: 0, // AI消息数
      merchant_message_count: 0 // 商家消息数
    } 
  }
});

// 更新updated_at字段
conversationSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出会话模型
const Conversation = mongoose.model('Conversation', conversationSchema);
module.exports = Conversation;