// 分类模型定义
const mongoose = require('mongoose');

// 定义分类模式
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  color: { type: String, default: '#3f51b5' },
  description: { type: String },
  user_id: { type: String, required: true }, // 分类所属用户
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
categorySchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出分类模型
const Category = mongoose.model('Category', categorySchema);
module.exports = Category;
