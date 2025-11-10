import { createSlice, createAction, createReducer, PayloadAction } from '@ngrx/store';
import { Product, ProductDetail } from '../../models/product.model';

// 初始状态
interface ProductState {
  products: Product[];
  featuredProducts: Product[];
  hotProducts: Product[];
  currentProduct: ProductDetail | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  };
}

const initialState: ProductState = {
  products: [],
  featuredProducts: [],
  hotProducts: [],
  currentProduct: null,
  isLoading: false,
  error: null,
  pagination: {
    current_page: 1,
    total_pages: 1,
    total_items: 0,
    page_size: 20
  }
};

// Action creators
export const loadProducts = createAction(
  '[Product] Load Products',
  (params: {
    page?: number;
    page_size?: number;
    category_id?: string;
    min_price?: number;
    max_price?: number;
    sort_by?: string;
    keyword?: string;
    status?: string;
  }) => ({ params })
);

export const loadProductsSuccess = createAction(
  '[Product] Load Products Success',
  (products: Product[], pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  }) => ({ products, pagination })
);

export const loadProductsFailure = createAction(
  '[Product] Load Products Failure',
  (error: string) => ({ error })
);

export const loadFeaturedProducts = createAction(
  '[Product] Load Featured Products',
  (limit?: number) => ({ limit })
);

export const loadFeaturedProductsSuccess = createAction(
  '[Product] Load Featured Products Success',
  (products: Product[]) => ({ products })
);

export const loadHotProducts = createAction(
  '[Product] Load Hot Products',
  (limit?: number) => ({ limit })
);

export const loadHotProductsSuccess = createAction(
  '[Product] Load Hot Products Success',
  (products: Product[]) => ({ products })
);

export const loadProductDetail = createAction(
  '[Product] Load Product Detail',
  (productId: string) => ({ productId })
);

export const loadProductDetailSuccess = createAction(
  '[Product] Load Product Detail Success',
  (product: ProductDetail) => ({ product })
);

export const loadProductDetailFailure = createAction(
  '[Product] Load Product Detail Failure',
  (error: string) => ({ error })
);

export const clearProductError = createAction('[Product] Clear Error');

// Slice
const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // 加载产品列表
      .addCase(loadProducts, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadProductsSuccess, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(loadProductsFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 加载推荐产品
      .addCase(loadFeaturedProducts, (state) => {
        state.isLoading = true;
      })
      .addCase(loadFeaturedProductsSuccess, (state, action) => {
        state.isLoading = false;
        state.featuredProducts = action.payload.products;
      })
      
      // 加载热销产品
      .addCase(loadHotProducts, (state) => {
        state.isLoading = true;
      })
      .addCase(loadHotProductsSuccess, (state, action) => {
        state.isLoading = false;
        state.hotProducts = action.payload.products;
      })
      
      // 加载产品详情
      .addCase(loadProductDetail, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadProductDetailSuccess, (state, action) => {
        state.isLoading = false;
        state.currentProduct = action.payload.product;
        state.error = null;
      })
      .addCase(loadProductDetailFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 清除错误
      .addCase(clearProductError, (state) => {
        state.error = null;
      });
  }
});

export const productReducer = productSlice.reducer;

// Selectors
export const selectProducts = (state: { product: ProductState }) => state.product.products;
export const selectFeaturedProducts = (state: { product: ProductState }) => state.product.featuredProducts;
export const selectHotProducts = (state: { product: ProductState }) => state.product.hotProducts;
export const selectCurrentProduct = (state: { product: ProductState }) => state.product.currentProduct;
export const selectProductLoading = (state: { product: ProductState }) => state.product.isLoading;
export const selectProductError = (state: { product: ProductState }) => state.product.error;
export const selectProductPagination = (state: { product: ProductState }) => state.product.pagination;