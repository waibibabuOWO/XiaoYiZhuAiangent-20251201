export interface Favorite {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  product?: {
    id: string;
    name: string;
    price: number;
    original_price?: number;
    images: string[];
    shop_id: string;
  };
}

export interface FavoriteListRequest {
  page?: number;
  page_size?: number;
  keyword?: string;
  sort_by?: 'newest' | 'price_asc' | 'price_desc';
}

export interface FavoriteListResponse {
  favorites: Favorite[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AddFavoriteRequest {
  product_id: string;
}

export interface RemoveFavoriteRequest {
  product_id: string;
}