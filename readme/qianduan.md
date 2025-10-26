src/
|-- assets/          # 静态资源（图片、样式、字体等）
|-- components/      # 可复用的UI组件
|   |-- common/      # 通用组件（按钮、输入框、模态框等）
|   |-- chat/        # 聊天相关组件（消息气泡、输入框、聊天窗口）
|   |-- analytics/   # 数据分析组件（图表、报表）
|   `-- ... 
|-- pages/           # 页面级组件
|   |-- Login/       # 登录页
|   |-- Dashboard/   # 仪表盘（根据不同角色可能有不同视图）
|   |-- ChatConsole/ # 客服聊天控制台
|   |-- Analytics/   # 数据分析页面
|   |-- Settings/    # 设置页面
|   |   |-- 功能：
|   |   |-- 1. 系统设置 - 实时聊天开关、自动接受对话、客服最大会话数、默认语言、会话超时时间等配置
|   |   |-- 2. 通知设置 - 新对话通知、新消息通知、转接请求通知、通知声音等配置
|   |   |-- 3. 关于页面 - 系统简介、功能特点、版本信息
|   `-- ...
|-- hooks/           # 自定义Hooks
|-- services/        # API服务层
|-- store/           # Redux状态管理
|   |-- slices/      # Redux Toolkit slices
|   |-- index.js     # Store配置
|-- utils/           # 工具函数
|-- constants/       # 常量定义
|-- App.js           # 根组件
|-- index.js         # 入口文件
`-- router.js        # 路由配置