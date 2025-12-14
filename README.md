# XiaoshouApp

XiaoshouApp 是一个基于 AI 驱动的销售管理系统，主要用于企业客户服务和销售流程管理。系统提供实时聊天功能，支持 AI 自动回复和人工客服干预，同时集成了订单管理、会话跟踪和数据分析等功能。

## 项目概述

XiaoshouApp 是一个面向销售场景的智能聊天应用，主要功能包括：

- **用户端功能**：
  - 聊天历史记录管理
  - 对话搜索和分类功能
  - 对话状态管理（未读、已读、归档）
  - 实时消息接收和发送
  - 个人资料管理
  - 对话保留和继续功能

- **商家端功能**：
  - 聊天控制台
  - 用户对话添加功能
  - 完整对话历史查看
  - 消息管理和回复
  - 对话分类和筛选
  - 实时聊天支持

## 技术栈

### 前端技术
- **框架**：Angular 20.x
- **UI组件库**：Angular Material
- **状态管理**：RxJS + Angular Signals
- **HTTP客户端**：Angular HttpClient
- **路由**：Angular Router
- **通知服务**：Toastr
- **样式**：SCSS
- **实时通信**：WebSocket

### 后端技术
- **服务器**：Node.js + Express 5.x
- **数据库**：MongoDB 8.x
- **认证**：JWT (JSON Web Tokens)
- **API**：RESTful API
- **实时通信**：WebSocket
- **AI集成**：Coze API
- **文件上传**：Multer

### 开发工具
- **构建工具**：Angular CLI 20.3.7
- **依赖管理**：npm
- **测试工具**：Mocha/Chai、Karma/Jasmine
- **代码格式化**：Prettier

## 项目结构

```
├── public/             # 静态资源文件
├── readme/             # 项目文档
│   ├── huoduan.md         # 移动端相关文档
│   ├── shangjiaduanyemian.md  # 商家端页面文档
│   ├── shujuku.md         # 数据库文档
│   ├── yonghuduanyemian.md    # 用户端页面文档
│   ├── 功能优化建议.md        # 功能优化建议
│   ├── 对话功能重新设计方案.md    # 对话功能设计方案
│   └── 项目分析报告.md        # 项目分析报告
├── server/             # 后端代码
│   ├── models/         # 后端数据模型
│   │   ├── conversation.js  # 对话模型
│   │   ├── message.js       # 消息模型
│   │   ├── user.js          # 用户模型
│   │   └── category.js      # 分类模型
│   ├── services/       # 后端服务
│   │   └── coze.service.js  # Coze AI服务
│   └── index.js        # 后端入口文件
├── src/                # 前端代码
│   ├── app/            # 应用根组件
│   ├── assets/         # 前端资源
│   ├── components/     # 通用组件
│   │   ├── CategoryManager/  # 分类管理组件
│   │   ├── chat/            # 聊天相关组件
│   │   └── common/          # 通用组件
│   ├── constants/      # 常量定义
│   ├── environments/   # 环境配置
│   ├── hooks/          # 自定义钩子
│   ├── models/         # 前端数据模型
│   │   ├── conversation.model.ts  # 对话模型
│   │   ├── message.model.ts       # 消息模型
│   │   └── user.model.ts          # 用户模型
│   ├── pages/          # 页面组件
│   │   ├── UserChatHistory/   # 用户聊天历史页面
│   │   ├── ChatConsole/       # 商家聊天控制台
│   │   └── UserDashboard/     # 用户仪表板
│   ├── services/       # 前端服务
│   │   ├── conversation.service.ts  # 对话服务
│   │   ├── message.service.ts       # 消息服务
│   │   ├── auth.service.ts          # 认证服务
│   │   └── websocket.service.ts     # WebSocket服务
│   ├── shared/         # 共享资源
│   └── utils/          # 工具函数
├── test/               # 测试文件
└── package.json        # 项目依赖
```

### 主要模块说明

#### 前端模块
- **UserChatHistory**：用户聊天历史管理页面，实现对话加载、搜索、筛选、排序和操作功能
- **ChatConsole**：商家聊天控制台页面，实现对话管理、消息回复和用户对话添加功能
- **UserDashboard**：用户仪表板，提供用户信息和功能入口
- **ConsoleOverview**：商家控制台概览，展示关键指标和统计信息
- **Analytics**：数据分析页面，提供销售和客服数据可视化

#### 后端模块
- **Conversation**：对话管理，处理对话的创建、更新、删除和查询
- **Message**：消息管理，处理消息的发送、接收和存储
- **User**：用户管理，处理用户认证、授权和信息管理
- **Category**：分类管理，处理对话分类的创建、更新和删除
- **WebSocket**：实时通信，提供双向数据传输功能
- **AI Integration**：AI集成，与Coze API对接实现智能回复功能

## 安装和运行

### 环境要求
- Node.js 18+
- MongoDB 5+

### 安装步骤

1. 克隆项目
```bash
git clone <repository-url>
cd XiaoshouApp
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
创建 `.env` 文件，配置以下环境变量：
```
# 服务器配置
PORT=3000

# 数据库配置
MONGODB_URI=mongodb://localhost:27017/xiaoshou

# JWT配置
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# AI服务配置（Coze API）
COZE_API_KEY=your-coze-api-key
COZE_BOT_ID=your-coze-bot-id

# 文件上传配置
UPLOAD_DIR=./uploads
```

### 启动应用

#### 启动后端服务器
```bash
# 普通启动
node server/index.js

# 开发模式（使用nodemon自动重启）
npm run dev
```

#### 启动前端开发服务器
```bash
# 默认端口4200
npm run start

# 指定端口4201
npm run start:4201
```
npm run start:4201
```

#### 同时启动前后端（推荐使用两个终端）
```bash
# 终端1：启动后端
npm run dev

# 终端2：启动前端
npm run start:4201
```

应用将在以下地址运行：
- 前端：http://localhost:4201
- 后端 API：http://localhost:3000
- WebSocket：ws://localhost:3000

## 测试

项目包含完整的测试套件，包括前端和后端测试。

### 运行后端测试
```bash
node test_server.js
```

### 运行前端测试
```bash
ng test
```

### 运行集成测试
```bash
node test_integrated.js
```

## API 文档

### 主要 API 端点

#### 认证相关
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/forgot-password` - 忘记密码

#### 对话相关
- `GET /api/conversations` - 获取对话列表
- `POST /api/conversations` - 创建新对话
- `GET /api/conversations/:id` - 获取对话详情
- `PUT /api/conversations/:id` - 更新对话
- `DELETE /api/conversations/:id` - 删除对话

#### 消息相关
- `GET /api/conversations/:id/messages` - 获取对话消息
- `POST /api/conversations/:id/messages` - 发送消息
- `DELETE /api/messages/:id` - 删除消息

#### 分类相关
- `GET /api/categories` - 获取分类列表
- `POST /api/categories` - 创建分类
- `PUT /api/categories/:id` - 更新分类
- `DELETE /api/categories/:id` - 删除分类

## 开发指南

### 代码规范
- 前端代码使用 TypeScript，遵循 Angular 代码规范
- 后端代码使用 JavaScript，遵循 Node.js 最佳实践
- 所有代码使用 Prettier 进行格式化

### 提交规范
- 使用语义化提交消息
- 每个提交只包含一个功能或修复

### 部署

#### 构建生产版本
```bash
ng build --prod
```

构建后的文件将存储在 `dist/` 目录中，可以部署到任何静态文件服务器。

## 功能实现详情

### 用户端功能

#### 对话管理功能
用户端对话管理功能在 `src/pages/UserChatHistory/` 目录下实现，主要功能包括：
- 对话加载和显示（支持分页）
- 对话搜索和筛选（按分类、时间范围、状态）
- 对话排序（最新、最早、未读优先）
- 对话操作（删除、分享、查看详情、归档）
- 分类管理（创建、更新、删除分类）
- 对话卡片展示（含头像、用户信息、分类标签、未读指示、最后消息预览）

#### 对话搜索和分类功能
对话搜索和分类功能与对话管理功能集成在同一组件中，主要功能包括：
- 高级搜索（日期范围、搜索范围选择）
- 分类筛选和管理（分类下拉选择）
- 搜索结果排序和分页
- 搜索无结果处理（含重置搜索按钮）
- 搜索状态显示和统计信息

#### 对话保留和继续功能
基于重新设计的对话功能，用户可以：
- 保留多次对话记录
- 在下次访问时继续之前的交流
- 管理多个独立对话

### 商家端功能

#### 聊天控制台功能
商家聊天控制台在 `src/pages/ChatConsole/` 目录下实现，主要功能包括：
- 对话列表展示和搜索
- 对话详情查看（完整聊天历史）
- 消息发送和回复
- 对话状态管理

#### 添加用户对话功能
商家端添加用户对话功能在聊天控制台中实现，主要功能包括：
- 添加新对话界面（模态框）
- 客户信息输入和搜索
- 历史消息添加
- 对话创建和管理

## 数据模型设计

### 对话模型 (Conversation)
```javascript
// 后端 server/models/conversation.js
export default mongoose.model('Conversation', {
  id: String,
  user_id: String,
  user_name: String,
  status: String, // active, closed, archived
  created_at: Date,
  updated_at: Date,
  last_message_at: Date,
  last_message: String,
  unread_count: Number,
  category_id: String,
  
  // 增强字段
  title: String, // 对话标题
  type: String, // "user_ai", "user_merchant", "mixed"
  participants: [{
    user_id: String,
    user_name: String,
    user_type: String, // "user", "merchant", "ai"
    joined_at: Date,
    last_read_at: Date
  }],
  metadata: {
    auto_generated_title: Boolean,
    last_ai_response_at: Date,
    total_messages: Number,
    user_message_count: Number,
    ai_message_count: Number,
    merchant_message_count: Number
  }
});
```

### 消息模型 (Message)
```javascript
// 后端 server/models/message.js
export default mongoose.model('Message', {
  id: String,
  conversation_id: String,
  sender_type: String, // "customer", "ai", "service"
  sender_id: String,
  sender_name: String,
  content: String,
  content_type: String, // "text", "image", "file", "system"
  message_type: String, // "text", "system"
  message_direction: String, // "incoming", "outgoing"
  status: String, // "sent", "delivered", "read"
  created_at: Date,
  
  // 增强字段
  read_by: [{
    user_id: String,
    read_at: Date
  }],
  related_to: String, // 关联的消息ID
  ai_metadata: {
    prompt_tokens: Number,
    completion_tokens: Number,
    model: String,
    response_time: Number
  }
});
```

## 开发和部署指南

### 开发流程
1. **分支管理**：使用Git进行版本控制，建议使用功能分支开发模式
2. **代码规范**：
   - 前端代码使用TypeScript，遵循Angular代码规范
   - 后端代码使用JavaScript，遵循Node.js最佳实践
   - 所有代码使用Prettier进行格式化
3. **提交规范**：使用语义化提交消息（feat: 新功能, fix: 修复bug, docs: 文档更新, style: 代码格式, refactor: 代码重构, test: 测试更新, chore: 构建/依赖更新）

### 测试流程
1. **单元测试**：
   ```bash
   # 前端单元测试
   ng test
   
   # 后端单元测试
   node test_server.js
   ```
2. **集成测试**：
   ```bash
   node test_integrated.js
   ```
3. **API测试**：
   ```bash
   node test_api_response.js
   node test_message_api.js
   ```

### 部署流程
1. **构建生产版本**：
   ```bash
   ng build --prod
   ```
2. **部署后端**：
   - 将server目录部署到Node.js环境
   - 配置环境变量
   - 启动服务：`node server/index.js`
3. **部署前端**：
   - 将dist目录部署到静态文件服务器
   - 配置Nginx或Apache反向代理
4. **数据库部署**：
   - 安装MongoDB
   - 创建数据库和用户
   - 导入初始数据（可选）

## 项目文档

项目包含详细的文档说明，位于`readme/`目录下：

- **项目分析报告.md**：完整的项目分析和架构说明
- **对话功能重新设计方案.md**：对话功能的详细设计和实现方案
- **功能优化建议.md**：系统功能的优化建议
- **商家端页面文档.md**：商家端页面的使用说明
- **用户端页面文档.md**：用户端页面的使用说明
- **数据库文档.md**：数据库设计和使用说明
- **移动端相关文档.md**：移动端适配和使用说明

## 故障排除

### 常见问题

1. **端口占用**
   - 错误：`Port 4200 is already in use`
   - 解决方案：使用其他端口启动前端服务器，如 `npm run start:4201`

2. **数据库连接失败**
   - 错误：`MongoDB connection error`
   - 解决方案：确保MongoDB服务已启动，检查连接字符串配置

3. **认证失败**
   - 错误：`Invalid token` 或 `Unauthorized`
   - 解决方案：检查JWT密钥配置，确保用户已正确登录

4. **WebSocket连接问题**
   - 错误：`WebSocket connection failed`
   - 解决方案：检查服务器WebSocket配置，确保端口和路径正确

5. **AI服务集成问题**
   - 错误：`Coze API error`
   - 解决方案：检查Coze API密钥和Bot ID配置，确保网络连接正常

## 联系方式

如有问题或建议，请通过以下方式联系：
- 项目维护者：[项目团队]
- 技术支持：[支持邮箱]

## 许可证

[MIT License]()
