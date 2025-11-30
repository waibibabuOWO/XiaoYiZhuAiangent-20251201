// 导入所需的依赖
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 配置中间件
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 连接数据库
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// 导入模型
const User = require('./models/user');
const AIConfig = require('./models/aiconfig');
// Order 模型
const Order = require('./models/order');

// 导入服务
const { CozeService } = require('./services/coze.service');
const cozeService = new CozeService();

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// 验证JWT令牌
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: '未授权访问' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: '无效的令牌' });
  }
};

// API路由前缀
const apiPrefix = '/api';

// 认证路由
app.post(`${apiPrefix}/auth/login`, async (req, res) => {
  try {
    // 从请求中获取email和password，忽略username字段
    const { email, password } = req.body;

    // 查找用户
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: '邮箱或密码错误' });
    }

    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: '邮箱或密码错误' });
    }

    // 生成令牌 - 前端期望access_token
    const access_token = generateToken(user);
    // 生成刷新令牌
    const refresh_token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' } // 刷新令牌有效期7天
    );

    // 更新最后登录时间
    user.last_login_at = new Date();
    await user.save();

    // 返回用户信息和令牌，使用前端期望的格式
    res.json({
      access_token,
      refresh_token,
      expires_in: 3600, // 1小时
      token_type: 'Bearer',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        username: user.username,
        shop_id: user.shop_id,
        status: user.status,
        nickname: user.nickname,
        online_status: user.online_status
      }
    });
  } catch (error) {
    console.error('登录失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取当前用户信息
app.get(`${apiPrefix}/auth/me`, verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password_hash');
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json({ user });
  } catch (error) {
    console.error('获取用户信息失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 修改密码
app.put(`${apiPrefix}/users/change-password`, verifyToken, async (req, res) => {
  try {
    const { old_password, new_password } = req.body;
    
    if (!old_password || !new_password) {
      return res.status(400).json({ message: '旧密码和新密码不能为空' });
    }
    
    // 查找用户
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 验证旧密码
    const isMatch = await bcrypt.compare(old_password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: '旧密码错误' });
    }
    
    // 加密新密码并保存
    user.password_hash = await bcrypt.hash(new_password, 10);
    await user.save();
    
    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码失败:', error.message);
    res.status(500).json({ message: '修改密码失败', error: error.message });
  }
});

// 注册路由
app.post(`${apiPrefix}/auth/register`, async (req, res) => {
  try {
    const { email, password, username, name } = req.body;

    // 检查用户是否已存在
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: '邮箱或用户名已被使用' });
    }

    // 密码加密
    const password_hash = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      email,
      password_hash,
      username,
      name: name || username,
      role: 'user', // 默认普通用户
      status: 'active'
    });

    // 生成令牌
    const access_token = generateToken(user);
    const refresh_token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      access_token,
      refresh_token,
      expires_in: 3600,
      token_type: 'Bearer',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        username: user.username,
        status: user.status
      }
    });
  } catch (error) {
    console.error('注册失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 刷新令牌路由
app.post(`${apiPrefix}/auth/refresh`, async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(401).json({ message: '刷新令牌缺失' });
    }

    // 验证刷新令牌
    const decoded = jwt.verify(refresh_token, JWT_SECRET);

    // 查找用户
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: '用户不存在' });
    }

    // 生成新的访问令牌
    const access_token = generateToken(user);

    res.json({
      access_token,
      refresh_token,
      expires_in: 3600,
      token_type: 'Bearer'
    });
  } catch (error) {
    console.error('刷新令牌失败:', error.message);
    res.status(401).json({ message: '无效的刷新令牌' });
  }
});

// 退出登录路由
app.post(`${apiPrefix}/auth/logout`, verifyToken, async (req, res) => {
  try {
    // 这里可以添加令牌黑名单逻辑，目前简单返回成功
    res.json({ success: true, message: '退出登录成功' });
  } catch (error) {
    console.error('退出登录失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 验证令牌路由
app.get(`${apiPrefix}/auth/validate-token`, verifyToken, async (req, res) => {
  try {
    res.json({ valid: true });
  } catch (error) {
    console.error('验证令牌失败:', error.message);
    res.status(401).json({ valid: false });
  }
});

// 用户管理路由

// 获取用户列表
app.get(`${apiPrefix}/users`, verifyToken, async (req, res) => {
  try {
    // 只有管理员可以访问
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: '无权限访问' });
    }
    
    const users = await User.find().select('-password_hash');
    res.json({ users });
  } catch (error) {
    console.error('获取用户列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 创建用户
app.post(`${apiPrefix}/users`, verifyToken, async (req, res) => {
  try {
    // 只有管理员可以访问
    const currentUser = await User.findById(req.user.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({ message: '无权限访问' });
    }
    
    const { email, password, username, name, role = 'user' } = req.body;
    
    if (!email || !password || !username) {
      return res.status(400).json({ message: '邮箱、密码和用户名不能为空' });
    }
    
    // 检查用户是否已存在
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: '邮箱或用户名已被使用' });
    }
    
    // 密码加密
    const password_hash = await bcrypt.hash(password, 10);
    
    // 创建用户
    const user = await User.create({
      email,
      password_hash,
      username,
      name: name || username,
      role,
      status: 'active'
    });
    
    res.json({ 
      message: '用户创建成功',
      user: { ...user.toObject(), password_hash: undefined } 
    });
  } catch (error) {
    console.error('创建用户失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除用户
app.delete(`${apiPrefix}/users/:id`, verifyToken, async (req, res) => {
  try {
    // 只有管理员可以访问
    const currentUser = await User.findById(req.user.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({ message: '无权限访问' });
    }
    
    // 不能删除自己
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: '不能删除自己的账号' });
    }
    
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.json({ message: '用户删除成功' });
  } catch (error) {
    console.error('删除用户失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// AI消息处理路由
app.post(`${apiPrefix}/ai/chat`, async (req, res) => {
  try {
    const { message, conversationId, userInfo } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: '消息内容不能为空' });
    }
    
    // 调用Coze API
    const response = await cozeService.sendMessage(message, conversationId, userInfo);
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('AI聊天请求失败:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'AI聊天请求失败',
      error: error.message
    });
  }
});

// 获取AI配置路由
app.get(`${apiPrefix}/ai/config`, verifyToken, async (req, res) => {
  try {
    const { shop_id } = req.user;
    
    // 获取店铺的AI配置
    const config = await AIConfig.findOne({ shop_id });
    
    res.json({
      success: true,
      data: config || {}
    });
  } catch (error) {
    console.error('获取AI配置失败:', error.message);
    res.status(500).json({ 
      success: false, 
      message: '获取AI配置失败',
      error: error.message
    });
  }
});

// 更新AI配置路由
app.put(`${apiPrefix}/ai/config`, verifyToken, async (req, res) => {
  try {
    const { shop_id } = req.user;
    const configData = req.body;
    
    // 更新或创建AI配置
    const config = await AIConfig.findOneAndUpdate(
      { shop_id },
      configData,
      { upsert: true, new: true }
    );
    
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('更新AI配置失败:', error.message);
    res.status(500).json({ 
      success: false, 
      message: '更新AI配置失败',
      error: error.message
    });
  }
});

// 订单相关路由
// 获取订单列表
app.get('/api/orders', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user.id }).sort({ created_at: -1 });
    res.json({
      orders,
      total: orders.length,
      page: 1,
      page_size: orders.length
    });
  } catch (error) {
    console.error('获取订单列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取订单详情
app.get('/api/orders/:id', verifyToken, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    res.json({ order });
  } catch (error) {
    console.error('获取订单详情失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取订单统计信息
app.get('/api/orders/statistics', verifyToken, async (req, res) => {
  try {
    const userOrders = await Order.find({ user_id: req.user.id });
    
    // 统计各状态订单数量
    const stats = {
      pending_payment: 0,
      paid: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      refunded: 0,
      total: userOrders.length
    };
    
    userOrders.forEach(order => {
      if (stats.hasOwnProperty(order.status)) {
        stats[order.status]++;
      }
    });
    
    res.json(stats);
  } catch (error) {
    console.error('获取订单统计信息失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 基本路由
app.get('/', (req, res) => {
  res.json({ message: 'Express服务器正在运行' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: '服务器错误', error: process.env.NODE_ENV === 'development' ? err.message : {} });
});

// 设置端口
const PORT = process.env.PORT || 5000;

// 启动服务器
const startServer = async () => {
  try {
    // 连接数据库
    await connectDB();
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Error starting server: ${error.message}`);
  }
};

// 启动服务器
startServer();