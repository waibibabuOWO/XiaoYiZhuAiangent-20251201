import { createSlice, createAction, createReducer, PayloadAction } from '@ngrx/store';
import { Order, OrderDetail, OrderStatus } from '../../models/order.model';

// 初始状态
interface OrderState {
  orders: Order[];
  currentOrder: OrderDetail | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  };
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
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
export const loadOrders = createAction(
  '[Order] Load Orders',
  (params: {
    page?: number;
    page_size?: number;
    status?: OrderStatus | 'all';
    start_date?: string;
    end_date?: string;
  }) => ({ params })
);

export const loadOrdersSuccess = createAction(
  '[Order] Load Orders Success',
  (orders: Order[], pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    page_size: number;
  }) => ({ orders, pagination })
);

export const loadOrdersFailure = createAction(
  '[Order] Load Orders Failure',
  (error: string) => ({ error })
);

export const loadOrderDetail = createAction(
  '[Order] Load Order Detail',
  (orderId: string) => ({ orderId })
);

export const loadOrderDetailSuccess = createAction(
  '[Order] Load Order Detail Success',
  (order: OrderDetail) => ({ order })
);

export const loadOrderDetailFailure = createAction(
  '[Order] Load Order Detail Failure',
  (error: string) => ({ error })
);

export const createOrder = createAction(
  '[Order] Create Order',
  (orderData: {
    items: Array<{
      product_id: string;
      quantity: number;
      spec_id?: string;
    }>;
    address_id: string;
    payment_method: string;
    coupon_id?: string;
    note?: string;
  }) => ({ orderData })
);

export const createOrderSuccess = createAction(
  '[Order] Create Order Success',
  (order: Order) => ({ order })
);

export const createOrderFailure = createAction(
  '[Order] Create Order Failure',
  (error: string) => ({ error })
);

export const updateOrderStatus = createAction(
  '[Order] Update Order Status',
  (orderId: string, status: OrderStatus, note?: string) => ({ orderId, status, note })
);

export const updateOrderStatusSuccess = createAction(
  '[Order] Update Order Status Success',
  (orderId: string, status: OrderStatus) => ({ orderId, status })
);

export const cancelOrder = createAction(
  '[Order] Cancel Order',
  (orderId: string, reason?: string) => ({ orderId, reason })
);

export const deleteOrder = createAction(
  '[Order] Delete Order',
  (orderId: string) => ({ orderId })
);

export const clearOrderError = createAction('[Order] Clear Error');

// Slice
const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // 加载订单列表
      .addCase(loadOrders, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadOrdersSuccess, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.pagination = action.payload.pagination;
        state.error = null;
      })
      .addCase(loadOrdersFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 加载订单详情
      .addCase(loadOrderDetail, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadOrderDetailSuccess, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload.order;
        state.error = null;
        
        // 同时更新列表中的对应订单
        const orderIndex = state.orders.findIndex(o => o.id === action.payload.order.id);
        if (orderIndex !== -1) {
          state.orders[orderIndex] = action.payload.order;
        }
      })
      .addCase(loadOrderDetailFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 创建订单
      .addCase(createOrder, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrderSuccess, (state, action) => {
        state.isLoading = false;
        state.orders.unshift(action.payload.order);
        state.error = null;
        
        // 更新总数
        state.pagination.total_items += 1;
      })
      .addCase(createOrderFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      
      // 更新订单状态
      .addCase(updateOrderStatusSuccess, (state, action) => {
        // 更新列表中的订单
        const updatedOrders = state.orders.map(order =>
          order.id === action.payload.orderId
            ? { ...order, status: action.payload.status }
            : order
        );
        state.orders = updatedOrders;
        
        // 更新当前订单
        if (state.currentOrder && state.currentOrder.id === action.payload.orderId) {
          state.currentOrder = { ...state.currentOrder, status: action.payload.status };
        }
      })
      
      // 取消订单
      .addCase(cancelOrder, (state) => {
        state.isLoading = true;
      })
      
      // 删除订单
      .addCase(deleteOrder, (state) => {
        state.isLoading = true;
      })
      
      // 清除错误
      .addCase(clearOrderError, (state) => {
        state.error = null;
      });
  }
});

export const orderReducer = orderSlice.reducer;

// Selectors
export const selectOrders = (state: { order: OrderState }) => state.order.orders;
export const selectCurrentOrder = (state: { order: OrderState }) => state.order.currentOrder;
export const selectOrderLoading = (state: { order: OrderState }) => state.order.isLoading;
export const selectOrderError = (state: { order: OrderState }) => state.order.error;
export const selectOrderPagination = (state: { order: OrderState }) => state.order.pagination;
export const selectOrdersByStatus = (status: OrderStatus | 'all') => (state: { order: OrderState }) => {
  if (status === 'all') {
    return state.order.orders;
  }
  return state.order.orders.filter(order => order.status === status);
};