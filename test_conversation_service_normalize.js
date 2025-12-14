// 测试ConversationService中的normalizeConversation方法

// 模拟Conversation接口
class Conversation {
  constructor(init = {}) {
    this.id = init.id;
    this._id = init._id;
    this.conversation_id = init.conversation_id;
    this.user_id = init.user_id;
    this.user_name = init.user_name;
    this.user_avatar = init.user_avatar;
    this.title = init.title;
    this.type = init.type;
    this.last_message = init.last_message;
    this.last_message_at = init.last_message_at;
    this.unread_count = init.unread_count;
    this.status = init.status;
    this.created_at = init.created_at;
    this.updated_at = init.updated_at;
    this.is_pinned = init.is_pinned;
    this.rating = init.rating;
    this.rating_comment = init.rating_comment;
    this.category = init.category;
    this.category_id = init.category_id;
    this.shop_id = init.shop_id;
    this.ai_handled = init.ai_handled;
    this.customer_user_id = init.customer_user_id;
    this.assigned_to = init.assigned_to;
    this.customer_info = init.customer_info;
    this.related = init.related;
    this.participants = init.participants;
    this.metadata = init.metadata;
  }
}

// 模拟normalizeConversation方法
function normalizeConversation(conversation) {
  if (!conversation) return conversation;
  
  const normalized = { ...conversation };
  
  // 确保有id字段（优先级：id > _id > conversation_id）
  if (!normalized.id) {
    if (normalized._id) {
      normalized.id = normalized._id.toString();
    } else if (normalized.conversation_id) {
      normalized.id = normalized.conversation_id.toString();
    }
  }
  
  // 确保_id也是字符串
  if (normalized._id && typeof normalized._id !== 'string') {
    normalized._id = normalized._id.toString();
  }
  
  return normalized;
}

// 模拟ConversationListResponse接口
class ConversationListResponse {
  constructor(init = {}) {
    this.items = init.items || [];
    this.total = init.total || 0;
    this.page = init.page || 1;
    this.page_size = init.page_size || 10;
    this.has_more = init.has_more || false;
    this.unread_total = init.unread_total;
    this.conversations = init.conversations;
  }
}

// 测试用例
const testCases = [
  // 情况1：只有id字段
  {
    id: "693cc849f9240ceca08fe558",
    user_name: "用户1",
    unread_count: 0,
    status: "active",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-01T00:00:00Z"
  },
  
  // 情况2：只有_id字段（字符串）
  {
    _id: "693cc849f9240ceca08fe559",
    user_name: "用户2",
    unread_count: 1,
    status: "active",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-01T00:00:00Z"
  },
  
  // 情况3：只有_id字段（数字）
  {
    _id: 1234567890,
    user_name: "用户3",
    unread_count: 2,
    status: "closed",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-01T00:00:00Z"
  },
  
  // 情况4：同时有id和_id字段（不同值）
  {
    id: "conversation-123",
    _id: "693cc849f9240ceca08fe560",
    user_name: "用户4",
    unread_count: 0,
    status: "active",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-01T00:00:00Z"
  },
  
  // 情况5：只有conversation_id字段
  {
    conversation_id: "7890123456",
    user_name: "用户5",
    unread_count: 0,
    status: "active",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-01T00:00:00Z"
  }
];

// 测试单个对话的标准化
console.log("=== 测试单个对话的标准化 ===");

testCases.forEach((testCase, index) => {
  console.log(`\n测试用例 ${index + 1}:`);
  console.log("原始对话:", testCase);
  
  const normalized = normalizeConversation(testCase);
  console.log("标准化后:", normalized);
  
  // 验证结果
  if (normalized.id && typeof normalized.id === "string") {
    console.log("✅ ID验证通过");
  } else {
    console.log("❌ ID验证失败");
  }
  
  if (normalized._id && typeof normalized._id === "string") {
    console.log("✅ _ID验证通过");
  } else if (!normalized._id) {
    console.log("⚠️  _ID不存在");
  } else {
    console.log("❌ _ID验证失败");
  }
});

// 测试ConversationListResponse的标准化
console.log("\n=== 测试ConversationListResponse的标准化 ===");

// 创建测试响应
const testResponse1 = new ConversationListResponse({
  items: testCases.slice(0, 3),
  total: 3,
  page: 1,
  page_size: 10,
  has_more: false
});

const testResponse2 = new ConversationListResponse({
  conversations: testCases.slice(3),
  total: 2,
  page: 1,
  page_size: 10,
  has_more: false
});

// 测试items字段的标准化
console.log("\n响应1 - 测试items字段:");
console.log("原始响应:", testResponse1);

if (testResponse1 && testResponse1.items) {
  testResponse1.items = testResponse1.items.map(item => normalizeConversation(item));
}

console.log("标准化后响应:", testResponse1);

// 测试conversations字段的标准化
console.log("\n响应2 - 测试conversations字段:");
console.log("原始响应:", testResponse2);

if (testResponse2 && testResponse2.conversations) {
  testResponse2.conversations = testResponse2.conversations.map(item => normalizeConversation(item));
}

console.log("标准化后响应:", testResponse2);

console.log("\n=== 测试完成 ===");
