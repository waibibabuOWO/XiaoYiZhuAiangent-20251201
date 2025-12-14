// 操作日志模型定义
const mongoose = require('mongoose');

// 定义操作日志模式
const logSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user_name: { type: String, required: true },
  action: { type: String, required: true }, // 操作类型，如'login', 'create_conversation', 'update_settings'等
  target_type: { type: String }, // 操作对象类型，如'conversation', 'user', 'product'等
  target_id: { type: mongoose.Schema.Types.ObjectId }, // 操作对象ID
  details: { type: mongoose.Schema.Types.Mixed, default: {} }, // 操作详情
  ip_address: { type: String }, // 操作IP地址
  user_agent: { type: String }, // 用户代理信息
  result: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' }, // 操作结果
  error_message: { type: String }, // 错误信息（如果操作失败）
  created_at: { type: Date, default: Date.now } // 操作时间
});

// 导出操作日志模型
const Log = mongoose.model('Log', logSchema);
module.exports = Log;