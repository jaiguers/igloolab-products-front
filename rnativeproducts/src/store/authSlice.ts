import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { loginRequest } from '@/services/authService';

const TOKEN_STORAGE_KEY = 'mobileAuthToken';

export interface AuthState {
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  hydrated: boolean;
}

interface LoginPayload {
  email: string;
  password: string;
}

const initialState: AuthState = {
  token: null,
  status: 'idle',
  error: null,
  hydrated: false,
};

export const loadSession = createAsyncThunk<string | null>(
  'auth/loadSession',
  async (_, { rejectWithValue }) => {
    try {
      return await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unable to restore session');
    }
  },
);

export const loginUser = createAsyncThunk<string, LoginPayload>(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await loginRequest(payload);
      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      return response.token;
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unexpected error while logging in');
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSession.fulfilled, (state, action) => {
        state.token = action.payload;
        state.hydrated = true;
      })
      .addCase(loadSession.rejected, (state, action) => {
        state.error = (action.payload as string) ?? action.error.message ?? null;
        state.hydrated = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? action.error.message ?? null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.token = null;
        state.status = 'idle';
        state.error = null;
      });
  },
});

export { TOKEN_STORAGE_KEY };
export default authSlice.reducer;

