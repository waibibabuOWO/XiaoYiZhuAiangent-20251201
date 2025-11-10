import { createSlice, createAction, createReducer, PayloadAction } from '@ngrx/store';
import { User } from '../../models/user.model';

// 初始状态
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('auth_token'),
  isAuthenticated: !!localStorage.getItem('auth_token'),
  isLoading: false,
  error: null
};

// Action creators
export const loginStart = createAction(
  '[Auth] Login Start',
  (credentials: { email?: string; phone?: string; password: string }) => ({ credentials })
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  (token: string, user: User) => ({ token, user })
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  (error: string) => ({ error })
);

export const loginWithCodeStart = createAction(
  '[Auth] Login With Code Start',
  (phone: string, code: string) => ({ phone, code })
);

export const registerStart = createAction(
  '[Auth] Register Start',
  (userData: {
    phone: string;
    code: string;
    password: string;
    name?: string;
    invite_code?: string;
  }) => ({ userData })
);

export const logout = createAction('[Auth] Logout');

export const checkAuthStatus = createAction('[Auth] Check Auth Status');

export const updateUser = createAction(
  '[Auth] Update User',
  (user: User) => ({ user })
);

export const clearAuthError = createAction('[Auth] Clear Error');

// Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // 登录相关
      .addCase(loginStart, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginSuccess, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.error = null;
        // 保存token到localStorage
        localStorage.setItem('auth_token', action.payload.token);
      })
      .addCase(loginFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload.error;
      })
      .addCase(loginWithCodeStart, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      
      // 注册相关
      .addCase(registerStart, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      
      // 退出登录
      .addCase(logout, (state) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = null;
        // 清除localStorage中的token
        localStorage.removeItem('auth_token');
      })
      
      // 检查认证状态
      .addCase(checkAuthStatus, (state) => {
        state.isLoading = true;
      })
      
      // 更新用户信息
      .addCase(updateUser, (state, action) => {
        state.user = action.payload.user;
      })
      
      // 清除错误
      .addCase(clearAuthError, (state) => {
        state.error = null;
      });
  }
});

export const authReducer = authSlice.reducer;

// Selectors
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectAuthToken = (state: { auth: AuthState }) => state.auth.token;