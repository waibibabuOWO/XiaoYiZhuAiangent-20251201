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
// Conversation 模型
const Conversation = require('./models/conversation');
const Message = require('./models/message');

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
const apiPrefix = '';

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

// 更新用户头像
app.put(`${apiPrefix}/users/:id/avatar`, verifyToken, async (req, res) => {
  try {
    // 添加日志
    console.log('收到更新用户头像请求:', req.params.id);
    
    // 确保用户只能更新自己的头像
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      console.log('更新用户头像失败: 无权更新其他用户头像', req.params.id, req.user.id);
      return res.status(403).json({ message: '无权更新其他用户头像' });
    }
    
    const { avatar } = req.body;
    
    // 查找用户
    const user = await User.findById(req.params.id);
    if (!user) {
      console.log('更新用户头像失败: 用户不存在', req.params.id);
      return res.status(404).json({ message: '用户不存在' });
    }
    
    // 更新头像
    user.avatar_url = avatar;
    await user.save();
    console.log('用户头像更新成功:', user._id);
    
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
    
    // 确保用户只能获取自己的信息，或者是管理员
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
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
    const { email, password, username, name, phone, role } = req.body;

    // 检查用户是否已存在
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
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

// 对话相关路由
// 创建新对话
app.post(`${apiPrefix}/conversations`, verifyToken, async (req, res) => {
  try {
    const { user_name, initial_message, customer_info } = req.body;
    
    if (!user_name) {
      return res.status(400).json({ message: '用户名不能为空' });
    }
    
    // 创建新对话
    const conversation = await Conversation.create({
      user_id: req.user.id,
      user_name,
      initial_message,
      customer_info,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    });
    
    // 如果有初始消息，创建消息记录
    if (initial_message) {
      await Message.create({
        conversation_id: conversation._id,
        sender_id: req.user.id,
        sender_type: 'user',
        content: initial_message,
        type: 'text',
        created_at: new Date()
      });
    }
    
    res.status(201).json(conversation);
  } catch (error) {
    console.error('创建对话失败:', error.message);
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
    
    // 查找订单信息 - 使用platform_order_id而不是_id
    const order = await Order.findOne({ platform_order_id: order_id });
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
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
        sender_id: req.user.id,
        sender_type: 'user',
        content: initial_message,
        type: 'text',
        created_at: new Date()
      });
    }
    
    res.status(201).json(conversation);
  } catch (error) {
    console.error('创建订单咨询会话失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取对话列表
app.get(`${apiPrefix}/conversations`, verifyToken, async (req, res) => {
  try {
    const { page = 1, page_size = 20, status, with_last_message } = req.query;
    
    const query = { user_id: req.user.id };
    if (status) {
      query.status = status;
    }
    
    const total = await Conversation.countDocuments(query);
    const conversations = await Conversation.find(query)
      .sort({ updated_at: -1 })
      .skip((page - 1) * page_size)
      .limit(parseInt(page_size));
    
    res.json({
      conversations,
      total,
      page: parseInt(page),
      page_size: parseInt(page_size)
    });
  } catch (error) {
    console.error('获取对话列表失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取对话详情
app.get(`${apiPrefix}/conversations/:id`, verifyToken, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ 
      _id: req.params.id,
      user_id: req.user.id 
    });
    
    if (!conversation) {
      return res.status(404).json({ message: '对话不存在' });
    }
    
    res.json(conversation);
  } catch (error) {
    console.error('获取对话详情失败:', error.message);
    res.status(500).json({ message: '服务器错误', error: error.message });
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

// 启动服务器
const startServer = async () => {
  try {
    // 连接数据库
    await connectDB();
    
    // 初始化示例用户
    await initSampleUsers();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Error starting server: ${error.message}`);
    process.exit(1);
  }
};

// 启动服务器
startServer();