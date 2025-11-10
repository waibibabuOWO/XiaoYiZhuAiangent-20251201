export interface Product {
  id: string;
  shop_id: string;
  name: string;
  description: string;
  price: number;
  original_price: number;
  stock: number;
  images: string[];
  category: string;
  specs: ProductSpec[];
  created_at: string;
  updated_at: string;
  is_favorite?: boolean;
}

export interface ProductSpec {
  name: string;
  value: string;
  price_adjustment?: number;
  stock_adjustment?: number;
}

export interface ProductReview {
  id: string;
  product_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  rating: number;
  content: string;
  images?: string[];
  created_at: string;
}

export interface ProductListRequest {
  page?: number;
  page_size?: number;
  category?: string;
  keyword?: string;
  min_price?: number;
  max_price?: number;
  sort_by?: 'price_asc' | 'price_desc' | 'newest' | 'popularity';
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ProductDetailResponse extends Product {
  reviews?: ProductReview[];
  review_count?: number;
  average_rating?: number;
}

export interface FavoriteProductRequest {
  product_id: string;
}