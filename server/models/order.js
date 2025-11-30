// 订单模型定义
const mongoose = require('mongoose');

// 定义订单商品子模式
const orderItemSchema = new mongoose.Schema({
  product_id: { type: String, required: true },
  product_name: { type: String, required: true },
  product_image: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unit_price: { type: Number, required: true, min: 0 },
  specs: { type: mongoose.Schema.Types.Mixed, default: [] }
}, { _id: false });

// 定义收货地址子模式
const shippingAddressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  province: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  detail_address: { type: String, required: true },
  zip_code: { type: String }
}, { _id: false });

// 定义订单模式
const orderSchema = new mongoose.Schema({
  shop_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  platform_order_id: { type: String, required: true },
  customer_user_id: { type: String, required: true },
  customer_name: { type: String, required: true },
  total_amount: { type: Number, required: true, min: 0 },
  status: { type: String, default: 'pending_payment' }, // 状态: pending_payment, paid, processing, shipped, delivered, cancelled, refunded
  items: [orderItemSchema],
  shipping_address: shippingAddressSchema,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// 更新updated_at字段
orderSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// 导出订单模型
const Order = mongoose.model('Order', orderSchema);
module.exports = Order;