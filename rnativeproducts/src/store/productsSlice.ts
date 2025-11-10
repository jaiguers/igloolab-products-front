import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createProductRequest,
  deleteProductRequest,
  fetchProductsRequest,
} from '@/services/productService';
import { Product, ProductPayload } from '@/types/product';
import { RootState } from './store';

export interface ProductsState {
  items: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk<Product[], void, { state: RootState }>(
  'products/fetchAll',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      return await fetchProductsRequest(token);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unexpected error while fetching products');
    }
  },
);

export const createProduct = createAsyncThunk<Product, ProductPayload, { state: RootState }>(
  'products/create',
  async (payload, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      return await createProductRequest(payload, token);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unexpected error while creating product');
    }
  },
);

export const deleteProduct = createAsyncThunk<string, string, { state: RootState }>(
  'products/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      return await deleteProductRequest(id, token);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Unexpected error while deleting product');
    }
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    resetProductsState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? action.error.message ?? null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((product) => product.id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.error = (action.payload as string) ?? action.error.message ?? null;
      });
  },
});

export const { resetProductsState } = productsSlice.actions;
export default productsSlice.reducer;

