1.用户与权限管理表
-- 用户表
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

-- 店铺表  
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

2.AI对话核心表
-- 会话表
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

-- 消息表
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

-- AI配置表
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
3.商品与订单集成表
-- 商品表 (从电商平台同步)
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

-- 订单表 (从电商平台同步)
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

4.营销与分析表
 -- 营销活动表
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

-- 客服绩效表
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

-- AI分析表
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