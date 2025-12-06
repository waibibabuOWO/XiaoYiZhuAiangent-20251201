// AI分析数据模型定义
const mongoose = require('mongoose');

// 定义AI分析数据模式
const aiAnalyticsSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  date: { type: Date, required: true },
  total_conversations: { type: Number, default: 0 },
  ai_handled_conversations: { type: Number, default: 0 },
  ai_conversion_rate: { type: Number, default: 0 },
  common_intents: { type: mongoose.Schema.Types.Mixed, default: {} },
  handoff_reasons: { type: mongoose.Schema.Types.Mixed, default: {} },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
aiAnalyticsSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出AI分析数据模型
const AIAnalytics = mongoose.model('ai_analytics', aiAnalyticsSchema);
module.exports = AIAnalytics;