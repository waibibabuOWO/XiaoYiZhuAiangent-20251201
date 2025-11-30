// AI配置模型定义
const mongoose = require('mongoose');

// 定义AI配置模式
const aiConfigSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  model_name: { type: String, default: 'gpt-3.5-turbo' },
  temperature: { type: Number, default: 0.7 },
  max_tokens: { type: Number, default: 500 },
  prompt_templates: { type: mongoose.Schema.Types.Mixed, default: {} },
  handoff_triggers: { type: mongoose.Schema.Types.Mixed, default: [] },
  product_knowledge_base: { type: mongoose.Schema.Types.Mixed, default: {} },
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
aiConfigSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出AI配置模型
const AIConfig = mongoose.model('AIConfig', aiConfigSchema);
module.exports = AIConfig;