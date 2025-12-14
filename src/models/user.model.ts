export interface User {
  id: string;
  username: string;
  nickname: string;
  email: string;
  phone?: string;
  avatar?: string;
  status: UserStatus;
  role: UserRole;
  department_id?: string;
  department_name?: string;
  position?: string;
  skills?: string[];
  languages?: string[];
  working_hours?: string;
  created_at: string;
  updated_at: string;
  last_login_at?: string;
  login_device?: string;
  last_password_change?: string;
  online_status?: OnlineStatus;
  // 兼容现有字段
  name?: string;
  avatar_url?: string;
  settings?: UserSettings;
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending'
}

export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
  SUPERVISOR = 'supervisor',
  MANAGER = 'manager',
  VIEWER = 'viewer',
  USER = 'user', // 普通用户角色
  SHOP_OWNER = 'shop_owner' // 商家角色
}

export enum OnlineStatus {
  ONLINE = 'online',
  AWAY = 'away',
  BUSY = 'busy',
  OFFLINE = 'offline'
}

export interface UserSettings {
  notification_settings?: NotificationSetting;
  privacy_settings?: PrivacySetting;
}

export interface NotificationSetting {
  new_message_notification: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  notification_preferences?: {
    [key: string]: boolean;
  };
}

export interface PrivacySetting {
  profile_visibility: 'public' | 'private' | 'friends';
  do_not_disturb: boolean;
  data_sharing_consent: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
  email?: string;
  phone?: string;
  remember_me?: boolean;
}

export interface LoginResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
  user: User;
  // 兼容后端返回的access_token字段
  access_token?: string;
}

export interface CaptchaLoginRequest {
  phone: string;
  captcha: string;
  remember_me?: boolean;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  nickname?: string;
  phone?: string;
  role?: string;
  // 兼容现有字段
  code?: string;
  name?: string;
  invite_code?: string;
}

export interface RegisterResponse {
  id: string;
  username: string;
  email: string;
  status: UserStatus;
  message: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
}

export interface SendCaptchaRequest {
  phone: string;
  type: CaptchaType;
}

export enum CaptchaType {
  LOGIN = 'login',
  REGISTER = 'register',
  RESET_PASSWORD = 'reset_password',
  BIND_PHONE = 'bind_phone'
}

export interface SendCaptchaResponse {
  success: boolean;
  message: string;
  expire_seconds: number;
}

export interface ResetPasswordRequest {
  phone: string;
  captcha: string;
  new_password: string;
  // 兼容现有字段
  code?: string;
}

export interface UpdatePasswordRequest {
  old_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface UpdateUserProfileRequest {
  name?: string;
  nickname?: string;
  avatar?: string;
  email?: string;
  phone?: string;
  department_id?: string;
  position?: string;
  skills?: string[];
  languages?: string[];
  working_hours?: string;
}

export interface UserListResponse {
  items: User[];
  total: number;
  page: number;
  page_size: number;
}

export interface UserFilter {
  department_id?: string;
  status?: UserStatus[];
  role?: UserRole[];
  keyword?: string;
  online_status?: OnlineStatus[];
}

export interface ChangeOnlineStatusRequest {
  status: OnlineStatus;
  away_message?: string;
}

export interface Department {
  id: string;
  name: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
  manager_id?: string;
  agent_count?: number;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface VerificationCodeRequest {
  phone: string;
  type: 'register' | 'reset_password' | 'login';
}

export interface VerifyCodeRequest {
  phone: string;
  code: string;
}