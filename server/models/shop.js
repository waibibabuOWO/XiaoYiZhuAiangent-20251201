// 商家模型定义
const mongoose = require('mongoose');

// 定义商家模式
const shopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  platform: {
    type: String,
    enum: ['shopify', 'taobao', 'jd', 'pdd'],
    default: 'taobao'
  },
  platform_shop_id: {
    type: String,
    trim: true
  },
  access_token: {
    type: String,
    trim: true
  },
  webhook_url: {
    type: String,
    trim: true
  },
  settings: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  subscription_plan: {
    type: String,
    enum: ['basic', 'pro', 'enterprise'],
    default: 'basic'
  },
  subscription_expires_at: {
    type: Date
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// 更新updated_at字段
shopSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出商家模型
const Shop = mongoose.model('Shop', shopSchema);
module.exports = Shop;