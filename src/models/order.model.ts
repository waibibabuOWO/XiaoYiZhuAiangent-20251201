export interface Order {
  id: string;
  shop_id: string;
  platform_order_id: string;
  customer_user_id: string;
  customer_name: string;
  total_amount: number;
  status: OrderStatus;
  items: OrderItem[];
  shipping_address: ShippingAddress;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_image: string;
  quantity: number;
  unit_price: number;
  specs?: ProductSpec[];
}

export interface ProductSpec {
  name: string;
  value: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail_address: string;
  zip_code?: string;
}

export interface OrderListRequest {
  page?: number;
  page_size?: number;
  status?: OrderStatus | 'all';
  start_date?: string;
  end_date?: string;
}

export interface OrderListResponse {
  orders: Order[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface OrderDetailResponse extends Order {
  payment_info?: PaymentInfo;
  tracking_info?: TrackingInfo;
}

export interface PaymentInfo {
  payment_method: string;
  payment_time?: string;
  transaction_id?: string;
}

export interface TrackingInfo {
  tracking_number?: string;
  carrier?: string;
  tracking_url?: string;
  delivery_time?: string;
}