export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  avatar?: string;
  source?: CustomerSource;
  level?: CustomerLevel;
  tags?: string[];
  created_at: string;
  updated_at: string;
  last_contact_at?: string;
  total_spent?: number;
  order_count?: number;
  preferred_language?: string;
  time_zone?: string;
  location?: LocationInfo;
  custom_fields?: Record<string, any>;
  status: CustomerStatus;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  first_purchase_at?: string;
  last_purchase_at?: string;
}

export enum CustomerSource {
  WEBSITE = 'website',
  APP = 'app',
  SOCIAL_MEDIA = 'social_media',
  REFERRAL = 'referral',
  ADVERTISEMENT = 'advertisement',
  WORD_OF_MOUTH = 'word_of_mouth',
  OTHER = 'other'
}

export enum CustomerLevel {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum',
  VIP = 'vip'
}

export enum CustomerStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLOCKED = 'blocked',
  PENDING = 'pending'
}

export interface LocationInfo {
  country?: string;
  province?: string;
  city?: string;
  address?: string;
  zip_code?: string;
  latitude?: number;
  longitude?: number;
}

export interface CustomerContact {
  id: string;
  customer_id: string;
  contact_type: ContactType;
  contact_value: string;
  is_primary?: boolean;
  created_at: string;
  updated_at: string;
}

export enum ContactType {
  PHONE = 'phone',
  EMAIL = 'email',
  WECHAT = 'wechat',
  QQ = 'qq',
  WEIBO = 'weibo',
  OTHER = 'other'
}

export interface CustomerFilter {
  keyword?: string;
  source?: CustomerSource[];
  level?: CustomerLevel[];
  status?: CustomerStatus[];
  tags?: string[];
  date_range?: DateRange;
  department_id?: string;
  agent_id?: string;
}

export interface DateRange {
  start_date: string;
  end_date: string;
}

export interface CustomerListResponse {
  items: Customer[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreateCustomerRequest {
  name: string;
  phone?: string;
  email?: string;
  source?: CustomerSource;
  level?: CustomerLevel;
  tags?: string[];
  custom_fields?: Record<string, any>;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
}

export interface UpdateCustomerRequest {
  name?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  source?: CustomerSource;
  level?: CustomerLevel;
  tags?: string[];
  status?: CustomerStatus;
  custom_fields?: Record<string, any>;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
}

export interface CustomerDetailResponse {
  customer: Customer;
  contacts: CustomerContact[];
  recent_orders?: OrderInfo[];
  recent_conversations?: ConversationSummary[];
  interaction_history?: InteractionRecord[];
}

export interface OrderInfo {
  id: string;
  order_no: string;
  amount: number;
  status: string;
  created_at: string;
  items_count: number;
}

export interface ConversationSummary {
  id: string;
  agent_id: string;
  agent_name: string;
  start_time: string;
  end_time?: string;
  message_count: number;
  satisfaction?: number;
  status: string;
}

export interface InteractionRecord {
  id: string;
  type: InteractionType;
  content: string;
  created_by: string;
  created_by_name: string;
  created_at: string;
}

export enum InteractionType {
  NOTE = 'note',
  CALL = 'call',
  EMAIL = 'email',
  SMS = 'sms',
  OTHER = 'other'
}

export interface CustomerTag {
  id: string;
  name: string;
  color?: string;
  count?: number;
  created_at: string;
  updated_at: string;
}

export interface CustomerStatistics {
  total_customers: number;
  active_customers: number;
  new_today: number;
  new_week: number;
  new_month: number;
  by_source: CustomerCountBySource[];
  by_level: CustomerCountByLevel[];
  growth_trend: CustomerGrowthTrend[];
}

export interface CustomerCountBySource {
  source: CustomerSource;
  count: number;
  percentage: number;
}

export interface CustomerCountByLevel {
  level: CustomerLevel;
  count: number;
  percentage: number;
}

export interface CustomerGrowthTrend {
  date: string;
  count: number;
  new_count: number;
  churn_count: number;
}