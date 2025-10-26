# 数据库设计文档

## 数据库表结构

### 1. 用户与权限管理表

#### 用户表 (users)
```
users
├── id (UUID, PK)
├── email (String, Unique)
├── password_hash (String)
├── name (String)
├── role (Enum: 'admin', 'shop_owner', 'service_manager', 'ops_manager')
├── shop_id (UUID, FK → shops.id)
├── avatar_url (String)
├── is_active (Boolean)
├── last_login_at (DateTime)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 对应前端 `user.model.ts` 模型
- 为用户端 `Profile` 页面提供个人信息数据
- 为 `Login` 和 `Register` 页面提供认证数据支持
- 与后端 `POST /api/v1/auth/login` 和 `POST /api/v1/auth/register` 接口对接
- `last_login_at` 用于在用户端显示登录历史记录

#### 店铺表 (shops)
```
shops
├── id (UUID, PK)
├── name (String)
├── platform (Enum: 'shopify', 'taobao', 'jd', 'pdd')
├── platform_shop_id (String)
├── access_token (String)
├── webhook_url (String)
├── settings (JSON) -- 店铺个性化设置
├── subscription_plan (Enum: 'basic', 'pro', 'enterprise')
├── subscription_expires_at (DateTime)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为用户端提供商家店铺信息，在聊天界面显示店铺名称和logo
- 支持多店模式，用户可选择不同店铺进行咨询
- `platform` 字段用于标识电商平台类型，前端根据不同平台显示对应图标
- `settings` 存储店铺个性化配置，用于定制聊天界面样式
- 与 `Dashboard` 页面的商家选择器组件对接

### 2. AI对话核心表

#### 会话表 (conversations)
```
conversations
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── customer_user_id (String) -- 平台用户ID
├── customer_name (String)
├── customer_phone (String)
├── status (Enum: 'active', 'closed', 'transferred')
├── assigned_to (UUID, FK → users.id) -- 分配的人工客服
├── ai_handled (Boolean) -- 是否AI处理
├── satisfaction_score (Integer) -- 满意度评分
├── tags (JSON) -- 会话标签
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 对应前端 `conversation.model.ts` 模型
- 为 `Dashboard` 和 `ChatConsole` 页面提供会话列表数据
- 与后端 `GET /api/v1/conversations` 和 `POST /api/v1/conversations` 接口对接
- `status` 字段控制会话在用户端的显示状态
- `ai_handled` 字段标识当前是AI客服还是人工客服，用户端据此显示不同标识
- `satisfaction_score` 用于存储会话结束后的用户评价

#### 消息表 (messages)
```
messages
├── id (UUID, PK)
├── conversation_id (UUID, FK → conversations.id)
├── sender_type (Enum: 'customer', 'ai', 'service')
├── sender_id (UUID) -- 发送者ID
├── content (Text)
├── message_type (Enum: 'text', 'image', 'product_card', 'order_card')
├── metadata (JSON) -- 附加数据
├── intent_detected (String) -- AI检测的意图
├── is_handoff_trigger (Boolean) -- 是否触发转人工
├── created_at (DateTime)
└── read_at (DateTime)
```

**与前端对接说明**：
- 对应前端 `message.model.ts` 模型
- 为 `ChatConsole` 页面提供聊天消息数据
- 通过WebSocket实时推送消息给用户端，对接 `/ws/messages` 端点
- `message_type` 支持富媒体消息展示，包括产品卡片和订单卡片
- `sender_type` 区分发送者身份，用户端据此显示不同的消息气泡样式
- `read_at` 字段用于标记消息已读状态，实现未读消息提醒功能
- `metadata` 存储消息关联的产品详情、订单详情等额外信息

#### AI配置表 (ai_configs)
```
ai_configs
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── model_name (String) -- 使用的AI模型
├── temperature (Float)
├── max_tokens (Integer)
├── prompt_templates (JSON) -- 各种场景的提示词模板
├── handoff_triggers (JSON) -- 转人工触发条件
├── product_knowledge_base (JSON) -- 产品知识库
├── is_active (Boolean)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为 `ChatConsole` 页面提供常用问题快捷回复数据
- `prompt_templates` 支持AI智能回复生成，影响用户端聊天体验
- 控制AI客服与人工客服的切换逻辑，影响用户端转人工功能
- 与后端 `GET /api/v1/ai/settings` 接口对接

### 3. 商品与订单集成表

#### 商品表 (products)
```
products
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── platform_product_id (String)
├── name (String)
├── description (Text)
├── price (Decimal)
├── original_price (Decimal)
├── stock (Integer)
├── images (JSON) -- 图片URL数组
├── category (String)
├── tags (JSON)
├── specs (JSON) -- 商品规格
├── is_active (Boolean)
├── last_synced_at (DateTime)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 对应前端 `product.model.ts` 模型
- 为 `ProductDetail` 页面提供产品详情数据
- 与后端 `GET /api/v1/products/:id` 和 `GET /api/v1/products` 接口对接
- `specs` 字段存储产品规格信息，支持用户端规格选择功能
- `images` 字段存储产品图片URL，支持轮播展示
- 支持收藏产品功能，与 `favorites` 表关联
- 支持从产品详情页快速发起咨询，创建关联会话

#### 订单表 (orders)
```
orders
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── platform_order_id (String)
├── customer_user_id (String)
├── customer_name (String)
├── total_amount (Decimal)
├── status (String)
├── items (JSON) -- 订单商品详情
├── shipping_address (JSON)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 对应前端 `order.model.ts` 模型
- 为 `OrderList` 页面提供订单列表和详情数据
- 与后端 `GET /api/v1/orders` 和 `GET /api/v1/orders/:id` 接口对接
- `items` 字段存储订单商品信息，支持订单详情展示
- `status` 字段实时更新订单状态，用户端显示当前订单处理阶段
- 支持订单状态筛选功能
- 支持基于订单创建客服咨询会话，与 `ChatConsole` 页面集成

#### 收藏表 (favorites)
```
favorites
├── id (UUID, PK)
├── user_id (UUID, FK → users.id)
├── product_id (UUID, FK → products.id)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为用户端提供产品收藏功能，支持收藏/取消收藏操作
- 与后端 `POST /api/v1/favorites` 和 `DELETE /api/v1/favorites/:id` 接口对接
- 用于构建用户的收藏列表页面
- 与 `ProductDetail` 页面集成，显示收藏状态

### 4. 营销与分析表

#### 营销活动表 (campaigns)
```
campaigns
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── name (String)
├── type (Enum: 'coupon', 'discount', 'push_message')
├── trigger_condition (JSON) -- 触发条件
├── action (JSON) -- 执行动作
├── is_active (Boolean)
├── start_time (DateTime)
├── end_time (DateTime)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为用户端 `Dashboard` 页面提供公告/活动信息展示数据
- 与后端 `GET /api/v1/campaigns/active` 接口对接
- 支持营销活动的实时推送
- `type` 字段区分不同类型的营销活动，前端根据类型展示不同样式
- `trigger_condition` 控制活动触发逻辑，影响用户端展示时机

#### 客服绩效表 (service_performance)
```
service_performance
├── id (UUID, PK)
├── user_id (UUID, FK → users.id)
├── date (Date)
├── total_conversations (Integer)
├── successful_conversions (Integer)
├── total_sales (Decimal)
├── average_rating (Float)
├── response_time_avg (Integer) -- 平均响应时间(秒)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为用户端提供客服质量数据，展示平均响应时间等信息
- 支持会话结束后的满意度评价与绩效关联
- 与后端 `GET /api/v1/service/performance` 接口对接
- `response_time_avg` 用于在用户端显示预计等待时间

#### AI分析表 (ai_analytics)
```
ai_analytics
├── id (UUID, PK)
├── shop_id (UUID, FK → shops.id)
├── date (Date)
├── total_conversations (Integer)
├── ai_handled_conversations (Integer)
├── ai_conversion_rate (Float)
├── common_intents (JSON) -- 常见意图统计
├── handoff_reasons (JSON) -- 转人工原因统计
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 基于常见意图统计为用户提供智能快捷回复建议
- 支持AI客服与人工客服的智能切换
- 为用户端聊天体验优化提供数据支持
- `common_intents` 用于分析用户常见问题，优化AI客服回复质量
- `handoff_reasons` 用于改进转人工逻辑，提高用户体验

### 5. 通知表 (notifications)
```
notifications
├── id (UUID, PK)
├── user_id (UUID, FK → users.id)
├── title (String)
├── content (Text)
├── type (String)
├── is_read (Boolean)
├── related_id (UUID)
├── related_type (String)
├── created_at (DateTime)
└── updated_at (DateTime)
```

**与前端对接说明**：
- 为用户端提供消息通知功能，包括新消息、订单状态更新、活动通知等
- 与后端 `GET /api/v1/notifications` 和 `PUT /api/v1/notifications/:id/read` 接口对接
- `type` 字段区分通知类型，用户端据此显示不同样式
- `is_read` 字段控制未读消息标记
- `related_id` 和 `related_type` 用于关联到具体的会话、订单或产品
- 支持点击通知跳转到相关页面的功能