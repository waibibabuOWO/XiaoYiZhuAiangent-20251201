// 用户模型定义
const mongoose = require('mongoose');

// 定义用户模式
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password_hash: {
    type: String,
    required: true
  },
  name: {
    type: String,
    trim: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['admin', 'shop_owner', 'service_manager', 'ops_manager', 'user'],
    default: 'user'
  },
  shop_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop'
  },
  avatar_url: {
    type: String,
    trim: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  last_login_at: {
    type: Date
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'pending'],
    default: 'active'
  },
  nickname: {
    type: String,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  department_id: {
    type: String,
    trim: true
  },
  department_name: {
    type: String,
    trim: true
  },
  position: {
    type: String,
    trim: true
  },
  skills: {
    type: [String],
    default: []
  },
  online_status: {
    type: String,
    enum: ['online', 'away', 'busy', 'offline'],
    default: 'offline'
  },
  settings: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

// 更新updated_at字段
userSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出用户模型
const User = mongoose.model('User', userSchema);
module.exports = User;