# 移动端后端服务设计

## 项目结构

```
src/
|-- app/
|   |-- __init__.py
|   |-- main.py              # FastAPI应用入口
|   |-- config/              # 配置管理
|   |   |-- __init__.py
|   |   |-- settings.py
|   |   `-- database.py
|   |
|   |-- api/                 # API路由层
|   |   |-- __init__.py
|   |   |-- v1/             # API版本1
|   |   |   |-- __init__.py
|   |   |   |-- endpoints/
|   |   |   |   |-- auth.py          # 认证相关API（登录、注册、密码重置）- 对接用户端Login、Register页面
|   |   |   |   |   |-- POST /api/v1/auth/login          # 账号密码登录
|   |   |   |   |   |-- POST /api/v1/auth/verify-code    # 验证码登录
|   |   |   |   |   |-- POST /api/v1/auth/register       # 用户注册
|   |   |   |   |   |-- POST /api/v1/auth/send-code      # 发送验证码
|   |   |   |   |   |-- POST /api/v1/auth/reset-password # 重置密码
|   |   |   |   |   |-- POST /api/v1/auth/change-password # 修改密码
|   |   |   |   |   |-- GET /api/v1/auth/oauth/{provider} # 第三方登录
|   |   |   |   |   |-- POST /api/v1/auth/logout         # 退出登录
|   |   |   |   |-- conversations.py # 会话相关API - 对接用户端ChatConsole、Dashboard页面
|   |   |   |   |   |-- GET /api/v1/conversations                # 获取会话列表
|   |   |   |   |   |-- GET /api/v1/conversations/{id}           # 获取会话详情
|   |   |   |   |   |-- POST /api/v1/conversations               # 创建新会话
|   |   |   |   |   |-- POST /api/v1/conversations/create-with-product # 基于产品创建会话
|   |   |   |   |   |-- POST /api/v1/conversations/create-with-order  # 基于订单创建会话
|   |   |   |   |   |-- POST /api/v1/conversations/{id}/rate      # 会话评价
|   |   |   |   |   |-- GET /api/v1/conversations/history         # 用户聊天记录
|   |   |   |   |-- messages.py      # 消息相关API - 对接用户端ChatConsole页面
|   |   |   |   |   |-- GET /api/v1/messages/{conversation_id}    # 获取会话消息
|   |   |   |   |   |-- POST /api/v1/messages                     # 发送消息
|   |   |   |   |   |-- POST /api/v1/messages/mark-read           # 标记消息已读
|   |   |   |   |-- products.py      # 产品相关API - 对接用户端ProductDetail页面
|   |   |   |   |   |-- GET /api/v1/products                      # 获取产品列表
|   |   |   |   |   |-- GET /api/v1/products/{id}                 # 获取产品详情
|   |   |   |   |   |-- GET /api/v1/products/{id}/reviews         # 获取产品评价
|   |   |   |   |   |-- POST /api/v1/products/{id}/favorite       # 收藏/取消收藏
|   |   |   |   |   |-- GET /api/v1/products/favorites            # 获取收藏列表
|   |   |   |   |   |-- GET /api/v1/products/recommend            # 获取推荐产品
|   |   |   |   |-- orders.py        # 订单相关API - 对接用户端OrderList页面
|   |   |   |   |   |-- GET /api/v1/orders                        # 获取订单列表
|   |   |   |   |   |-- GET /api/v1/orders/{id}                   # 获取订单详情
|   |   |   |   |-- analytics.py     # 数据分析API - 对接数据统计功能
|   |   |   |   |   |-- GET /api/v1/analytics/user-stats          # 用户统计数据
|   |   |   |   |   |-- GET /api/v1/analytics/ai-stats            # AI客服分析
|   |   |   |   |-- files.py         # 文件上传API - 对接文件发送功能
|   |   |   |   |   |-- POST /api/v1/files/upload                 # 上传文件/图片
|   |   |   |   |-- users.py         # 用户相关API - 对接用户端Profile页面
|   |   |   |   |   |-- GET /api/v1/users/profile                 # 获取个人信息
|   |   |   |   |   |-- PUT /api/v1/users/profile                 # 更新个人信息
|   |   |   |   |   |-- GET /api/v1/users/notification-settings   # 获取通知设置
|   |   |   |   |   |-- PUT /api/v1/users/notification-settings   # 更新通知设置
|   |   |   |   |   |-- GET /api/v1/users/privacy-settings        # 获取隐私设置
|   |   |   |   |   |-- PUT /api/v1/users/privacy-settings        # 更新隐私设置
|   |   |   |   |   |-- GET /api/v1/service/status                # 获取客服状态
|   |   |   |   |-- ai-configs.py    # AI配置相关API
|   |   |   |   |   |-- GET /api/v1/ai/quick-replies              # 获取快捷回复
|   |   |   |   |-- campaigns.py     # 营销活动API - 对接用户端Dashboard页面
|   |   |   |   |   |-- GET /api/v1/campaigns/active              # 获取激活的活动
|   |   |   |   |-- websocket.py     # WebSocket接口 - 对接实时通信
|   |   |   |   |   |-- ws://api.example.com/ws/messages          # 实时消息WebSocket
|   |   |   |   `-- settings.py      # 设置相关API
|   |   |   `-- deps.py     # 依赖注入
|   |
|   |-- core/               # 核心模块
|   |   |-- __init__.py
|   |   |-- security.py     # 认证安全
|   |   |-- exceptions.py   # 异常处理
|   |   `-- middleware.py   # 中间件
|   |
|   |-- models/             # 数据模型
|   |   |-- __init__.py
|   |   |-- sql/           # SQLAlchemy模型
|   |   |   |-- __init__.py
|   |   |   |-- user.py          # 对应数据库 users 表
|   |   |   |-- conversation.py  # 对应数据库 conversations 表
|   |   |   |-- message.py       # 对应数据库 messages 表
|   |   |   |-- product.py       # 对应数据库 products 表
|   |   |   |-- order.py         # 对应数据库 orders 表
|   |   |   |-- ai_config.py     # 对应数据库 ai_configs 表
|   |   |   |-- campaign.py      # 对应数据库 campaigns 表
|   |   |   |-- service_performance.py # 对应数据库 service_performance 表
|   |   |   |-- ai_analytics.py  # 对应数据库 ai_analytics 表
|   |   |   `-- ...
|   |   `-- schemas/       # Pydantic模型
|   |       |-- __init__.py
|   |       |-- user.py          # 对应前端 user.model.ts
|   |       |-- conversation.py  # 对应前端 conversation.model.ts
|   |       |-- message.py       # 对应前端 message.model.ts
|   |       |-- product.py       # 对应前端 product.model.ts
|   |       |-- order.py         # 对应前端 order.model.ts
|   |       |-- notification_setting.py # 对应前端通知设置
|   |       |-- privacy_setting.py      # 对应前端隐私设置
|   |       `-- ...
|   |
|   |-- services/          # 业务逻辑层
|   |   |-- __init__.py
|   |   |-- auth_service.py        # 认证服务
|   |   |-- conversation_service.py # 会话服务
|   |   |-- message_service.py     # 消息服务
|   |   |-- ai_service.py          # AI客服服务
|   |   |-- analytics_service.py   # 数据分析服务
|   |   |-- integration_service.py # 第三方集成服务
|   |   |-- notification_service.py # 通知服务
|   |   |-- product_service.py     # 产品服务
|   |   |-- order_service.py       # 订单服务
|   |   |-- file_service.py        # 文件服务
|   |   `-- campaign_service.py    # 营销活动服务
|   |
|   |-- crud/             # 数据库操作层
|   |   |-- __init__.py
|   |   |-- crud_user.py
|   |   |-- crud_conversation.py
|   |   |-- crud_message.py
|   |   |-- crud_product.py
|   |   |-- crud_order.py
|   |   |-- crud_ai_config.py
|   |   |-- crud_campaign.py
|   |   `-- ...
|   |
|   |-- ai/               # AI相关模块
|   |   |-- __init__.py
|   |   |-- llm/           # 语言模型
|   |   |   |-- __init__.py
|   |   |   |-- base.py
|   |   |   |-- openai_client.py
|   |   |   `-- local_llm.py
|   |   |-- intent_detection.py     # 意图检测
|   |   |-- response_generator.py   # 响应生成
|   |   |-- handoff_manager.py      # 转人工管理
|   |   `-- prompt_templates/       # 提示词模板
|   |
|   |-- integrations/     # 第三方集成
|   |   |-- __init__.py
|   |   |-- base.py
|   |   |-- shopify.py     # Shopify集成
|   |   |-- taobao.py      # 淘宝集成
|   |   |-- jd.py          # 京东集成
|   |   |-- pdd.py         # 拼多多集成
|   |   |-- sms.py         # 短信服务
|   |   |-- oauth.py       # 第三方登录
|   |   `-- erp.py         # ERP集成
|   |
|   |-- analytics/        # 数据分析
|   |   |-- __init__.py
|   |   |-- metrics.py     # 指标计算
|   |   |-- reports.py     # 报表生成
|   |   |-- realtime.py    # 实时统计
|   |   `-- export.py      # 数据导出
|   |
|   `-- utils/           # 工具函数
|       |-- __init__.py
|       |-- validators.py  # 数据验证
|       |-- formatters.py  # 数据格式化
|       |-- helpers.py     # 辅助函数
|       |-- constants.py   # 常量定义
|       |-- response.py    # 统一响应格式
|       |-- logger.py      # 日志工具
|       `-- cache.py       # 缓存工具
|
|
|-- tests/               # 测试目录
|   |-- __init__.py
|   |-- conftest.py      # 测试配置和fixtures
|   |-- test_api/        # API测试
|   |   |-- test_auth.py          # 认证API测试
|   |   |-- test_conversations.py # 会话API测试
|   |   |-- test_messages.py      # 消息API测试
|   |   |-- test_products.py      # 产品API测试
|   |   |-- test_orders.py        # 订单API测试
|   |   |-- test_users.py         # 用户API测试
|   |   `-- ...
|   |-- test_services/   # 服务层测试
|   |   |-- test_auth_service.py
|   |   |-- test_conversation_service.py
|   |   |-- test_ai_service.py
|   |   `-- ...
|   |-- test_ai/         # AI功能测试
|   |   |-- test_intent_detection.py
|   |   |-- test_response_generator.py
|   |   `-- test_handoff_manager.py
|   |-- test_utils/      # 工具函数测试
|   `-- test_integrations/ # 第三方集成测试
|
|-- migrations/          # 数据库迁移
|   |-- __init__.py
|   |-- env.py
|   |-- script.py.mako
|   `-- versions/        # 迁移版本文件
|
|-- requirements.txt     # Python依赖
|-- Dockerfile          # 容器配置
|-- docker-compose.yml  # 服务编排
`-- README.md           # 项目说明文档

```

## 与用户端对接说明

### 1. API端点映射

#### 认证相关
- 用户端 `Login` 页面 -> `POST /api/v1/auth/login`, `POST /api/v1/auth/verify-code`, `POST /api/v1/auth/send-code`
- 用户端 `Register` 页面 -> `POST /api/v1/auth/register`, `POST /api/v1/auth/send-code`
- 用户端 `ForgotPassword` 页面 -> `POST /api/v1/auth/reset-password`, `POST /api/v1/auth/send-code`

#### 聊天相关
- 用户端 `ChatConsole` 页面 -> `GET /api/v1/messages/{conversation_id}`, `POST /api/v1/messages`, `ws://api.example.com/ws/messages`
- 用户端 `Dashboard` 页面会话列表 -> `GET /api/v1/conversations`

#### 产品与订单相关
- 用户端 `ProductDetail` 页面 -> `GET /api/v1/products/{id}`, `GET /api/v1/products/{id}/reviews`
- 用户端 `OrderList` 页面 -> `GET /api/v1/orders`
- 用户端 `OrderDetail` 页面 -> `GET /api/v1/orders/{id}`

#### 用户中心相关
- 用户端 `Profile` 页面 -> `GET /api/v1/users/profile`, `PUT /api/v1/users/profile`
- 用户端 `Settings` 页面 -> `GET /api/v1/users/notification-settings`, `PUT /api/v1/users/notification-settings`, `GET /api/v1/users/privacy-settings`, `PUT /api/v1/users/privacy-settings`

#### 营销活动相关
- 用户端 `Dashboard` 页面活动展示 -> `GET /api/v1/campaigns/active`

### 2. 数据流转流程

#### 聊天消息流程
1. 用户发送消息 -> `POST /api/v1/messages` -> 后端处理 -> `WebSocket` 推送 -> 用户接收回复
2. 消息数据结构保持前后端一致，包含 `conversation_id`, `content`, `message_type`, `sender_type` 等字段
3. 支持富媒体消息类型：`text`, `image`, `product_card`, `order_card`

#### 产品咨询流程
1. 用户在产品详情页点击咨询 -> `POST /api/v1/conversations/create-with-product` -> 创建带产品信息的会话
2. 消息中包含产品ID和详情，客服端可直接查看

#### 订单咨询流程
1. 用户在订单详情页点击咨询 -> `POST /api/v1/conversations/create-with-order` -> 创建带订单信息的会话
2. 消息中包含订单ID和状态，客服端可直接查看

### 3. WebSocket通信协议

#### 连接建立
- 连接地址: `ws://api.example.com/ws/messages`
- 认证: 通过查询参数 `token` 或在连接后发送认证消息

#### 消息格式
```json
// 发送消息
{
  "type": "message",
  "conversation_id": "uuid",
  "content": "消息内容",
  "message_type": "text",
  "metadata": {}
}

// 接收消息
{
  "type": "message",
  "id": "uuid",
  "conversation_id": "uuid",
  "sender_type": "ai" | "human" | "system",
  "sender_id": "uuid",
  "content": "回复内容",
  "message_type": "text" | "image" | "product_card" | "order_card",
  "metadata": {},
  "created_at": "2023-01-01T00:00:00Z",
  "read_at": null
}

// 状态通知
{
  "type": "status",
  "conversation_id": "uuid",
  "status": "typing" | "online" | "offline",
  "user_id": "uuid",
  "timestamp": "2023-01-01T00:00:00Z"
}
```

### 4. 错误处理机制

#### 统一响应格式
```json
// 成功响应
{
  "success": true,
  "data": {...},
  "message": "操作成功"
}

// 错误响应
{
  "success": false,
  "error_code": "AUTH_FAILED",
  "message": "认证失败，请重新登录",
  "detail": "无效的token"
}
```

#### 常见错误码
- `AUTH_FAILED`: 认证失败
- `VALIDATION_ERROR`: 数据验证错误
- `NOT_FOUND`: 资源不存在
- `PERMISSION_DENIED`: 权限不足
- `RATE_LIMIT_EXCEEDED`: 请求频率超限
- `SERVER_ERROR`: 服务器内部错误

### 5. 安全机制

- **JWT认证**: 使用Bearer Token进行API认证
- **HTTPS传输**: 所有API请求通过HTTPS加密传输
- **输入验证**: 所有用户输入经过严格验证，防止XSS和SQL注入
- **请求频率限制**: 对敏感操作实施请求频率限制
- **数据脱敏**: 敏感信息在日志和错误信息中脱敏处理
- **CSRF保护**: API请求包含CSRF令牌验证
- **WebSocket认证**: WebSocket连接需要进行身份验证