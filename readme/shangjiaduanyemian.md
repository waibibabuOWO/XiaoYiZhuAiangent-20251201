# 商家端页面设计

src/
|-- assets/          # 静态资源（图片、样式、字体等）
|-- components/      # 可复用的UI组件
|   |-- common/      # 通用组件（按钮、输入框、模态框等）
|   |-- chat/        # 聊天相关组件（消息气泡、输入框、聊天窗口）
|   |-- analytics/   # 数据分析组件（图表、报表）
|   `-- ... 
|-- pages/           # 页面级组件
|   |-- Login/       # 登录页
|   |   |-- 功能：
|   |   |-- 1. 账号密码登录表单 - 对接后端 /api/v1/endpoints/auth.py 登录接口
|   |   |-- 2. 记住密码功能
|   |   |-- 3. 忘记密码链接
|   |-- Dashboard/   # 仪表盘（根据不同角色可能有不同视图）
|   |   |-- 功能：
|   |   |-- 1. 客服绩效概览 - 对接 /api/v1/endpoints/analytics.py
|   |   |-- 2. 实时会话监控 - 实时显示用户咨询状态
|   |   |-- 3. 今日数据统计 - 展示今日会话数、转化率等
|   |   |-- 4. 系统通知 - 显示重要通知
|   |-- ChatConsole/ # 客服聊天控制台
|   |   |-- 功能：
|   |   |-- 1. 会话列表 - 对接 conversations 表和后端 /api/v1/endpoints/conversations.py
|   |   |-- 2. 聊天窗口 - 对接 messages 表和后端 /api/v1/endpoints/messages.py
|   |   |-- 3. 消息输入框 - 支持文字、表情、图片、文件发送
|   |   |-- 4. 快捷回复 - 基于 prompt_templates 配置
|   |   |-- 5. 用户信息侧边栏 - 显示当前会话用户信息
|   |   |-- 6. 转人工/转AI功能 - 基于 handoff_triggers 配置
|   |-- Analytics/   # 数据分析页面
|   |   |-- 功能：
|   |   |-- 1. 会话统计 - 对接 /api/v1/endpoints/analytics.py
|   |   |-- 2. 客服绩效 - 对接 service_performance 表
|   |   |-- 3. AI表现分析 - 对接 ai_analytics 表
|   |   |-- 4. 趋势图表 - 展示历史数据趋势
|   |-- Settings/    # 设置页面
|   |   |-- 功能：
|   |   |-- 1. 系统设置 - 实时聊天开关、自动接受对话、客服最大会话数、默认语言、会话超时时间等配置
|   |   |-- 2. 通知设置 - 新对话通知、新消息通知、转接请求通知、通知声音等配置
|   |   |-- 3. 关于页面 - 系统简介、功能特点、版本信息
|   |-- Products/    # 产品管理页面（新增）
|   |   |-- 功能：
|   |   |-- 1. 产品列表展示 - 对接 products 表
|   |   |-- 2. 产品搜索和筛选
|   |   |-- 3. 产品详情查看
|   |   |-- 4. 产品知识库管理
|   |-- Orders/      # 订单管理页面（新增）
|   |   |-- 功能：
|   |   |-- 1. 订单列表展示 - 对接 orders 表
|   |   |-- 2. 订单状态筛选
|   |   |-- 3. 订单详情查看
|   |   |-- 4. 订单相关会话查询
|   `-- ...
|-- models/          # 数据模型（新增）
|   |-- user.model.ts         # 用户模型 - 对应数据库 users 表
|   |-- conversation.model.ts # 会话相关模型 - 对应数据库 conversations 表
|   |-- message.model.ts      # 消息相关模型 - 对应数据库 messages 表
|   |-- ai_config.model.ts    # AI配置模型 - 对应数据库 ai_configs 表
|   |-- product.model.ts      # 产品模型 - 对应数据库 products 表
|   |-- order.model.ts        # 订单模型 - 对应数据库 orders 表
|   |-- analytics.model.ts    # 数据分析模型
|   `-- ...
|-- services/        # API服务层
|   |-- auth.service.ts       # 认证服务 - 对接后端 /api/v1/endpoints/auth.py
|   |-- conversation.service.ts # 会话服务 - 对接后端 /api/v1/endpoints/conversations.py
|   |-- message.service.ts    # 消息服务 - 对接后端 /api/v1/endpoints/messages.py
|   |-- analytics.service.ts  # 数据分析服务 - 对接后端 /api/v1/endpoints/analytics.py
|   |-- settings.service.ts   # 设置服务
|   |-- websocket.service.ts  # WebSocket服务 - 对接后端 /api/v1/endpoints/websocket.py
|   |-- product.service.ts    # 产品服务 - 对接后端 /api/v1/endpoints/products.py
|   |-- order.service.ts      # 订单服务 - 对接后端 /api/v1/endpoints/orders.py
|   `-- ...
|-- hooks/           # 自定义Hooks
|-- store/           # Redux状态管理
|   |-- slices/      # Redux Toolkit slices
|   |-- index.js     # Store配置
|-- utils/           # 工具函数
|-- constants/       # 常量定义
|-- App.js           # 根组件
|-- index.js         # 入口文件
`-- router.js        # 路由配置

## 与用户端对接说明

### 1. 会话与消息流通
- 商家端 `ChatConsole` 页面与用户端 `ChatConsole` 页面通过 `conversations` 和 `messages` 表实现数据互通
- 支持双向实时消息推送，通过WebSocket实现即时通讯
- 共同使用相同的会话ID和消息ID确保数据一致性

### 2. 产品与订单信息共享
- 商家端 `Products` 页面管理的产品信息实时同步到用户端 `ProductDetail` 页面
- 订单状态变更会实时反映在用户端 `OrderList` 页面
- 支持从订单详情快速创建关联会话，实现精准客户服务

### 3. AI客服协同
- 商家端可配置AI客服行为，包括回复模板、转人工条件等
- 用户端与AI客服的交互受商家端配置控制
- 支持无缝切换AI与人工客服，保证服务连续性

### 4. 数据分析整合
- 商家端可查看用户端咨询数据统计
- 支持按会话、客服、产品等维度分析用户行为
- 基于数据分析优化客服策略和产品展示