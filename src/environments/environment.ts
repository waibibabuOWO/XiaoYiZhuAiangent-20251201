// 开发环境配置
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  websocketUrl: 'ws://localhost:5000/ws',
  wsUrl: 'ws://localhost:5000/ws',
  mockDataEnabled: false, // 禁用模拟数据，使用真实API
  appVersion: '1.0.0',
  version: '1.0.0',
  useMockData: false, // 禁用模拟数据，使用真实API
  features: {
    enableRealTimeChat: true,
    enableFileUpload: true,
    enableEmojiPicker: true,
    enableQuickReplies: true
  }
};