'use client';

import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createProductRequest,
  deleteProductRequest,
  fetchProductsRequest,
  updateProductRequest,
} from '@/services/productService';
import { Product, ProductPayload } from '@/types/product';
import type { RootState } from '@/store/store';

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

export const updateProduct = createAsyncThunk<
  Product,
  { id: string; updates: ProductPayload },
  { state: RootState }
>('products/update', async ({ id, updates }, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token;
    return await updateProductRequest(id, updates, token);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return rejectWithValue(error.message);
    }
    return rejectWithValue('Unexpected error while updating product');
  }
});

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
  reducers: {},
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
        state.items.push(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.items = state.items.map((product) =>
          product.id === action.payload.id ? action.payload : product,
        );
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((product) => product.id !== action.payload);
      });
  },
});

export default productsSlice.reducer;

