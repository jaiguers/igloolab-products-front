'use client';

import apiClient from './apiClient';
import { Product, ProductPayload } from '@/types/product';

export const fetchProductsRequest = async (token?: string | null): Promise<Product[]> => {
  const { data } = await apiClient.get<Product[]>('/products', {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
  });
  return data;
};

export const createProductRequest = async (
  payload: ProductPayload,
  token?: string | null,
): Promise<Product> => {
  const { data } = await apiClient.post<Product>('/products', payload, {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
  });
  return data;
};

export const updateProductRequest = async (
  productId: string,
  payload: ProductPayload,
  token?: string | null,
): Promise<Product> => {
  const { data } = await apiClient.put<Product>(`/products/${productId}`, payload, {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
  });
  return data;
};

export const deleteProductRequest = async (
  productId: string,
  token?: string | null,
): Promise<string> => {
  await apiClient.delete(`/products/${productId}`, {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : undefined,
  });
  return productId;
};

