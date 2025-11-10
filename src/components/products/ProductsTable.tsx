'use client';

import { useMemo } from 'react';
import Swal from 'sweetalert2';
import { Product } from '@/types/product';

interface ProductsTableProps {
  products: Product[];
  loading: boolean;
  onDelete: (id: string) => Promise<void>;
}

const ProductsTable = ({ products, loading, onDelete }: ProductsTableProps) => {
  const headers = useMemo(
    () => [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      { key: 'price', label: 'Price' },
      { key: 'actions', label: 'Actions' },
    ],
    [],
  );

  const confirmDeletion = async (product: Product) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Delete product',
      text: `Are you sure you want to delete "${product.name}"?`,
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      await onDelete(product.id);
      void Swal.fire({
        icon: 'success',
        title: 'Product deleted',
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete product';
      void Swal.fire({
        icon: 'error',
        title: 'Deletion failed',
        text: message,
      });
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {headers.map((header) => (
              <th
                key={header.key}
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500"
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {products.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className="px-6 py-10 text-center text-slate-500">
                {loading ? 'Loading products...' : 'No products available.'}
              </td>
            </tr>
          ) : (
            products.map((product) => {
              return (
                <tr key={product.id} className="transition hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-medium text-slate-800">{product.name}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {product.description}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                    {`$${product.price.toFixed(2)}`}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => void confirmDeletion(product)}
                      className="rounded-md bg-red-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductsTable;

