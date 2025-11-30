// 商品模型定义
const mongoose = require('mongoose');

// 定义商品规格子模式
const specSchema = new mongoose.Schema({
  name: { type: String },
  value: { type: String }
}, { _id: false });

// 定义商品模式
const productSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  platform_product_id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  original_price: { type: Number },
  stock: { type: Number, default: 0 },
  images: { type: [String], default: [] },
  category: { type: String },
  tags: { type: [String], default: [] },
  specs: [specSchema],
  is_active: { type: Boolean, default: true },
  last_synced_at: { type: Date },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
productSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出商品模型
const Product = mongoose.model('Product', productSchema);
module.exports = Product;