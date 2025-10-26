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
|   |   |   |   |-- auth.py
|   |   |   |   |-- conversations.py
|   |   |   |   |-- analytics.py
|   |   |   |   |-- integrations.py
|   |   |   |   `-- settings.py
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
|   |   |   |-- user.py
|   |   |   |-- conversation.py
|   |   |   `-- ...
|   |   `-- schemas/       # Pydantic模型
|   |       |-- __init__.py
|   |       |-- user.py
|   |       |-- conversation.py
|   |       `-- ...
|   |
|   |-- services/          # 业务逻辑层
|   |   |-- __init__.py
|   |   |-- auth_service.py
|   |   |-- conversation_service.py
|   |   |-- ai_service.py
|   |   |-- analytics_service.py
|   |   |-- integration_service.py
|   |   `-- notification_service.py
|   |
|   |-- crud/             # 数据库操作层
|   |   |-- __init__.py
|   |   |-- crud_user.py
|   |   |-- crud_conversation.py
|   |   `-- ...
|   |
|   |-- ai/               # AI相关模块
|   |   |-- __init__.py
|   |   |-- llm/
|   |   |   |-- __init__.py
|   |   |   |-- base.py
|   |   |   |-- openai_client.py
|   |   |   `-- local_llm.py
|   |   |-- intent_detection.py
|   |   |-- response_generator.py
|   |   `-- prompt_templates/
|   |
|   |-- integrations/     # 第三方集成
|   |   |-- __init__.py
|   |   |-- base.py
|   |   |-- shopify.py
|   |   |-- taobao.py
|   |   `-- erp.py
|   |
|   |-- analytics/        # 数据分析
|   |   |-- __init__.py
|   |   |-- metrics.py
|   |   |-- reports.py
|   |   `-- realtime.py
|   |
|   `-- utils/           # 工具函数
|       |-- __init__.py
|       |-- validators.py
|       |-- formatters.py
|       `-- helpers.py
|
|-- tests/               # 测试目录
|   |-- __init__.py
|   |-- conftest.py
|   |-- test_api/
|   |-- test_services/
|   `-- test_ai/
|
|-- migrations/          # 数据库迁移
|-- requirements.txt     # Python依赖
|-- Dockerfile          # 容器配置
|-- docker-compose.yml  # 服务编排
`-- README.md