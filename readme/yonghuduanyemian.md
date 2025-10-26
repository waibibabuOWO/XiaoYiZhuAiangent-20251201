# 用户端页面设计与后端对接

## 项目结构

```
src/
|-- assets/          # 静态资源（图片、样式、字体等）
|-- components/      # 可复用的UI组件
|   |-- common/      # 通用组件（按钮、输入框、模态框等）
|   |-- chat/        # 聊天相关组件（消息气泡、输入框、聊天窗口）
|   |-- emoji-picker/ # 表情选择器组件
|   `-- ... 
|-- pages/           # 页面级组件
|   |-- Login/       # 登录页
|   |   |-- 功能：
|   |   |-- 1. 账号密码登录表单 - 对接后端 /api/v1/endpoints/auth.py 登录接口
|   |   |-- 2. 手机号验证码登录选项 - 对接后端短信验证码接口 /api/v1/endpoints/auth.py/verify-code
|   |   |-- 3. 记住密码功能 - 本地存储实现
|   |   |-- 4. 忘记密码链接 - 对接 /api/v1/endpoints/auth.py/reset-password
|   |   |-- 5. 第三方登录选项（微信、QQ）- 对接第三方授权接口 /api/v1/endpoints/auth.py/oauth
|   |   |-- 6. 用户协议和隐私政策链接
|   |   |-- 7. 注册账号入口
|   |   |-- API对接: POST /api/v1/auth/login, POST /api/v1/auth/verify-code, POST /api/v1/auth/reset-password, GET /api/v1/auth/oauth/{provider}
|   |-- Register/    # 注册页
|   |   |-- 功能：
|   |   |-- 1. 手机号注册流程 - 对接后端 /api/v1/endpoints/auth.py 注册接口
|   |   |-- 2. 图形验证码和短信验证码 - 对接短信服务 /api/v1/endpoints/auth.py/send-code
|   |   |-- 3. 设置登录密码
|   |   |-- 4. 用户信息完善（昵称、头像）- 对接 /api/v1/endpoints/users.py/profile
|   |   |-- 5. 邀请码输入（可选）
|   |   |-- API对接: POST /api/v1/auth/register, POST /api/v1/auth/send-code, PUT /api/v1/users/profile
|   |-- Dashboard/   # 首页/仪表盘
|   |   |-- 功能：
|   |   |-- 1. 欢迎信息区域 - 从 users 表获取用户信息
|   |   |-- 2. 常用功能快捷入口
|   |   |-- 3. 最近聊天会话列表 - 对接后端 /api/v1/endpoints/conversations.py
|   |   |-- 4. 客服状态显示 - 实时获取客服在线状态 /api/v1/endpoints/users.py/service-status
|   |   |-- 5. 公告/活动信息展示 - 对接营销活动表 campaigns /api/v1/endpoints/campaigns.py/active
|   |   |-- 6. 待处理事项提醒
|   |   |-- API对接: GET /api/v1/users/profile, GET /api/v1/conversations, GET /api/v1/service/status, GET /api/v1/campaigns/active
|   |-- ChatConsole/ # 聊天页面
|   |   |-- 功能：
|   |   |-- 1. 会话列表（最近联系人）- 对接 conversations 表 /api/v1/endpoints/conversations.py
|   |   |-- 2. 聊天消息区域 - 对接 messages 表和WebSocket服务 ws://api.example.com/ws/messages
|   |   |-- 3. 输入框（支持文字、表情、图片、文件发送）- 对接文件上传服务 /api/v1/endpoints/files.py/upload
|   |   |-- 4. 客服状态显示 - 实时更新客服在线/离线/输入状态
|   |   |-- 5. 历史消息查询 - 对接消息历史接口 /api/v1/endpoints/messages.py
|   |   |-- 6. 常用问题快捷回复 - 基于ai_configs表中的prompt_templates /api/v1/endpoints/ai-configs.py/quick-replies
|   |   |-- 7. 产品卡片发送 - 对接产品服务 /api/v1/endpoints/products.py/recommend
|   |   |-- 8. 订单信息展示 - 对接订单服务 /api/v1/endpoints/orders.py
|   |   |-- 9. 会话结束满意度评价 - 对接 /api/v1/endpoints/conversations.py/rate
|   |   |-- 10. AI客服与人工客服无缝切换显示
|   |   |-- API对接: GET /api/v1/conversations, GET /api/v1/messages/{conversation_id}, POST /api/v1/messages, POST /api/v1/files/upload, GET /api/v1/ai/quick-replies, GET /api/v1/products/recommend, GET /api/v1/orders/{order_id}, POST /api/v1/conversations/{id}/rate, ws://api.example.com/ws/messages
|   |-- Profile/     # 个人中心
|   |   |-- 功能：
|   |   |-- 1. 个人信息展示与编辑（头像、昵称、联系方式）- 对接 users 表 /api/v1/endpoints/users.py/profile
|   |   |-- 2. 账户安全设置（修改密码、绑定手机）- 对接认证服务 /api/v1/endpoints/auth.py/change-password
|   |   |-- 3. 聊天记录管理 - 对接 conversations 和 messages 表 /api/v1/endpoints/conversations.py/history
|   |   |-- 4. 收藏产品列表 - 对接 products 表 /api/v1/endpoints/products.py/favorites
|   |   |-- 5. 帮助与反馈入口
|   |   |-- 6. 关于我们入口
|   |   |-- 7. 退出登录 - 清除本地token和用户信息
|   |   |-- API对接: GET /api/v1/users/profile, PUT /api/v1/users/profile, POST /api/v1/auth/change-password, GET /api/v1/conversations/history, GET /api/v1/products/favorites, POST /api/v1/auth/logout
|   |-- Settings/    # 设置页面
|   |   |-- 功能：
|   |   |-- 1. 消息通知设置 - 新消息提醒、声音开关、震动提醒等 - 对接 /api/v1/endpoints/users.py/notification-settings
|   |   |-- 2. 隐私设置 - 个人信息可见性、消息免打扰等 - 对接 /api/v1/endpoints/users.py/privacy-settings
|   |   |-- 3. 通用设置 - 清除缓存、字体大小、深色模式等 - 本地存储实现
|   |   |-- 4. 关于页面 - 应用版本、用户协议、隐私政策
|   |   |-- API对接: GET /api/v1/users/notification-settings, PUT /api/v1/users/notification-settings, GET /api/v1/users/privacy-settings, PUT /api/v1/users/privacy-settings
|   |-- ProductDetail/ # 产品详情页
|   |   |-- 功能：
|   |   |-- 1. 产品信息展示 - 对接 products 表 /api/v1/endpoints/products.py
|   |   |-- 2. 产品规格选择
|   |   |-- 3. 评价查看 - 对接 /api/v1/endpoints/products.py/reviews
|   |   |-- 4. 收藏产品功能 - 对接 /api/v1/endpoints/products.py/favorite
|   |   |-- 5. 一键咨询客服 - 跳转到ChatConsole页面并创建会话
|   |   |-- API对接: GET /api/v1/products/{id}, GET /api/v1/products/{id}/reviews, POST /api/v1/products/{id}/favorite, POST /api/v1/conversations/create-with-product
|   |-- OrderList/ # 订单列表页
|   |   |-- 功能：
|   |   |-- 1. 订单列表展示 - 对接 orders 表 /api/v1/endpoints/orders.py
|   |   |-- 2. 订单状态筛选 - 支持多种状态过滤
|   |   |-- 3. 订单详情查看 - 对接 /api/v1/endpoints/orders.py
|   |   |-- 4. 订单相关咨询 - 基于订单创建咨询会话 /api/v1/endpoints/conversations.py/create-with-order
|   |   |-- API对接: GET /api/v1/orders, GET /api/v1/orders/{id}, POST /api/v1/conversations/create-with-order
|   |-- ForgotPassword/ # 忘记密码页
|   |   |-- 功能：
|   |   |-- 1. 手机号验证 - 对接 /api/v1/endpoints/auth.py/send-code
|   |   |-- 2. 验证码确认 - 对接 /api/v1/endpoints/auth.py/verify-code
|   |   |-- 3. 重置密码 - 对接 /api/v1/endpoints/auth.py/reset-password
|   |   |-- API对接: POST /api/v1/auth/send-code, POST /api/v1/auth/verify-code, POST /api/v1/auth/reset-password
|   `-- ...
|-- models/          # 数据模型
|   |-- conversation.model.ts # 会话相关模型 - 对应数据库 conversations 表
|   |-- message.model.ts      # 消息相关模型 - 对应数据库 messages 表
|   |-- user.model.ts         # 用户模型 - 对应数据库 users 表
|   |-- product.model.ts      # 产品模型 - 对应数据库 products 表
|   |-- order.model.ts        # 订单模型 - 对应数据库 orders 表
|   |-- notification.model.ts # 通知模型 - 对应数据库 notifications 表
|   |-- favorite.model.ts     # 收藏模型 - 对应数据库 favorites 表
|   `-- ...
|-- services/        # API服务层
|   |-- auth.service.ts       # 认证服务 - 对接后端 /api/v1/endpoints/auth.py
|   |-- conversation.service.ts # 会话服务 - 对接后端 /api/v1/endpoints/conversations.py
|   |-- message.service.ts    # 消息服务 - 对接后端 /api/v1/endpoints/messages.py
|   |-- notification.service.ts # 通知服务 - 对接后端通知系统
|   |-- product.service.ts    # 产品服务 - 对接电商平台产品数据
|   |-- websocket.service.ts  # WebSocket实时通信服务 - 对接后端实时消息
|   |-- analytics.service.ts  # 数据分析服务 - 对接后端 /api/v1/endpoints/analytics.py
|   |-- order.service.ts      # 订单服务 - 对接电商平台订单数据
|   |-- user.service.ts       # 用户服务 - 对接后端 /api/v1/endpoints/users.py
|   |-- file.service.ts       # 文件服务 - 对接后端 /api/v1/endpoints/files.py
|   |-- campaign.service.ts   # 营销活动服务 - 对接后端 /api/v1/endpoints/campaigns.py
|   `-- ...
|-- hooks/           # 自定义Hooks
|   |-- useAuth.ts            # 认证相关Hook
|   |-- useWebSocket.ts       # WebSocket连接管理Hook
|   |-- useNotification.ts    # 通知管理Hook
|   |-- useChat.ts            # 聊天功能Hook
|   `-- ...
|-- store/           # 状态管理
|   |-- slices/
|   |   |-- auth.slice.ts     # 认证状态
|   |   |-- conversation.slice.ts # 会话状态
|   |   |-- message.slice.ts  # 消息状态
|   |   |-- user.slice.ts     # 用户状态
|   |   |-- product.slice.ts  # 产品状态
|   |   |-- order.slice.ts    # 订单状态
|   |   |-- notification.slice.ts # 通知状态
|   |-- index.ts              # Store配置
|-- constants/       # 常量定义
|-- utils/           # 工具函数
|   |-- api-utils.ts          # API请求工具
|   |-- date-utils.ts         # 日期处理工具
|   |-- storage-utils.ts      # 本地存储工具
|   |-- validation-utils.ts   # 数据验证工具
|   |-- websocket-utils.ts    # WebSocket工具函数
|   `-- ...
|-- app/             # 应用核心
|   |-- app.config.ts  # 应用配置
|   |-- app.html       # 根组件模板
|   |-- app.routes.ts  # 路由配置
|   |-- app.scss       # 全局样式
|   |-- app.ts         # 根组件
|   `-- ...
|-- main.ts          # 入口文件
|-- index.html       # HTML入口
|-- styles.scss      # 全局样式表
`-- environments/    # 环境配置
    `-- environment.ts # 环境变量（包含API端点配置）
```

## 与后端API对接说明

### 1. 认证模块
- **登录接口**: `POST /api/v1/auth/login` - 账号密码登录，返回JWT token
- **验证码登录**: `POST /api/v1/auth/verify-code` - 手机号验证码登录
- **注册接口**: `POST /api/v1/auth/register` - 用户注册，返回JWT token
- **发送验证码**: `POST /api/v1/auth/send-code` - 发送短信验证码到用户手机
- **重置密码**: `POST /api/v1/auth/reset-password` - 重置用户密码
- **修改密码**: `POST /api/v1/auth/change-password` - 修改已登录用户密码
- **第三方授权**: `GET /api/v1/auth/oauth/{provider}` - 支持微信、QQ等第三方登录
- **退出登录**: `POST /api/v1/auth/logout` - 清除用户登录状态
- **JWT token管理**: 本地存储token，请求时在Header中携带 `Authorization: Bearer {token}`

### 2. 会话与消息模块
- **会话列表**: `GET /api/v1/conversations` - 获取用户会话列表，支持分页和筛选
- **会话详情**: `GET /api/v1/conversations/{id}` - 获取会话详情信息
- **创建会话**: `POST /api/v1/conversations` - 创建新会话
- **创建产品相关会话**: `POST /api/v1/conversations/create-with-product` - 基于产品创建咨询会话，自动包含产品上下文
- **创建订单相关会话**: `POST /api/v1/conversations/create-with-order` - 基于订单创建咨询会话，自动包含订单信息
- **会话评价**: `POST /api/v1/conversations/{id}/rate` - 会话结束后满意度评价，更新conversations表中的satisfaction_score字段
- **聊天记录**: `GET /api/v1/conversations/history` - 获取用户历史聊天记录
- **消息列表**: `GET /api/v1/messages/{conversation_id}` - 获取指定会话的消息历史
- **发送消息**: `POST /api/v1/messages` - 发送新消息到指定会话
- **标记已读**: `POST /api/v1/messages/mark-read` - 标记消息为已读状态
- **WebSocket服务**: `ws://api.example.com/ws/messages` - 建立长连接接收实时消息推送
- **文件上传**: `POST /api/v1/files/upload` - 上传图片、文件等媒体资源，用于消息发送

### 3. 产品与订单模块
- **产品列表**: `GET /api/v1/products` - 获取产品列表，支持搜索和筛选
- **产品详情**: `GET /api/v1/products/{id}` - 获取产品详细信息
- **产品评价**: `GET /api/v1/products/{id}/reviews` - 获取产品评价列表
- **产品收藏**: `POST /api/v1/products/{id}/favorite` - 收藏/取消收藏产品，操作favorites表
- **收藏列表**: `GET /api/v1/products/favorites` - 获取用户收藏的产品列表
- **产品推荐**: `GET /api/v1/products/recommend` - 获取个性化推荐产品
- **订单列表**: `GET /api/v1/orders` - 获取用户订单列表，支持状态筛选
- **订单详情**: `GET /api/v1/orders/{id}` - 获取订单详细信息

### 4. 用户中心模块
- **个人信息**: `GET /api/v1/users/profile` - 获取用户个人信息，对应users表
- **更新个人信息**: `PUT /api/v1/users/profile` - 更新用户个人信息
- **通知设置**: `GET /api/v1/users/notification-settings` - 获取用户通知设置
- **更新通知设置**: `PUT /api/v1/users/notification-settings` - 更新用户通知设置
- **隐私设置**: `GET /api/v1/users/privacy-settings` - 获取用户隐私设置
- **更新隐私设置**: `PUT /api/v1/users/privacy-settings` - 更新用户隐私设置

### 5. 客服与AI模块
- **客服状态**: `GET /api/v1/service/status` - 获取客服在线状态
- **快捷回复**: `GET /api/v1/ai/quick-replies` - 获取常用问题快捷回复列表
- **AI分析数据**: `GET /api/v1/analytics/ai-stats` - 获取AI客服分析数据

### 6. 营销模块
- **活动列表**: `GET /api/v1/campaigns/active` - 获取当前激活的营销活动

## 数据流转说明

### 1. 认证流程
- 用户登录 → 调用 `POST /api/v1/auth/login` → 后端验证 → 返回JWT token → 前端存储token → 后续请求携带token
- 支持账号密码、手机号验证码和第三方授权三种登录方式

### 2. 聊天消息流程
- 用户发送消息 → WebSocket实时传输 → 后端处理(AI或人工) → WebSocket推送回复 → 前端展示
- 消息类型支持：text(文本)、image(图片)、product_card(产品卡片)、order_card(订单卡片)
- 消息状态实时更新，支持已发送、已读、发送失败等状态显示

### 3. 产品咨询流程
- 用户浏览产品详情页 → 点击"咨询客服" → 调用 `POST /api/v1/conversations/create-with-product` → 创建带产品信息的会话 → 跳转到ChatConsole页面 → 客服收到产品上下文 → 提供精准回复

### 4. 订单咨询流程
- 用户查看订单列表/详情 → 点击"订单咨询" → 调用 `POST /api/v1/conversations/create-with-order` → 创建带订单信息的会话 → 跳转到ChatConsole页面 → 客服收到订单详情 → 针对性解决问题

### 5. 满意度评价流程
- 会话结束 → 前端显示评价弹窗 → 用户提交评价 → 调用 `POST /api/v1/conversations/{id}/rate` → 后端更新conversations表中的satisfaction_score字段 → 评价数据用于商家端客服绩效分析

### 6. 产品收藏流程
- 用户浏览产品详情 → 点击"收藏"按钮 → 调用 `POST /api/v1/products/{id}/favorite` → 后端在favorites表中添加/移除记录 → 前端更新产品收藏状态

### 7. WebSocket通信流程
- 用户登录成功 → 建立WebSocket连接 → 发送认证消息 → 接收实时消息推送 → 显示未读消息通知 → 用户阅读后标记已读 → 实时更新消息状态

### 8. 通知流程
- 系统生成通知 → 后端发送到notification表 → 通过WebSocket或推送服务推送给用户 → 用户接收通知 → 显示通知提醒 → 用户点击查看详情

## 数据模型映射

| 前端模型 | 后端模型 | 数据库表 | 主要字段映射 |
|---------|---------|--------|------------|
| User | schemas.user.User | users | id, email, phone, name, avatar_url, last_login_at, created_at, updated_at |
| Conversation | schemas.conversation.Conversation | conversations | id, shop_id, customer_user_id, customer_name, customer_phone, status, assigned_to, ai_handled, satisfaction_score, tags, created_at, updated_at |
| Message | schemas.message.Message | messages | id, conversation_id, shop_id, sender_type, sender_id, content, message_type, metadata, intent_detected, created_at, read_at |
| Product | schemas.product.Product | products | id, shop_id, name, description, price, original_price, stock, images, category, specs, created_at, updated_at |
| Order | schemas.order.Order | orders | id, shop_id, platform_order_id, customer_user_id, customer_name, total_amount, status, items, shipping_address, created_at, updated_at |
| Notification | schemas.notification.Notification | notifications | id, user_id, type, title, content, read, created_at |
| Favorite | schemas.favorite.Favorite | favorites | id, user_id, product_id, created_at |
| NotificationSetting | schemas.user.NotificationSetting | users (存储在settings JSON) | new_message_notification, sound_enabled, vibration_enabled, notification_preferences |
| PrivacySetting | schemas.user.PrivacySetting | users (存储在settings JSON) | profile_visibility, do_not_disturb, data_sharing_consent |

## 技术实现要点

### 1. API请求封装
- 使用Axios或Angular HttpClient封装所有API请求
- 实现统一的错误处理机制和loading状态管理
- 添加请求拦截器统一处理JWT token认证
- 实现响应拦截器处理常见错误码和业务异常
- 支持请求重试和超时处理

### 2. WebSocket通信
- 实现WebSocket连接管理，包括自动重连机制
- 支持消息队列和离线消息缓存
- 实现消息的实时推送和状态同步
- 处理连接断开和重连时的数据一致性
- 支持心跳检测确保连接有效性

### 3. 状态管理
- 使用Redux/NgRx/MobX管理全局状态
- 模块化设计，按功能领域划分状态切片
- 实现异步操作的统一处理模式
- 优化状态更新性能，避免不必要的渲染
- 支持状态持久化，保存用户偏好设置

### 4. 响应式设计
- 采用移动优先的响应式设计理念
- 使用CSS Grid和Flexbox构建灵活布局
- 实现断点设计，适配不同设备尺寸
- 优化触摸交互和手势操作
- 确保无障碍访问支持

### 5. 性能优化
- 实现模块懒加载，减少初始加载时间
- 图片懒加载和渐进式加载
- 服务端分页和无限滚动加载
- 实现关键数据的内存缓存
- 优化大型列表渲染性能
- 使用Web Workers处理复杂计算任务
- 实现资源预加载和预缓存

### 6. 安全措施
- XSS防护：输入验证和输出转义
- CSRF防护：令牌验证和同源策略检查
- 敏感数据加密存储：密码和个人信息加密
- 安全的JWT token管理：合理的过期时间和刷新机制
- API请求权限控制：基于角色的访问控制
- 数据脱敏：敏感信息在日志和界面中脱敏显示
- 防止SQL注入和其他常见攻击

### 7. 离线功能
- 实现关键数据的本地缓存
- 支持部分功能的离线使用
- 实现数据同步机制，在网络恢复后自动同步
- 使用Service Worker缓存静态资源

### 8. 测试策略
- 单元测试：覆盖关键业务逻辑
- 集成测试：验证组件间协作
- E2E测试：模拟用户完整操作流程
- 性能测试：确保应用在高负载下的稳定性
- 兼容性测试：确保在不同浏览器和设备上的正常运行

### 9. 监控和日志
- 实现用户行为分析和错误日志收集
- 性能指标监控：加载时间、交互响应时间
- 异常捕获和上报机制
- 实现可配置的日志级别

### 10. 可访问性
- 符合WCAG 2.1 AA级可访问性标准
- 支持屏幕阅读器
- 合理的颜色对比度和键盘导航
- 语义化HTML结构

## 与商家端对接说明

### 1. 会话与消息流通
- 用户端 `ChatConsole` 页面与商家端 `ChatConsole` 页面通过 `conversations` 和 `messages` 表实现双向实时通讯
- 所有消息通过WebSocket实时推送，确保即时响应和消息同步
- 共同使用相同的会话ID和消息ID，保证数据一致性
- 支持富媒体消息类型（文字、图片、产品卡片、订单卡片）的双向展示和交互
- 客服状态变更（在线、离线、输入中）实时同步到用户端
- 会话状态（活跃、已关闭、已转接）同步更新，确保两端显示一致

### 2. 产品与订单信息共享
- 用户端 `ProductDetail` 页面展示的产品信息由商家端 `Products` 页面管理和维护
- 产品信息变更通过 `products` 表实时同步，确保数据一致性
- 用户端 `OrderList` 页面实时更新订单状态，与商家端 `Orders` 页面保持同步
- 支持在产品详情页一键创建关联会话，自动将产品信息（ID、名称、图片、规格等）传递给客服
- 支持在订单详情页快速发起订单相关咨询，客服可立即获取订单上下文（订单号、状态、商品、金额等）

### 3. AI客服与人工客服交互
- 用户端体验由商家端配置的AI行为控制，包括响应模板、转人工条件等
- 支持无缝切换AI客服和人工客服，用户无需重新发起会话
- 会话结束后，用户可提交满意度评价，数据同步至商家端 `Analytics` 页面进行分析
- 转人工触发条件（如关键词匹配、用户要求、AI无法回答等）由商家端配置
- 客服转接过程中，确保用户消息不丢失，上下文完整传递

### 4. 营销活动展示
- 用户端 `Dashboard` 页面展示的营销活动由商家端配置和管理
- 支持基于用户行为和偏好的个性化活动推送
- 活动数据存储在 `campaigns` 表中，通过API实时获取
- 支持活动点击事件追踪，数据同步至商家端分析系统

### 5. 客服质量反馈
- 用户可对客服服务进行评价（满意度评分、文字评价），反馈数据用于商家端客服绩效分析
- 支持查看平均响应时间、解决率等客服质量指标
- 评价数据存储在 `conversations` 表的 `satisfaction_score` 字段中
- 商家端可根据评价数据优化客服服务流程

### 6. 实时通知系统
- 系统通知通过 `notifications` 表存储和管理
- 支持多种通知类型：新消息提醒、活动通知、系统公告等
- 商家端发布的通知实时推送给相关用户
- 通知状态（已读、未读）在用户端和商家端同步更新

### 7. WebSocket通信协议
- 商家端和用户端通过统一的WebSocket协议进行实时通信
- 通信内容包括：文本消息、媒体文件、状态更新、通知推送等
- 支持消息回执确认和已读状态同步
- 实现断点续传和消息队列机制，确保消息不丢失

### 8. 数据安全与隐私
- 敏感用户数据（如联系方式、地址等）在商家端展示时进行脱敏处理
- 用户隐私设置在 `users` 表的 `settings` JSON字段中存储
- 商家端访问用户数据受权限控制，确保数据安全
- 符合相关数据保护法规要求，确保用户隐私

## 特色功能设计

### 1. 智能客服与人工客服无缝切换
- **AI客服7x24小时在线**：使用 `POST /api/v1/messages` 和 WebSocket 实时提供基础咨询服务
- **智能转接机制**：当AI无法解决问题或用户要求转人工时，自动触发转接流程
- **上下文保留**：转接过程中通过 `conversations` 表关联完整对话历史和上下文信息
- **客服状态实时显示**：使用 `GET /api/v1/service/status` 获取并实时更新客服状态（在线/离线/忙碌）
- **转接状态追踪**：显示"正在为您转接人工客服..."等状态提示

### 2. 多模态消息支持
- **基础消息类型**：支持文本、图片、表情等基础消息，使用 `message_type` 字段区分
- **富媒体卡片**：支持产品卡片和订单卡片消息，通过 `metadata` 字段存储关联信息
- **产品卡片交互**：点击产品卡片可跳转到 `ProductDetail` 页面，展示完整产品信息
- **订单卡片交互**：订单卡片实时显示订单状态，支持一键发起订单相关咨询
- **文件传输功能**：支持上传和分享PDF、文档等文件，使用 `POST /api/v1/files/upload` 接口
- **消息状态管理**：实时显示消息状态（发送中、已发送、已读、发送失败）

### 3. 会话上下文智能管理
- **意图识别**：自动识别会话主题和用户意图，通过 `intent_detected` 字段标记
- **个性化回复**：基于用户在 `users` 表中的历史行为和偏好提供智能回复建议
- **信息关联**：自动关联用户在 `orders` 和 `products` 表中的订单和产品咨询信息
- **长期记忆功能**：支持跨会话上下文记忆，提高连续交互体验
- **上下文标签**：通过 `conversations` 表的 `tags` 字段对会话进行分类管理

### 4. 实时消息通知与推送
- **多渠道通知**：支持Web推送、邮件通知和短信提醒
- **未读消息管理**：未读消息计数和状态管理，存储在 `messages` 表的 `read_at` 字段
- **通知偏好设置**：通过 `GET/PUT /api/v1/users/notification-settings` 接口定制通知规则
- **智能免打扰**：支持设置免打扰时段，避免打扰用户
- **通知分类展示**：将通知分为消息通知、系统通知、活动通知等类别

### 5. 个性化产品推荐
- **智能推荐算法**：基于用户在 `messages` 和 `conversations` 表中的浏览和咨询历史推荐相关产品
- **场景化推荐**：在咨询过程中智能匹配用户需求和产品特性
- **营销活动整合**：推荐模块整合最新营销活动，通过 `GET /api/v1/campaigns/active` 获取
- **收藏与历史**：结合 `favorites` 表数据，优先推荐用户关注的产品类别
- **A/B测试支持**：推荐系统支持A/B测试，优化推荐效果

### 6. 满意度评价系统
- **多维度评价**：支持星级评分和文字评价，通过 `POST /api/v1/conversations/{id}/rate` 提交
- **评价数据存储**：评价结果存储在 `conversations` 表的 `satisfaction_score` 字段
- **评价引导**：会话结束后智能引导用户进行评价
- **评价反馈**：用户评价后可收到商家反馈，形成闭环

### 7. 离线消息和消息同步
- **离线消息存储**：用户离线时消息存储在服务端，上线后自动同步
- **消息队列机制**：确保消息按顺序传递，不丢失
- **断点续传**：支持消息的断点续传和重试机制
- **历史消息查询**：支持按时间、关键词等条件查询历史消息

### 8. 安全与隐私保护
- **数据加密传输**：使用HTTPS和WebSocket加密通信
- **敏感信息脱敏**：用户敏感信息在存储和展示时进行脱敏处理
- **隐私设置管理**：通过 `GET/PUT /api/v1/users/privacy-settings` 管理个人隐私偏好
- **数据访问控制**：严格控制用户数据访问权限，符合数据保护法规

## 总结

本用户端页面设计文档详细描述了智能客服系统的前端实现方案，涵盖了从用户认证、会话管理、消息交互到个性化推荐的完整功能体系。文档特别强调了以下几个关键点：

1. **统一的技术架构**：采用现代化前端框架，配合后端API和数据库设计，实现了前后端数据的无缝对接

2. **完善的API集成**：为每个页面和功能模块提供了详细的API对接说明，确保前端开发能够准确调用后端服务

3. **实时通信机制**：通过WebSocket技术实现了消息的实时推送和状态同步，提升了用户体验

4. **数据一致性保障**：详细定义了前端模型与后端模型、数据库表的映射关系，确保数据流转的准确性

5. **智能交互能力**：集成了AI客服、意图识别、个性化推荐等智能功能，提升了系统的智能化水平

6. **安全与隐私**：设计了完善的安全机制和隐私保护措施，确保用户数据安全

7. **丰富的特色功能**：提供了多模态消息支持、会话上下文管理、满意度评价等特色功能，满足不同场景下的用户需求

通过本设计文档，开发团队可以清晰了解用户端系统的功能需求、架构设计和技术实现要点，为后续的开发工作提供明确的指导。同时，文档也确保了用户端与商家端、后端API、数据库设计的一致性和协调性，为整个智能客服系统的顺利实施奠定了基础。