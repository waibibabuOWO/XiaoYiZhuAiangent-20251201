// 导入所需模块
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const WebSocket = require('ws');
const http = require('http');

// 创建uploads目录（如果不存在）
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 配置multer存储
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// 加载环境变量
const envPath = path.resolve(__dirname, '.env');
dotenv.config({ path: envPath });
console.log('Loaded .env file from:', envPath);

// 创建Express应用
const app = express();

// 调试中间件：打印所有请求的URL
app.use((req, res, next) => {
  console.log('Received request:', req.method, req.originalUrl);
  next();
});

// 配置中间件
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// 导入模型
const User = require('./models/user');
const AIConfig = require('./models/aiconfig');
const AIAnalytics = require('./models/ai_analytics');
const Product = require('./models/product');

const Order = require('./models/order');
const Category = require('./models/category');

const Conversation = require('./models/conversation');
const Message = require('./models/message');

// 连接数据库
const connectDB = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou';
    console.log('MongoDB URI:', mongoUri);
    
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000, // 10秒超时
      socketTimeoutMS: 10000,
      connectTimeoutMS: 10000
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`MongoDB Database: ${conn.connection.db.name}`);
    
    // 调试：打印所有用户信息
    try {
      const users = await User.find({});
      console.log('All users in database:', users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('Full error:', error);
    console.error('Error code:', error.code);
    console.error('Error name:', error.name);
    console.warn('Server will continue running without MongoDB connection');
    // 不退出进程，让服务器继续运行
  }
};

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, shop_id: user.shop_id },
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
    return res.status(401).json({ message: '无效的令牌' });
  }
};

// 导入服务
const { CozeService } = require('./services/coze.service');
const cozeService = new CozeService();

// Analytics路由
app.get('/api/analytics/ai', verifyToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const shopId = req.user.shop_id;

    let query = { shop_id: shopId };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else {
      // 默认获取过去7天的数据
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      query.date = { $gte: sevenDaysAgo };
    }

    const analytics = await AIAnalytics.find(query)
      .sort({ date: 1 })
      .select('-_id -shop_id -__v');

    res.status(200).json(analytics);
  } catch (error) {
    console.error('获取AI分析数据失败:', error);
    res.status(500).json({ message: '获取AI分析数据失败', error: error.message });
  }
});

// API路由前缀
const apiPrefix = '/api'; // 与前端保持一致，使用/api前缀

// 测试端点：获取所有用户（仅用于开发调试）
app.get(`${apiPrefix}/test/users`, async (req, res) => {
  try {
    const users = await User.find({});
    console.log('All users in database:', users);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: '获取用户失败', error: error.message });
  }
});

// 认证路由
app.post(`${apiPrefix}/auth/login`, async (req, res) => {
  try {
    // 调试日志：打印请求体
    console.log('Login request body:', req.body);
    
    // 从请求中获取email和password，同时支持username字段作为邮箱
    let { email, password, username } = req.body;
    
    // 如果没有提供email字段，使用username作为email
    email = email || username;
    console.log('Login using email:', email);

    // 检查数据库连接状态
    const dbState = mongoose.connection.readyState;
    console.log('Database connection state:', dbState);
    
    if (dbState !== 1) { // 0: disconnected, 1: connected, 2: connecting, 3: disconnecting
      console.error('Database connection error - state:', dbState);
      return res.status(503).json({ message: '数据库连接失败，请稍后再试' });
    }

    // 查找用户 - 同时支持email和username字段
    let user = await User.findOne({ email });
    
    // 如果通过email没有找到用户，尝试通过username查找
    if (!user) {
      console.log('User not found by email, trying username:', email);
      user = await User.findOne({ username: email });
    }
    
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ message: '邮箱或密码错误' });
    }
    
    console.log('User found:', user.email || user.username);

    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      console.log('Password mismatch for user:', user.email || user.username);
      return res.status(401).json({ message: '邮箱或密码错误' });
    }
    
    console.log('Login successful for user:', user.email || user.username);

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
    if (error.message.includes('buffering timed out')) {
      // 数据库操作超时错误
      res.status(503).json({ message: '数据库连接失败，请稍后再试' });
    } else {
      res.status(500).json({ message: '服务器错误', error: error.message });
    }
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

// 获取当前用户个人信息（兼容前端/profile路径）
app.get(`${apiPrefix}/users/profile`, verifyToken, async (req, res) => {
  try {
    console.log('收到获取当前用户个人信息请求');
    console.log('请求头Authorization:', req.headers.authorization);
    console.log('解析后的用户信息:', req.user);
    
    // 查找当前用户
    const user = await User.findById(req.user.id);
    if (!user) {
      console.log('获取用户信息失败: 用户不存在', req.user.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 构建返回的用户信息
    const userInfo = {
      id: user._id,
      username: user.username,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role,
      status: user.status,
      department_id: user.department_id,
      department_name: user.department_name,
      position: user.position,
      skills: user.skills,
      created_at: user.created_at,
      updated_at: user.updated_at,
      last_login_at: user.last_login_at,
      online_status: user.online_status
    };
    
    console.log('获取当前用户个人信息成功:', user._id, '用户信息:', userInfo);
    res.json({ user: userInfo });
  } catch (error) {
    console.error('获取当前用户个人信息失败:', error);
    res.status(500).json({ message: '获取当前用户个人信息失败', error: error.message });
  }
});

// 更新当前用户个人信息（兼容前端/profile路径）
app.put(`${apiPrefix}/users/profile`, verifyToken, async (req, res) => {
  try {
    console.log('收到更新当前用户个人信息请求:', req.user.id, '数据:', req.body);
    
    // 查找当前用户
    const user = await User.findById(req.user.id);
    if (!user) {
      console.log('更新用户信息失败: 用户不存在', req.user.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 允许更新的字段
    const allowedFields = ['name', 'nickname', 'email', 'phone', 'avatar_url', 'bio', 'gender', 'birthdate', 'address', 'company', 'position', 'industry', 'website', 'social_links'];
    
    // 只更新允许的字段
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
        console.log('更新字段:', field, '值:', req.body[field]);
      }
    }
    
    // 保存更新后的用户信息
    await user.save();
    
    // 构建返回的用户信息
    const updatedUserInfo = {
      id: user._id,
      username: user.username,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role,
      status: user.status,
      department_id: user.department_id,
      department_name: user.department_name,
      position: user.position,
      skills: user.skills,
      created_at: user.created_at,
      updated_at: user.updated_at,
      last_login_at: user.last_login_at,
      online_status: user.online_status
    };
    
    console.log('更新当前用户个人信息成功:', user._id, '更新后信息:', updatedUserInfo);
    res.json({ user: updatedUserInfo });
  } catch (error) {
    console.error('更新当前用户个人信息失败:', error);
    res.status(500).json({ message: '更新当前用户个人信息失败', error: error.message });
  }
});

// 更新用户信息
app.put(`${apiPrefix}/users/:id`, verifyToken, async (req, res) => {
  try {
    // 添加日志
    console.log('收到更新用户信息请求:', req.params.id, req.body);
    
    // 确保用户只能更新自己的信息
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      console.log('更新用户信息失败: 无权更新其他用户信息', req.params.id, req.user.id);
      return res.status(403).json({ message: '无权更新其他用户信息' });
    }
    
    const { nickname, email, phone } = req.body;
    
    // 查找用户
    const user = await User.findById(req.params.id);
    if (!user) {
      console.log('更新用户信息失败: 用户不存在', req.params.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 更新用户信息
    if (nickname !== undefined) {
      user.nickname = nickname;
      console.log('更新nickname:', nickname);
    }
    if (email !== undefined) {
      user.email = email;
      console.log('更新email:', email);
    }
    if (phone !== undefined) {
      user.phone = phone;
      console.log('更新phone:', phone);
    }
    
    await user.save();
    console.log('用户信息更新成功:', user._id);
    
    // 返回更新后的用户信息（不包含敏感字段）
    const updatedUser = {
      id: user._id,
      username: user.username,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role,
      status: user.status,
      department_id: user.department_id,
      department_name: user.department_name,
      position: user.position,
      skills: user.skills,
      created_at: user.created_at,
      updated_at: user.updated_at,
      last_login_at: user.last_login_at,
      online_status: user.online_status
    };
    
    res.json({ user: updatedUser });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ message: '更新用户信息失败', error: error.message });
  }
});

// 配置静态文件服务，使上传的头像可以被访问
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 更新用户头像
app.put(`${apiPrefix}/users/:id/avatar`, verifyToken, upload.single('avatar'), async (req, res) => {
  try {
    // 添加日志
    console.log('收到更新用户头像请求:', req.params.id);
    
    // 确保用户只能更新自己的头像
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      console.log('更新用户头像失败: 无权更新其他用户头像', req.params.id, req.user.id);
      return res.status(403).json({ message: '无权更新其他用户头像' });
    }
    
    // 检查是否上传了文件
    if (!req.file) {
      console.log('更新用户头像失败: 未上传文件');
      return res.status(400).json({ message: '请选择要上传的头像文件' });
    }
    
    // 查找用户
    const user = await User.findById(req.params.id);
    if (!user) {
      console.log('更新用户头像失败: 用户不存在', req.params.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 更新头像URL
    const avatarUrl = `/uploads/${req.file.filename}`;
    user.avatar_url = avatarUrl;
    await user.save();
    console.log('用户头像更新成功:', user._id, avatarUrl);
    
    // 返回更新后的用户信息
    const updatedUser = {
      id: user._id,
      username: user.username,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role
    };
    
    res.json({ user: updatedUser });
  } catch (error) {
    console.error('更新用户头像失败:', error);
    res.status(500).json({ message: '更新用户头像失败', error: error.message });
  }
});

// 获取用户信息
app.get(`${apiPrefix}/users/:id`, verifyToken, async (req, res) => {
  try {
    // 添加日志
    console.log('收到获取用户信息请求:', req.params.id, '当前用户:', req.user.id);
    
    // 确保用户只能获取自己的信息，或者是管理员/商家用户
    if (req.params.id !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'shop_owner' && req.user.role !== 'shop_employee') {
      console.log('获取用户信息失败: 无权查看其他用户信息', req.params.id, req.user.id);
      return res.status(403).json({ message: '无权查看其他用户信息' });
    }
    
    // 查找用户
    const user = await User.findById(req.params.id);
    if (!user) {
      console.log('获取用户信息失败: 用户不存在', req.params.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    console.log('获取用户信息成功:', user._id, '用户信息:', {
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url
    });
    
    // 返回用户信息（不包含敏感字段）
    const userInfo = {
      id: user._id,
      username: user.username,
      name: user.name,
      nickname: user.nickname,
      email: user.email,
      phone: user.phone,
      avatar_url: user.avatar_url,
      role: user.role,
      status: user.status,
      department_id: user.department_id,
      department_name: user.department_name,
      position: user.position,
      skills: user.skills,
      created_at: user.created_at,
      updated_at: user.updated_at,
      last_login_at: user.last_login_at,
      online_status: user.online_status
    };
    
    res.json({ user: userInfo });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ message: '获取用户信息失败', error: error.message });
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
    // 调试日志：打印请求体
    console.log('Register request body:', req.body);
    
    const { email, password, username, name, phone, role } = req.body;
    
    // 验证必填字段
    if (!email || !password || !username) {
      console.log('Missing required fields:', { email, password, username });
      return res.status(400).json({ message: '缺少必填字段' });
    }

    // 检查用户是否已存在
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      console.log('User already exists:', { email, username });
      return res.status(400).json({ message: '邮箱或用户名已被使用' });
    }

    // 密码加密
    const password_hash = await bcrypt.hash(password, 10);

    // 验证角色，只允许普通用户和商家角色
    const allowedRoles = ['user', 'shop_owner'];
    const userRole = allowedRoles.includes(role) ? role : 'user';

    // 创建用户
    const user = await User.create({
      email,
      password_hash,
      username,
      name: name || username,
      phone,
      role: userRole,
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

// 搜索用户（包括技能搜索）
app.get(`${apiPrefix}/customers/search`, verifyToken, async (req, res) => {
  try {
    // 检查用户权限（管理员、商家用户可以访问）
    const currentUser = await User.findById(req.user.id);
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'shop_owner' && currentUser.role !== 'shop_employee')) {
      return res.status(403).json({ message: '无权限访问' });
    }
    
    const { keyword, limit = 20 } = req.query;
    
    if (!keyword) {
      return res.status(400).json({ message: '搜索关键词不能为空' });
    }
    
    // 构建搜索条件，搜索name、username、email、phone、skills等字段
    const searchQuery = {
      $or: [
        { name: { $regex: keyword, $options: 'i' } },
        { username: { $regex: keyword, $options: 'i' } },
        { email: { $regex: keyword, $options: 'i' } },
        { phone: { $regex: keyword, $options: 'i' } },
        { skills: { $in: [new RegExp(keyword, 'i')] } }
      ]
    };
    
    // 执行搜索
    const users = await User.find(searchQuery)
      .select('-password_hash')
      .limit(parseInt(limit));
    
    res.json(users);
  } catch (error) {
    console.error('搜索用户失败:', error.message);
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

// 通过用户ID直接添加用户
app.post(`${apiPrefix}/users/by-id`, verifyToken, async (req, res) => {
  try {
    // 只有管理员可以访问
    const currentUser = await User.findById(req.user.id);
    if (!currentUser || currentUser.role !== 'admin') {
      return res.status(403).json({ message: '无权限访问' });
    }
    
    const { user_id, role = 'user' } = req.body;
    
    if (!user_id) {
      return res.status(400).json({ message: '用户ID不能为空' });
    }
    
    // 检查用户是否已存在
    const existingUser = await User.findById(user_id);
    if (existingUser) {
      return res.status(400).json({ message: '用户ID已存在' });
    }
    
    // 生成默认值
    const defaultPassword = '123456'; // 默认密码
    const username = `user_${user_id.substring(0, 8)}`;
    const email = `user_${user_id.substring(0, 8)}@example.com`;
    const name = `用户_${user_id.substring(0, 8)}`;
    
    // 密码加密
    const password_hash = await bcrypt.hash(defaultPassword, 10);
    
    // 创建用户
    const user = await User.create({
      _id: user_id, // 使用提供的用户ID
      email,
      password_hash,
      username,
      name,
      role,
      status: 'active'
    });
    
    res.json({ 
      message: '用户创建成功',
      user: { 
        ...user.toObject(), 
        password_hash: undefined,
        default_password: defaultPassword // 返回默认密码给管理员
      } 
    });
  } catch (error) {
    console.error('通过用户ID创建用户失败:', error.message);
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
    // 支持两种参数命名格式：驼峰式和下划线式
    const message = req.body.message;
    let conversationId = req.body.conversationId || req.body.conversation_id;
    const userInfo = req.body.userInfo;
    
    if (!message) {
      return res.status(400).json({ message: '消息内容不能为空' });
    }
    
    // 如果没有有效的conversationId，创建新的对话记录
    let isNewConversation = false;
    if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
      try {
        // 获取当前用户信息
        const token = req.headers.authorization?.split(' ')[1];
        if (token) {
          // 解析JWT获取用户信息
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          const userId = decoded.sub;
          const user = await User.findById(userId);
          
          // 创建新的对话记录
          const newConversation = await Conversation.create({
            shop_id: user?.shop_id || null,
            customer_user_id: userId || null,
            status: 'active',
            last_message_at: new Date()
          });
          
          conversationId = newConversation._id.toString();
          isNewConversation = true;
          console.log('创建了新的对话记录:', conversationId);
        }
      } catch (authError) {
        console.error('创建新对话失败（认证错误）:', authError.message);
        // 继续使用临时ID，不影响用户体验
      }
    }
    
    // 保存用户消息到数据库
    try {
      // 只有当conversationId是有效的ObjectId时才保存到数据库
      if (mongoose.Types.ObjectId.isValid(conversationId)) {
        const userMessage = await Message.create({
          conversation_id: conversationId,
          content: message,
          sender_type: 'customer',
          sender_id: userInfo?.id || 'anonymous',
          sender_name: userInfo?.name || '匿名用户',
          content_type: 'text',
          message_direction: 'incoming',
          message_type: 'normal'
        });
        console.log('用户消息已保存到数据库:', userMessage._id);
      }
    } catch (dbError) {
      console.error('保存用户消息到数据库失败:', dbError.message);
      // 保存失败不影响主要功能
    }
    
    // 调用Coze API
    const response = await cozeService.sendMessage(message, conversationId, userInfo);
    
    res.json({
      success: true,
      data: {
        ...response,
        conversation_id: conversationId,
        is_new_conversation: isNewConversation
      }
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

// 获取聊天结果路由（用于轮询）
app.get(`${apiPrefix}/ai/chat/:requestId`, async (req, res) => {
  try {
    const requestId = req.params.requestId;
    const conversationId = req.query.conversationId || req.query.conversation_id;
    
    if (!requestId || !conversationId) {
      return res.status(400).json({ message: '请求ID和对话ID不能为空' });
    }
    
    // 调用Coze API获取聊天结果
    const response = await cozeService.getChatResult(requestId, conversationId);
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('获取聊天结果失败:', error.message);
    res.status(500).json({ 
      success: false, 
      message: '获取聊天结果失败',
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

// 对话相关路由
// 创建新对话/通用对话
app.post(`${apiPrefix}/conversations`, verifyToken, async (req, res) => {
  try {
    const { user_id, user_name, user_avatar, initial_message, related } = req.body;
    
    // 使用请求中的用户ID或当前登录用户ID
    const actualUserId = user_id || req.user.id;
    const actualUserName = user_name || `客户-${actualUserId}`;
    
    // 创建新对话
    const conversation = await Conversation.create({
      shop_id: req.user.shop_id,
      customer_user_id: actualUserId,
      customer_name: actualUserName,
      user_id: actualUserId, // 兼容前端字段名
      user_name: actualUserName, // 兼容前端字段名
      related: related || {},
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 如果有初始消息，创建消息记录
    if (initial_message) {
      await Message.create({
        conversation_id: conversation._id,
        content: initial_message,
        sender_type: 'customer', // 使用正确的sender_type值
        sender_id: actualUserId,
        sender_name: actualUserName,
        content_type: 'text', // 使用正确的content_type字段名
        message_direction: 'outgoing', // 添加message_direction字段
        status: 'sent',
        created_at: new Date(),
        updated_at: new Date()
      });
    }
    
    res.status(201).json(conversation);
  } catch (error) {
    console.error('创建咨询会话失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 商家添加用户和智能体对话记录的API端点
app.post(`${apiPrefix}/conversations/with-history`, verifyToken, async (req, res) => {
  try {
    const { user_id, user_name, related, messages } = req.body;
    
    if (!user_id || !user_name) {
      return res.status(400).json({ message: '用户ID和用户名是必填项' });
    }
    
    // 创建新对话
    const conversation = await Conversation.create({
      shop_id: req.user.shop_id,
      customer_user_id: user_id,
      customer_name: user_name,
      user_id: user_id, // 兼容前端字段名
      user_name: user_name, // 兼容前端字段名
      related: related || {},
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 如果有历史消息，批量创建消息记录
    if (messages && Array.isArray(messages)) {
      // 验证每条消息的必填字段
      const validMessages = messages.filter(msg => 
        msg.content && msg.sender_type && msg.sender_id && msg.sender_name && msg.content_type
      );
      
      // 为每条消息添加conversation_id和默认字段
      const formattedMessages = validMessages.map(msg => ({
        conversation_id: conversation._id,
        content: msg.content,
        sender_type: msg.sender_type,
        sender_id: msg.sender_id,
        sender_name: msg.sender_name,
        content_type: msg.content_type,
        message_direction: msg.sender_type === 'customer' ? 'outgoing' : 'incoming',
        status: msg.status || 'sent',
        created_at: msg.created_at ? new Date(msg.created_at) : new Date(),
        updated_at: new Date(),
        attachments: msg.attachments || [],
        metadata: msg.metadata || {}
      }));
      
      // 批量创建消息
      if (formattedMessages.length > 0) {
        await Message.insertMany(formattedMessages);
        
        // 更新会话的最后一条消息
        const lastMessage = formattedMessages.sort((a, b) => b.created_at - a.created_at)[0];
        await Conversation.findByIdAndUpdate(conversation._id, {
          last_message: lastMessage.content,
          last_message_at: lastMessage.created_at,
          updated_at: new Date()
        });
      }
    }
    
    // 返回包含完整信息的对话
    const fullConversation = await Conversation.findById(conversation._id);
    res.status(201).json(fullConversation);
  } catch (error) {
    console.error('创建带历史记录的对话失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});



// 获取对话列表
app.get(`${apiPrefix}/conversations`, verifyToken, async (req, res) => {
  try {
    const { page = 1, page_size = 20, status, with_last_message, customer_user_id } = req.query;
    
    // 根据用户角色构建不同的查询条件
    let query;
    if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
      // 商家用户：可以查看所有属于该店铺的对话
      query = { shop_id: req.user.shop_id };
      
      // 商家可以通过customer_user_id过滤特定用户的对话
      if (customer_user_id) {
        query.customer_user_id = customer_user_id;
      }
    } else {
      // 普通用户：只能查看自己的对话
      query = { user_id: req.user.id };
    }
    
    if (status) {
      query.status = status;
    }
    
    const total = await Conversation.countDocuments(query);
    const conversations = await Conversation.find(query)
      .populate('category_id')
      .sort({ updated_at: -1 })
      .skip((page - 1) * page_size)
      .limit(parseInt(page_size));
    
    // 将MongoDB的ObjectId转换为字符串
    const formattedConversations = conversations.map(conversation => ({
      ...conversation.toObject(),
      id: conversation._id.toString(),
      _id: conversation._id.toString(), // 同时转换_id字段
      category_id: conversation.category_id ? conversation.category_id._id?.toString() || conversation.category_id : null
    }));
    
    res.json({
      conversations: formattedConversations,
      total,
      page: parseInt(page),
      page_size: parseInt(page_size)
    });
  } catch (error) {
    console.error('获取对话列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 创建订单相关对话
app.post(`${apiPrefix}/conversations/order`, verifyToken, async (req, res) => {
  try {
    const { order_id, initial_message } = req.body;
    
    if (!order_id) {
      return res.status(400).json({ message: '订单ID不能为空' });
    }
    
    // 查找订单信息 - 支持_id和platform_order_id两种格式
    let order;
    try {
      // 首先尝试作为ObjectId查找
      if (mongoose.Types.ObjectId.isValid(order_id)) {
        order = await Order.findOne({ _id: order_id });
      }
      
      // 如果没有找到，再尝试作为platform_order_id查找
      if (!order) {
        order = await Order.findOne({ platform_order_id: order_id });
      }
      
      if (!order) {
        return res.status(404).json({ message: '订单不存在' });
      }
    } catch (error) {
      // 如果不是有效的ObjectId格式，直接尝试作为platform_order_id查找
      order = await Order.findOne({ platform_order_id: order_id });
      if (!order) {
        return res.status(404).json({ message: '订单不存在' });
      }
    }
    
    // 使用订单信息创建对话
    const user_name = `客户-${req.user.id}`;
    
    // 创建新对话
    const conversation = await Conversation.create({
      shop_id: order.shop_id,
      customer_user_id: req.user.id,
      customer_name: user_name,
      user_id: req.user.id, // 兼容前端字段名
      user_name: user_name, // 兼容前端字段名
      related: {
        order_id: order._id,
        order_no: order.platform_order_id,
        product_id: order.items && order.items.length > 0 ? order.items[0].product_id : '',
        product_name: order.items && order.items.length > 0 ? order.items[0].product_name : '',
        store_id: order.shop_id,
        store_name: ''
      },
      order_info: {
        order_id: order._id,
        platform_order_id: order.platform_order_id,
        total_amount: order.total_amount,
        status: order.status,
        created_at: order.created_at
      },
      customer_info: {
        order_id: order.platform_order_id,
        platform_order_id: order.platform_order_id,
        order_total: order.total_amount,
        order_items: order.items,
        status: order.status,
        created_at: order.created_at
      },
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 如果有初始消息，创建消息记录
    if (initial_message) {
      await Message.create({
        conversation_id: conversation._id,
        content: initial_message,
        sender_type: 'customer', // 使用正确的sender_type值
        sender_id: req.user.id,
        sender_name: user_name,
        content_type: 'text', // 使用正确的content_type字段名
        message_direction: 'outgoing', // 添加message_direction字段
        status: 'sent',
        created_at: new Date(),
        updated_at: new Date()
      });
    }
    
    res.status(201).json(conversation);
  } catch (error) {
    console.error('创建订单咨询会话失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取对话详情
app.get(`${apiPrefix}/conversations/:id`, verifyToken, async (req, res) => {
  try {
    let conversation;
    
    // 根据用户类型使用不同的查询条件
    if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
      // 商家用户：通过shop_id查找
      conversation = await Conversation.findOne({ 
        _id: req.params.id,
        shop_id: req.user.shop_id 
      }).populate('category_id');
    } else {
      // 普通用户：通过customer_user_id查找
      conversation = await Conversation.findOne({ 
        _id: req.params.id,
        customer_user_id: req.user.id 
      }).populate('category_id');
    }

    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    // 将MongoDB的ObjectId转换为字符串
    const formattedConversation = {
      ...conversation.toObject(),
      id: conversation._id.toString(),
      _id: conversation._id.toString(), // 同时转换_id字段
      category_id: conversation.category_id ? conversation.category_id._id?.toString() || conversation.category_id : null
    };
    
    res.json(formattedConversation);
  } catch (error) {
    console.error('获取对话详情失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 分类相关API
// 创建分类
app.post(`${apiPrefix}/categories`, verifyToken, async (req, res) => {
  try {
    const { name, color, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: '分类名称是必填项' });
    }
    
    const category = await Category.create({
      name,
      color: color || '#3f51b5',
      description,
      user_id: req.user.id
    });
    
    res.status(201).json(category);
  } catch (error) {
    console.error('创建分类失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取分类列表
app.get(`${apiPrefix}/categories`, verifyToken, async (req, res) => {
  try {
    const categories = await Category.find({ user_id: req.user.id })
      .sort({ created_at: -1 });
    
    res.json(categories);
  } catch (error) {
    console.error('获取分类列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新分类
app.put(`${apiPrefix}/categories/:id`, verifyToken, async (req, res) => {
  try {
    const { name, color, description } = req.body;
    
    // 检查分类是否存在且属于当前用户
    const category = await Category.findOne({ 
      _id: req.params.id,
      user_id: req.user.id 
    });
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }
    
    // 更新分类信息
    if (name !== undefined) category.name = name;
    if (color !== undefined) category.color = color;
    if (description !== undefined) category.description = description;
    
    await category.save();
    
    res.json(category);
  } catch (error) {
    console.error('更新分类失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除分类
app.delete(`${apiPrefix}/categories/:id`, verifyToken, async (req, res) => {
  try {
    // 检查分类是否存在且属于当前用户
    const category = await Category.findOne({ 
      _id: req.params.id,
      user_id: req.user.id 
    });
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }
    
    // 删除分类
    await category.remove();
    
    // 清除使用该分类的会话
    await Conversation.updateMany(
      { category_id: req.params.id, customer_user_id: req.user.id },
      { $unset: { category_id: 1 } }
    );
    
    res.json({ message: '分类删除成功' });
  } catch (error) {
    console.error('删除分类失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新会话分类
app.put(`${apiPrefix}/conversations/:id/category`, verifyToken, async (req, res) => {
  try {
    console.log('=== 更新会话分类请求 ===');
    console.log('请求用户:', req.user);
    console.log('会话ID:', req.params.id);
    console.log('请求体:', req.body);
    
    const { category_id } = req.body;
    
    // 检查会话是否存在
    let conversation;
    if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
      console.log('查询店铺用户的会话:', { 
        _id: req.params.id,
        shop_id: req.user.shop_id 
      });
      conversation = await Conversation.findOne({ 
        _id: req.params.id,
        shop_id: req.user.shop_id 
      });
    } else {
      console.log('查询普通用户的会话:', { 
        _id: req.params.id,
        customer_user_id: req.user.id 
      });
      conversation = await Conversation.findOne({ 
        _id: req.params.id,
        customer_user_id: req.user.id 
      });
    }
    
    console.log('查询到的会话:', conversation);
    
    if (!conversation) {
      return res.status(404).json({ message: '会话不存在' });
    }
    
    // 如果提供了分类ID且不为null，检查分类是否存在
    if (category_id !== null && category_id !== undefined) {
      let category;
      
      console.log('检查分类:', category_id, '用户ID:', req.user.id);
      // 根据用户角色查询分类
      if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
        // 店铺用户的分类应该属于该用户
        console.log('查询店铺用户的分类:', { 
          _id: category_id,
          user_id: req.user.id 
        });
        category = await Category.findOne({ 
          _id: category_id,
          user_id: req.user.id 
        });
      } else {
        // 普通用户的分类应该属于该用户
        console.log('查询普通用户的分类:', { 
          _id: category_id,
          user_id: req.user.id 
        });
        category = await Category.findOne({ 
          _id: category_id,
          user_id: req.user.id 
        });
      }
      
      console.log('查询到的分类:', category);
      
      if (!category) {
        console.log('分类不存在或不属于当前用户');
        return res.status(404).json({ message: '分类不存在' });
      }
      
      conversation.category_id = category_id;
      console.log('设置会话分类为:', category_id);
    } else {
      // 如果没有提供分类ID，清除会话分类
      conversation.category_id = undefined;
      console.log('清除会话分类');
    }
    
    const updatedConversation = await conversation.save();
    console.log('保存后的会话:', updatedConversation);
    
    res.json(updatedConversation);
  } catch (error) {
    console.error('更新会话分类失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 创建产品相关对话
app.post(`${apiPrefix}/conversations/product`, verifyToken, async (req, res) => {
  try {
    const { product_id, initial_message } = req.body;
    
    if (!product_id) {
      return res.status(400).json({ message: '产品ID不能为空' });
    }
    
    // 查找产品信息
    let product;
    if (product_id.length === 24) {
      // 如果是MongoDB ObjectID格式，使用_id查找
      product = await Product.findOne({ _id: product_id });
    } else {
      // 否则使用platform_product_id查找
      product = await Product.findOne({ platform_product_id: product_id });
    }
    
    if (!product) {
      return res.status(404).json({ message: '产品不存在' });
    }
    
    // 使用产品信息创建对话
    const user_name = `客户-${req.user.id}`;
    
    // 创建新对话
    const conversation = await Conversation.create({
      shop_id: product.shop_id,
      customer_user_id: req.user.id,
      customer_name: user_name,
      user_id: req.user.id, // 兼容前端字段名
      user_name: user_name, // 兼容前端字段名
      product_info: {
        product_id: product._id,
        platform_product_id: product.platform_product_id,
        name: product.name,
        price: product.price,
        images: product.images
      },
      customer_info: {
        product_id: product.platform_product_id,
        product_name: product.name,
        product_price: product.price
      },
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 如果有初始消息，创建消息记录
    if (initial_message) {
      await Message.create({
        conversation_id: conversation._id,
        content: initial_message,
        sender_type: 'customer', // 使用正确的sender_type值
        sender_id: req.user.id,
        sender_name: user_name,
        content_type: 'text', // 使用正确的content_type字段名
        message_direction: 'outgoing', // 添加message_direction字段
        status: 'sent',
        created_at: new Date(),
        updated_at: new Date()
      });
    }
    
    res.status(201).json(conversation);
  } catch (error) {
    console.error('创建产品咨询会话失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 消息相关路由
// 发送消息
app.post(`${apiPrefix}/messages/send`, verifyToken, async (req, res) => {
  try {
    const { conversation_id, content, content_type, sender_id, metadata } = req.body;
    
    if (!conversation_id || !content) {
      return res.status(400).json({ message: 'conversation_id和content不能为空' });
    }
    
    // 验证对话是否存在
    const conversation = await Conversation.findById(conversation_id);
    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    // 创建消息
    const message = await Message.create({
      conversation_id,
      content,
      sender_type: req.user.role === 'shop_owner' || req.user.role === 'shop_employee' ? 'service' : 'customer',
      sender_id: sender_id || req.user.id,
      sender_name: req.user.name || req.user.email || '用户',
      content_type: content_type || 'text',
      message_direction: req.user.role === 'shop_owner' || req.user.role === 'shop_employee' ? 'outgoing' : 'incoming',
      status: 'sent',
      metadata: metadata || {},
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 更新对话的更新时间
    await Conversation.findByIdAndUpdate(conversation_id, {
      updated_at: new Date()
    });
    
    res.status(201).json(message);
  } catch (error) {
    console.error('发送消息失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取对话消息（通过对话ID）
app.get(`${apiPrefix}/conversations/:conversationId/messages`, verifyToken, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 20, offset = 0, sort_by = 'created_at', sort_order = 'asc' } = req.query;
    
    // 验证conversationId是否有效
    if (!conversationId || conversationId === 'undefined') {
      return res.status(400).json({ message: '无效的对话ID' });
    }
    
    // 验证对话是否存在
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    // 检查用户是否有权限访问该对话
    if (req.user.role === 'customer') {
      if (conversation.customer_user_id.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: '无权访问该对话' });
      }
    } else {
      // 检查商家用户是否有权限访问该对话
      if (conversation.shop_id && conversation.shop_id.toString() !== req.user.shop_id?.toString()) {
        return res.status(403).json({ message: '无权访问该对话' });
      }
    }
    
    const query = { conversation_id: conversationId };
    const total = await Message.countDocuments(query);
    
    // 查询消息列表
    const messages = await Message.find(query)
      .sort({ [sort_by]: sort_order === 'asc' ? 1 : -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit));
    
    res.status(200).json({ messages, total });
  } catch (error) {
    console.error('获取对话消息失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取消息列表
app.get(`${apiPrefix}/messages`, verifyToken, async (req, res) => {
  try {
    const { conversation_id, sender_id, start_time, end_time, content_type, limit = 20, offset = 0, sort_by = 'created_at', sort_order = 'asc' } = req.query;
    
    const query = { conversation_id };
    
    // 添加时间范围过滤
    if (start_time) {
      query.created_at = { $gte: new Date(parseInt(start_time)) };
    }
    if (end_time) {
      query.created_at = query.created_at ? { ...query.created_at, $lte: new Date(parseInt(end_time)) } : { $lte: new Date(parseInt(end_time)) };
    }
    
    // 添加其他过滤条件
    if (sender_id) {
      query.sender_id = sender_id;
    }
    if (content_type) {
      query.content_type = content_type;
    }
    
    // 验证用户是否有权限访问该对话的消息
    const conversation = await Conversation.findById(conversation_id);
    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    // 根据用户类型验证权限
    if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
      // 商家用户：必须属于同一个店铺
      if (conversation.shop_id.toString() !== req.user.shop_id.toString()) {
        return res.status(403).json({ message: '无权访问该对话的消息' });
      }
    } else {
      // 普通用户：必须是对话的参与者
      if (conversation.customer_user_id.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: '无权访问该对话的消息' });
      }
    }
    
    // 获取消息总数
    const total = await Message.countDocuments(query);
    
    // 获取消息列表
    const messages = await Message.find(query)
      .sort({ [sort_by]: sort_order === 'asc' ? 1 : -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit));
    
    res.json({
      items: messages,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('获取消息列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取消息详情
app.get(`${apiPrefix}/messages/:id`, verifyToken, async (req, res) => {
  try {
    const messageId = req.params.id;
    
    // 获取消息
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: '消息不存在' });
    }
    
    // 验证用户是否有权限访问该消息
    const conversation = await Conversation.findById(message.conversation_id);
    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    // 根据用户类型验证权限
    if (req.user.role === 'shop_owner' || req.user.role === 'shop_employee') {
      // 商家用户：必须属于同一个店铺
      if (conversation.shop_id.toString() !== req.user.shop_id.toString()) {
        return res.status(403).json({ message: '无权访问该消息' });
      }
    } else {
      // 普通用户：必须是对话的参与者
      if (conversation.customer_user_id.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: '无权访问该消息' });
      }
    }
    
    res.json(message);
  } catch (error) {
    console.error('获取消息详情失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 标记消息已读
app.put(`${apiPrefix}/messages/:id/read`, verifyToken, async (req, res) => {
  try {
    const messageId = req.params.id;
    
    // 更新消息状态
    const message = await Message.findByIdAndUpdate(
      messageId,
      { status: 'read', read_at: new Date() },
      { new: true }
    );
    
    if (!message) {
      return res.status(404).json({ message: '消息不存在' });
    }
    
    res.json({ success: true, message });
  } catch (error) {
    console.error('标记消息已读失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 批量标记消息已读
app.put(`${apiPrefix}/messages/batch/read`, verifyToken, async (req, res) => {
  try {
    const { message_ids, conversation_id, mark_time } = req.body;
    
    if (!message_ids?.length && !conversation_id) {
      return res.status(400).json({ message: 'message_ids或conversation_id不能为空' });
    }
    
    const query = {};
    if (message_ids?.length) {
      query._id = { $in: message_ids };
    }
    if (conversation_id) {
      query.conversation_id = conversation_id;
    }
    if (mark_time) {
      query.created_at = { $lte: new Date(mark_time) };
    }
    
    // 更新消息状态
    const result = await Message.updateMany(
      query,
      { status: 'read', read_at: new Date() }
    );
    
    res.json({ success: true, read_count: result.nModified });
  } catch (error) {
    console.error('批量标记消息已读失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 产品相关路由
// 获取产品列表
app.get('/api/products', verifyToken, async (req, res) => {
  try {
    const products = await Product.find({}).sort({ created_at: -1 });
    res.json({ 
      products, 
      total: products.length, 
      page: 1, 
      page_size: products.length 
    });
  } catch (error) {
    console.error('获取产品列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取产品详情
app.get('/api/products/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    let product;
    
    // 支持_id和platform_product_id两种格式查询
    if (id.length === 24) {
      product = await Product.findById(id);
    }
    
    if (!product) {
      product = await Product.findOne({ platform_product_id: id });
    }
    
    if (!product) {
      return res.status(404).json({ message: '产品不存在' });
    }
    
    res.json({ product });
  } catch (error) {
    console.error('获取产品详情失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 订单相关路由
// 获取订单列表
app.get('/api/orders', verifyToken, async (req, res) => {
  try {
    // 修正字段名，使用customer_user_id而不是user_id
    const orders = await Order.find({ customer_user_id: req.user.id }).sort({ created_at: -1 });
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
    const { id } = req.params;
    let order;
    
    // 支持_id和platform_order_id两种格式查询
    try {
      // 首先尝试作为ObjectId查找
      if (mongoose.Types.ObjectId.isValid(id)) {
        order = await Order.findOne({ _id: id, customer_user_id: req.user.id });
      }
      
      // 如果没有找到，再尝试作为platform_order_id查找
      if (!order) {
        order = await Order.findOne({ platform_order_id: id, customer_user_id: req.user.id });
      }
      
      if (!order) {
        return res.status(404).json({ message: '订单不存在' });
      }
    } catch (error) {
      // 如果不是有效的ObjectId格式，直接尝试作为platform_order_id查找
      order = await Order.findOne({ platform_order_id: id, customer_user_id: req.user.id });
      if (!order) {
        return res.status(404).json({ message: '订单不存在' });
      }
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
    // 修正字段名，使用customer_user_id而不是user_id
    const userOrders = await Order.find({ customer_user_id: req.user.id });
    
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

// 404处理中间件
app.use((req, res, next) => {
  console.log('404 Not Found:', req.method, req.originalUrl);
  res.status(404).json({ message: '接口不存在' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({ message: err.message || '服务器错误' });
});


// 设置端口
const PORT = process.env.PORT || 5000;

// 初始化示例用户
const initSampleUsers = async () => {
  try {
    // 检查是否已有用户
    const userCount = await User.countDocuments({});
    if (userCount > 0) {
      console.log(`Database already has ${userCount} users, skipping sample user creation.`);
      return;
    }
    
    // 示例用户数据
    const sampleUsers = [
      {
        username: 'admin',
        email: 'admin@example.com',
        password_hash: await bcrypt.hash('password123', 12),
        name: '管理员',
        role: 'admin',
        status: 'active'
      },
      {
        username: 'shopowner',
        email: 'shopowner@example.com',
        password_hash: await bcrypt.hash('password123', 12),
        name: '商家',
        role: 'shop_owner',
        status: 'active'
      },
      {
        username: 'user123',
        email: 'user@example.com',
        password_hash: await bcrypt.hash('password123', 12),
        name: '普通用户',
        role: 'user',
        status: 'active'
      }
    ];
    
    // 创建示例用户
    await User.insertMany(sampleUsers);
    console.log('Sample users created successfully:', sampleUsers.map(u => u.username));
  } catch (error) {
    console.error('Error creating sample users:', error.message);
  }
};

// 创建HTTP服务器
const server = http.createServer(app);

// 创建WebSocket服务器
const wss = new WebSocket.Server({ server });

// 保存连接的客户端
const connectedClients = new Map();

// WebSocket客户端连接对象
class WSClient {
  constructor(ws, userId, userInfo) {
    this.ws = ws;
    this.userId = userId;
    this.userInfo = userInfo;
    this.lastActivity = Date.now();
  }
}

// 验证Token（用于WebSocket）
const verifyTokenForWebSocket = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// 处理WebSocket连接
wss.on('connection', async (ws, req) => {
  // 从URL参数中获取token
  const token = req.url.split('?token=')[1];
  if (!token) {
    ws.close(401, 'Unauthorized');
    return;
  }

  // 验证token
  const decoded = verifyTokenForWebSocket(token);
  if (!decoded) {
    ws.close(401, 'Unauthorized');
    return;
  }

  // 获取用户信息
  const user = await User.findById(decoded.id);
  if (!user) {
    ws.close(401, 'Unauthorized');
    return;
  }

  // 创建客户端连接对象
  const client = new WSClient(ws, user._id.toString(), {
    username: user.username,
    name: user.name,
    role: user.role,
    shop_id: user.shop_id
  });

  // 保存客户端连接
  connectedClients.set(user._id.toString(), client);
  console.log(`Client connected: ${user.username} (${user._id})`);

  // 发送连接成功消息
  ws.send(JSON.stringify({
    event: 'connection.established',
    data: {
      message: 'WebSocket连接已建立',
      user: client.userInfo
    }
  }));

  // 处理客户端消息
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message);
      client.lastActivity = Date.now();

      // 处理心跳消息
      if (data.event === 'heartbeat') {
        ws.send(JSON.stringify({ event: 'heartbeat', data: { timestamp: Date.now() } }));
        return;
      }

      // 处理新消息
      if (data.event === 'message.send') {
        const { conversation_id, content, content_type } = data.data;
        
        // 创建新消息
        const newMessage = new Message({
          conversation_id,
          sender_id: client.userId,
          sender_type: client.userInfo.role === 'user' ? 'customer' : 'merchant',
          content,
          content_type: content_type || 'text',
          status: 'sent',
          created_at: new Date()
        });

        await newMessage.save();

        // 广播消息到相关客户端
        broadcastMessage(conversation_id, {
          event: 'message.received',
          data: newMessage
        });

        // 更新会话最后消息
        await Conversation.findByIdAndUpdate(conversation_id, {
          last_message: newMessage._id,
          updated_at: new Date()
        });

        return;
      }
    } catch (error) {
      console.error('处理WebSocket消息失败:', error.message);
    }
  });

  // 处理连接关闭
  ws.on('close', () => {
    connectedClients.delete(client.userId);
    console.log(`Client disconnected: ${client.userInfo.username} (${client.userId})`);
  });

  // 处理错误
  ws.on('error', (error) => {
    console.error('WebSocket错误:', error.message);
    connectedClients.delete(client.userId);
  });
});

// 广播消息到对话的所有参与者
const broadcastMessage = async (conversationId, message) => {
  try {
    // 获取对话信息
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) return;

    // 获取需要通知的用户ID列表
    const userIds = [];
    if (conversation.customer_user_id) {
      userIds.push(conversation.customer_user_id.toString());
    }
    if (conversation.shop_id) {
      // 获取店铺相关的所有用户
      const shopUsers = await User.find({ shop_id: conversation.shop_id });
      shopUsers.forEach(user => {
        userIds.push(user._id.toString());
      });
    }

    // 去重用户ID列表
    const uniqueUserIds = [...new Set(userIds)];

    // 发送消息到所有相关客户端
    uniqueUserIds.forEach(userId => {
      const client = connectedClients.get(userId);
      if (client && client.ws.readyState === WebSocket.OPEN) {
        try {
          client.ws.send(JSON.stringify(message));
        } catch (error) {
          console.error(`发送消息到客户端失败: ${userId}`, error.message);
        }
      }
    });
  } catch (error) {
    console.error('广播消息失败:', error.message);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    // 尝试连接数据库，但即使失败也继续启动服务器
    try {
      await connectDB();
    } catch (dbError) {
      console.error(`警告: MongoDB连接失败: ${dbError.message}`);
      console.log('服务器将在没有数据库连接的情况下启动');
    }
    
    // 初始化示例用户（仅在需要时取消注释）
    // await initSampleUsers();
    
    // 启动服务器
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`WebSocket server running on ws://localhost:${PORT}/ws`);
    });
  } catch (error) {
    console.error(`Error starting server: ${error.message}`);
    process.exit(1);
  }
};

// 启动服务器
startServer();