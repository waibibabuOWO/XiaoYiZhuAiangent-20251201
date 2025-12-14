// 测试对话ID统一修复的脚本
// 模拟normalizeConversationId方法的功能

// 实现normalizeConversationId方法
function normalizeConversationId(conversation, index) {
  // 复制对话对象，避免修改原始数据
  const normalized = { ...conversation };
  
  // 优先使用id字段，如果没有则使用_id
  if (!normalized.id) {
    if (normalized._id) {
      normalized.id = normalized._id.toString();
    } else if (normalized.conversation_id) {
      normalized.id = normalized.conversation_id.toString();
    } else {
      // 如果没有任何ID字段，生成一个临时ID
      normalized.id = `temp-${index}-${Date.now()}`;
      normalized._id = normalized.id;
      console.warn('对话缺少ID字段，使用临时ID:', normalized.id);
    }
  } else if (normalized._id && !normalized._id.toString) {
    // 如果id存在但_id不存在，确保_id也存在
    normalized._id = normalized.id;
  }
  
  // 确保ID是字符串
  normalized.id = normalized.id.toString();
  if (normalized._id) {
    normalized._id = normalized._id.toString();
  }
  
  return normalized;
}

// 测试用例
const testConversations = [
  // 情况1：只有id字段
  { id: "693cc849f9240ceca08fe558", user_name: "用户1" },
  
  // 情况2：只有_id字段（字符串）
  { _id: "693cc849f9240ceca08fe559", user_name: "用户2" },
  
  // 情况3：只有_id字段（数字）
  { _id: 1234567890, user_name: "用户3" },
  
  // 情况4：只有conversation_id字段
  { conversation_id: "693cc849f9240ceca08fe560", user_name: "用户4" },
  
  // 情况5：同时有id和_id字段
  { id: "693cc849f9240ceca08fe561", _id: "693cc849f9240ceca08fe561", user_name: "用户5" },
  
  // 情况6：同时有id和conversation_id字段
  { id: "693cc849f9240ceca08fe562", conversation_id: "693cc849f9240ceca08fe562", user_name: "用户6" },
  
  // 情况7：同时有_id和conversation_id字段
  { _id: "693cc849f9240ceca08fe563", conversation_id: "693cc849f9240ceca08fe563", user_name: "用户7" },
  
  // 情况8：没有任何ID字段
  { user_name: "用户8" }
];

// 运行测试
console.log("=== 开始测试对话ID统一修复 ===");

testConversations.forEach((conv, index) => {
  console.log(`\n测试用例 ${index + 1}:`);
  console.log("原始对话:", conv);
  
  const normalized = normalizeConversationId(conv, index);
  console.log("标准化后:", normalized);
  
  // 验证结果
  if (normalized.id && typeof normalized.id === "string") {
    console.log("✅ ID验证通过");
  } else {
    console.log("❌ ID验证失败");
  }
  
  if (normalized._id && typeof normalized._id === "string") {
    console.log("✅ _ID验证通过");
  } else {
    console.log("❌ _ID验证失败");
  }
});

console.log("\n=== 测试完成 ===");
