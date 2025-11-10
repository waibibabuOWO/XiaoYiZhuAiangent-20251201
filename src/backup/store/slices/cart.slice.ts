import { createSlice, createAction, createReducer, PayloadAction } from '@ngrx/store';
import { Product } from '../../models/product.model';

// 购物车商品接口
interface CartItem {
  product_id: string;
  product: Product;
  quantity: number;
  spec_id?: string;
  spec_name?: string;
  price: number;
}

// 初始状态
interface CartState {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: JSON.parse(localStorage.getItem('cart_items') || '[]'),
  totalItems: 0,
  totalAmount: 0,
  isLoading: false,
  error: null
};

// Action creators
export const addToCart = createAction(
  '[Cart] Add To Cart',
  (item: {
    product_id: string;
    product: Product;
    quantity: number;
    spec_id?: string;
    spec_name?: string;
    price: number;
  }) => ({ item })
);

export const removeFromCart = createAction(
  '[Cart] Remove From Cart',
  (productId: string, specId?: string) => ({ productId, specId })
);

export const updateCartItemQuantity = createAction(
  '[Cart] Update Cart Item Quantity',
  (productId: string, quantity: number, specId?: string) => ({ productId, quantity, specId })
);

export const clearCart = createAction('[Cart] Clear Cart');

export const loadCart = createAction('[Cart] Load Cart');

export const loadCartSuccess = createAction(
  '[Cart] Load Cart Success',
  (items: CartItem[]) => ({ items })
);

export const loadCartFailure = createAction(
  '[Cart] Load Cart Failure',
  (error: string) => ({ error })
);

export const updateCartTotal = createAction('[Cart] Update Cart Total');

export const clearCartError = createAction('[Cart] Clear Error');

// 计算购物车总数和总金额
const calculateTotals = (items: CartItem[]) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  return { totalItems, totalAmount };
};

// 更新本地存储
const updateLocalStorage = (items: CartItem[]) => {
  localStorage.setItem('cart_items', JSON.stringify(items));
};

// Slice
const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    ...initialState,
    ...calculateTotals(initialState.items)
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // 添加到购物车
      .addCase(addToCart, (state, action) => {
        const { item } = action.payload;
        const existingItemIndex = state.items.findIndex(
          i => i.product_id === item.product_id && i.spec_id === item.spec_id
        );
        
        if (existingItemIndex >= 0) {
          // 更新已存在商品的数量
          state.items[existingItemIndex].quantity += item.quantity;
        } else {
          // 添加新商品
          state.items.push(item);
        }
        
        // 计算并更新总数和总金额
        const { totalItems, totalAmount } = calculateTotals(state.items);
        state.totalItems = totalItems;
        state.totalAmount = totalAmount;
        
        // 更新本地存储
        updateLocalStorage(state.items);
      })
      
      // 从购物车移除
      .addCase(removeFromCart, (state, action) => {
        const { productId, specId } = action.payload;
        state.items = state.items.filter(
          item => !(item.product_id === productId && item.spec_id === specId)
        );
        
        // 计算并更新总数和总金额
        const { totalItems, totalAmount } = calculateTotals(state.items);
        state.totalItems = totalItems;
        state.totalAmount = totalAmount;
        
        // 更新本地存储
        updateLocalStorage(state.items);
      })
      
      // 更新商品数量
      .addCase(updateCartItemQuantity, (state, action) => {
        const { productId, quantity, specId } = action.payload;
        
        if (quantity <= 0) {
          // 如果数量为0或负数，移除商品
          state.items = state.items.filter(
            item => !(item.product_id === productId && item.spec_id === specId)
          );
        } else {
          // 更新数量
          const itemIndex = state.items.findIndex(
            i => i.product_id === productId && i.spec_id === specId
          );
          
          if (itemIndex >= 0) {
            state.items[itemIndex].quantity = quantity;
          }
        }
        
        // 计算并更新总数和总金额
        const { totalItems, totalAmount } = calculateTotals(state.items);
        state.totalItems = totalItems;
        state.totalAmount = totalAmount;
        
        // 更新本地存储
        updateLocalStorage(state.items);
      })
      
      // 清空购物车
      .addCase(clearCart, (state) => {
        state.items = [];
        state.totalItems = 0;
        state.totalAmount = 0;
        localStorage.removeItem('cart_items');
      })
      
      // 加载购物车
      .addCase(loadCart, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadCartSuccess, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        
        // 计算并更新总数和总金额
        const { totalItems, totalAmount } = calculateTotals(action.payload.items);
        state.totalItems = totalItems;
        state.totalAmount = totalAmount;
        
        // 更新本地存储
        updateLocalStorage(action.payload.items);
      })
      .addCase(loadCartFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 更新购物车总计
      .addCase(updateCartTotal, (state) => {
        const { totalItems, totalAmount } = calculateTotals(state.items);
        state.totalItems = totalItems;
        state.totalAmount = totalAmount;
      })
      
      // 清除错误
      .addCase(clearCartError, (state) => {
        state.error = null;
      });
  }
});

export const cartReducer = cartSlice.reducer;

// Selectors
export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectTotalItems = (state: { cart: CartState }) => state.cart.totalItems;
export const selectTotalAmount = (state: { cart: CartState }) => state.cart.totalAmount;
export const selectCartLoading = (state: { cart: CartState }) => state.cart.isLoading;
export const selectCartError = (state: { cart: CartState }) => state.cart.error;
export const selectCartItemById = (productId: string, specId?: string) => (state: { cart: CartState }) => {
  return state.cart.items.find(
    item => item.product_id === productId && item.spec_id === specId
  );
};