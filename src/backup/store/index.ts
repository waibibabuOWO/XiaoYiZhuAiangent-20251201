import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { localStorageSync } from 'ngrx-store-localstorage';
import { environment } from '../environments/environment';

// 导入各个slice的reducer
import { authReducer, AuthState } from './slices/auth.slice';
import { productReducer, ProductState } from './slices/product.slice';
import { orderReducer, OrderState } from './slices/order.slice';
import { cartReducer, CartState } from './slices/cart.slice';
import { notificationReducer, NotificationState } from './slices/notification.slice';

// 应用的根状态接口
export interface AppState {
  auth: AuthState;
  product: ProductState;
  order: OrderState;
  cart: CartState;
  notification: NotificationState;
}

// Reducer映射
export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  product: productReducer,
  order: orderReducer,
  cart: cartReducer,
  notification: notificationReducer
};

// 本地存储同步配置
const localStorageSyncReducer = localStorageSync({
  keys: [
    { cart: ['items'] },
    { auth: ['token'] }
  ],
  rehydrate: true,
  storage: localStorage
});

// MetaReducers
const metaReducers: MetaReducer<AppState>[] = [
  localStorageSyncReducer
];

// 仅在开发环境启用Redux DevTools扩展
if (!environment.production) {
  // 开发环境的metaReducers配置
}

export { metaReducers };