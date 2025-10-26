// 开发环境配置
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  websocketUrl: 'ws://localhost:3000/ws',
  wsUrl: 'ws://localhost:3000/ws',
  mockDataEnabled: true, // 强制使用模拟数据
  appVersion: '1.0.0',
  version: '1.0.0',
  useMockData: true, // 强制使用模拟数据
  features: {
    enableRealTimeChat: true,
    enableFileUpload: true,
    enableEmojiPicker: true,
    enableQuickReplies: true
  }
};