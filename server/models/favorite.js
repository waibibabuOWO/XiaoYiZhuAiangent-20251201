// 收藏模型定义
const mongoose = require('mongoose');

// 定义收藏模式
const favoriteSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
favoriteSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出收藏模型
const Favorite = mongoose.model('Favorite', favoriteSchema);
module.exports = Favorite;