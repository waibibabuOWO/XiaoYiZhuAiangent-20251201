// 测试数据导入脚本
// 运行方式：node import_test_data.js

const fs = require('fs');
const path = require('path');

// 模拟数据库连接
class MockDatabase {
  constructor() {
    this.data = {
      users: [],
      products: [],
      orders: [],
      chatMessages: [],
      groupChats: []
    };
  }

  async insert(collection, data) {
    if (!this.data[collection]) {
      this.data[collection] = [];
    }
    this.data[collection].push(...data);
    console.log(`✅ 成功导入 ${data.length} 条记录到 ${collection}`);
    return { insertedCount: data.length };
  }

  async find(collection, query = {}) {
    return this.data[collection] || [];
  }

  async clear(collection) {
    if (this.data[collection]) {
      const count = this.data[collection].length;
      this.data[collection] = [];
      console.log(`✅ 成功清空 ${collection} 中的 ${count} 条记录`);
      return { deletedCount: count };
    }
    return { deletedCount: 0 };
  }

  async count(collection) {
    return (this.data[collection] || []).length;
  }
}

// 实际数据库连接（根据项目实际情况修改）
class Database {
  constructor() {
    // 在这里初始化实际的数据库连接
    // 例如：MongoDB、MySQL等
    this.connected = false;
  }

  async connect() {
    try {
      // 模拟数据库连接
      await new Promise(resolve => setTimeout(resolve, 1000));
      this.connected = true;
      console.log('✅ 数据库连接成功');
      return true;
    } catch (error) {
      console.error('❌ 数据库连接失败:', error.message);
      return false;
    }
  }

  async insert(collection, data) {
    if (!this.connected) {
      throw new Error('数据库未连接');
    }

    // 实际的数据库插入逻辑
    // 例如：MongoDB的insertMany
    console.log(`✅ 成功导入 ${data.length} 条记录到 ${collection}`);
    return { insertedCount: data.length };
  }

  async clear(collection) {
    if (!this.connected) {
      throw new Error('数据库未连接');
    }

    // 实际的数据库清空逻辑
    // 例如：MongoDB的deleteMany({})
    console.log(`✅ 成功清空 ${collection}`);
    return { deletedCount: 0 };
  }
}

// 导入数据到数据库
async function importData(db, testData) {
  try {
    console.log('🚀 开始导入测试数据...');

    // 清空现有数据
    console.log('\n🧹 清空现有数据...');
    await Promise.all([
      db.clear('users'),
      db.clear('products'),
      db.clear('orders'),
      db.clear('chatMessages'),
      db.clear('groupChats')
    ]);

    // 导入新数据
    console.log('\n📥 导入新数据...');
    await Promise.all([
      db.insert('users', testData.users),
      db.insert('products', testData.products),
      db.insert('orders', testData.orders),
      db.insert('chatMessages', testData.chatMessages),
      db.insert('groupChats', testData.groupChats)
    ]);

    // 统计导入结果
    console.log('\n📊 数据导入统计：');
    console.log(`- 用户：${testData.users.length} 条`);
    console.log(`- 产品：${testData.products.length} 条`);
    console.log(`- 订单：${testData.orders.length} 条`);
    console.log(`- 聊天记录：${testData.chatMessages.length} 条`);
    console.log(`- 群聊：${testData.groupChats.length} 条`);

    console.log('\n🎉 测试数据导入完成！');
    return true;
  } catch (error) {
    console.error('❌ 数据导入失败:', error.message);
    return false;
  }
}

// 导出数据为JSON文件
function exportData(data, outputPath) {
  try {
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ 数据已导出到 ${outputPath}`);
    return true;
  } catch (error) {
    console.error('❌ 数据导出失败:', error.message);
    return false;
  }
}

// 主函数
async function main() {
  // 读取测试数据
  const testDataPath = path.join(__dirname, 'test_data.json');
  if (!fs.existsSync(testDataPath)) {
    console.error('❌ 测试数据文件不存在，请先运行 generate_test_data.js');
    return;
  }

  const testData = JSON.parse(fs.readFileSync(testDataPath, 'utf8'));
  console.log(`📁 读取到测试数据文件，生成时间：${testData.generated_at}`);

  // 使用模拟数据库（默认）
  // 如需使用实际数据库，请注释掉下面一行并取消注释实际数据库的代码
  const db = new MockDatabase();

  // 使用实际数据库（根据项目实际情况修改）
  // const db = new Database();
  // await db.connect();

  // 导入数据
  await importData(db, testData);

  // 如果需要，可以导出导入后的数据
  // exportData(db.data, path.join(__dirname, 'imported_data.json'));

  console.log('\n📋 使用说明：');
  console.log('1. 如需使用实际数据库，请修改 Database 类中的连接和操作逻辑');
  console.log('2. 可以根据需要调整数据导入顺序（例如：先导入用户，再导入订单）');
  console.log('3. 导入完成后，可以通过应用程序的界面查看和使用这些测试数据');
  console.log('4. 可以使用提供的测试账号登录系统：');
  testData.users.forEach(user => {
    console.log(`   - ${user.nickname} (${user.role}): 用户名 ${user.username}，密码 123456`);
  });
}

// 执行主函数
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { MockDatabase, Database, importData, exportData };