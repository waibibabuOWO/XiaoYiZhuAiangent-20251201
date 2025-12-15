import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

class Database {
  constructor() {
    this.connect();
  }

  async connect() {
    try {
      // MongoDB连接配置
      const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/xiaoshou';
      
      // 连接选项
      const options = {
        autoIndex: true, // 自动创建索引
        maxPoolSize: 10, // 连接池大小
        serverSelectionTimeoutMS: 5000, // 服务器选择超时时间
        socketTimeoutMS: 45000, // socket超时时间
        family: 4 // 使用IPv4
      };

      // 连接到MongoDB
      await mongoose.connect(mongoURI, options);
      
      console.log('✅ MongoDB连接成功');
      console.log(`📊 数据库: ${mongoose.connection.db.databaseName}`);
      console.log(`🌐 主机: ${mongoose.connection.host}:${mongoose.connection.port}`);
      
      // 监听连接事件
      mongoose.connection.on('connected', () => {
        console.log('🔄 Mongoose已连接到MongoDB');
      });

      mongoose.connection.on('error', (err) => {
        console.error('❌ Mongoose连接错误:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️  Mongoose连接断开');
      });

      // 程序退出时关闭数据库连接
      process.on('SIGINT', async () => {
        await mongoose.connection.close();
        console.log('🔌 MongoDB连接已关闭');
        process.exit(0);
      });

    } catch (error) {
      console.error('❌ MongoDB连接失败:', error.message);
      console.log('请检查：');
      console.log('1. MongoDB服务是否启动');
      console.log('2. 连接字符串是否正确');
      console.log('3. 防火墙是否允许27017端口');
      process.exit(1);
    }
  }

  // 获取数据库连接状态
  getStatus() {
    return {
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name,
      models: Object.keys(mongoose.connection.models)
    };
  }
}

export default new Database();