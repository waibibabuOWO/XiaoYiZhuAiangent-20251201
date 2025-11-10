// API相关常量
export const API_CONSTANTS = {
  BASE_URL: '/api',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      LOGOUT: '/auth/logout',
      REFRESH_TOKEN: '/auth/refresh'
    },
    CONVERSATIONS: {
      LIST: '/conversations',
      DETAIL: (id: string) => `/conversations/${id}`,
      MESSAGES: (id: string) => `/conversations/${id}/messages`,
      SEND_MESSAGE: (id: string) => `/conversations/${id}/messages`,
      CLOSE: (id: string) => `/conversations/${id}/close`,
      TRANSFER: (id: string) => `/conversations/${id}/transfer`,
      TAGS: (id: string) => `/conversations/${id}/tags`
    },
    ANALYTICS: {
      SUMMARY: '/analytics/summary',
      TRENDS: '/analytics/trends',
      EXPORT: '/analytics/export'
    },
    SETTINGS: {
      GET: '/settings',
      UPDATE: '/settings',
      RESET: '/settings/reset'
    }
  }
};

// 本地存储键名
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_INFO: 'user_info',
  THEME: 'theme',
  LANGUAGE: 'language',
  SETTINGS: 'settings',
  RECENT_CONVERSATIONS: 'recent_conversations',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_EXPIRY: 'token_expiry'
};

// 消息类型
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file',
  SYSTEM: 'system',
  QUICK_REPLY: 'quick_reply'
};

// 消息发送者类型
export const SENDER_TYPES = {
  AI: 'ai',
  CUSTOMER: 'customer',
  SERVICE: 'service',
  SYSTEM: 'system'
};

// 对话状态
export const CONVERSATION_STATUS = {
  ACTIVE: 'active',
  CLOSED: 'closed',
  TRANSFERRING: 'transferring',
  WAITING: 'waiting'
};

// 对话标签
export const CONVERSATION_TAGS = [
  { value: 'new_customer', label: '新客户', color: 'primary' },
  { value: 'follow_up', label: '跟进中', color: 'accent' },
  { value: 'completed', label: '已成交', color: 'success' },
  { value: 'potential', label: '潜在客户', color: 'warn' },
  { value: 'complaint', label: '投诉', color: 'error' },
  { value: 'return', label: '退货', color: 'error' },
  { value: 'consultation', label: '咨询', color: 'primary' },
  { value: 'support', label: '技术支持', color: 'accent' }
];

// 时间格式
export const DATE_FORMATS = {
  DATE: 'yyyy-MM-dd',
  TIME: 'HH:mm:ss',
  DATE_TIME: 'yyyy-MM-dd HH:mm:ss',
  SHORT_DATE: 'MM/dd',
  SHORT_TIME: 'HH:mm'
};

// 分页配置
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZES: [10, 20, 50, 100]
};

// 最大文件上传大小 (5MB)
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

// 允许的文件类型
export const ALLOWED_FILE_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
  ALL: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
};

// 快捷键
export const KEYBOARD_SHORTCUTS = {
  SEND_MESSAGE: 'Enter',
  SEND_MESSAGE_ALT: 'Ctrl+Enter',
  NEW_CONVERSATION: 'Ctrl+N',
  SEARCH: 'Ctrl+F',
  TOGGLE_THEME: 'Ctrl+Shift+T'
};

// 正则表达式
export const REGEX_PATTERNS = {
  PHONE: /^1[3-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
};

// 错误消息
export const ERROR_MESSAGES = {
  NETWORK_ERROR: '网络连接失败，请检查您的网络设置',
  SERVER_ERROR: '服务器错误，请稍后重试',
  UNAUTHORIZED: '登录已过期，请重新登录',
  FILE_TOO_LARGE: '文件大小超过限制',
  INVALID_FILE_TYPE: '不支持的文件类型',
  VALIDATION_ERROR: '输入数据有误，请检查后重试'
};

// 成功消息
export const SUCCESS_MESSAGES = {
  MESSAGE_SENT: '消息已发送',
  CONVERSATION_CREATED: '对话已创建',
  SETTINGS_SAVED: '设置已保存',
  REPORT_EXPORTED: '报告已导出',
  OPERATION_SUCCESS: '操作成功'
};