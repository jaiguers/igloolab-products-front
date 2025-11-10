"use client";

import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import CreateProductModal from "@/components/products/CreateProductModal";
import ProductsTable from "@/components/products/ProductsTable";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createProduct, deleteProduct, fetchProducts } from "@/store/products/productsSlice";
import { ProductPayload } from "@/types/product";

const ProductsPage = () => {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((state) => state.products);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "idle") {
      void dispatch(fetchProducts());
    }
  }, [dispatch, status]);

  const sortedProducts = useMemo(
    () =>
      [...items].sort((a, b) => {
        const aDate = a.updatedAt ?? a.createdAt ?? "";
        const bDate = b.updatedAt ?? b.createdAt ?? "";
        return bDate.localeCompare(aDate);
      }),
    [items],
  );

  const handleCreate = async (payload: ProductPayload) => {
    setIsSubmitting(true);
    try {
      const resultAction = await dispatch(createProduct(payload));
      if (createProduct.rejected.match(resultAction)) {
        const message =
          resultAction.payload ??
          resultAction.error.message ??
          "Unable to create product.";
        throw new Error(String(message));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const resultAction = await dispatch(deleteProduct(id));
    if (deleteProduct.rejected.match(resultAction)) {
      const message =
        resultAction.payload ?? resultAction.error.message ?? "Unable to delete product.";
      throw new Error(String(message));
    }
  };

  const handleRefresh = async () => {
    try {
      const resultAction = await dispatch(fetchProducts());
      if (fetchProducts.rejected.match(resultAction)) {
        const message =
          resultAction.payload ??
          resultAction.error.message ??
          "Unable to refresh product list.";
        throw new Error(String(message));
      }
      void Swal.fire({
        icon: "success",
        title: "Products refreshed",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected error.";
      void Swal.fire({
        icon: "error",
        title: "Refresh failed",
        text: message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-slate-900">Products</h2>
          <p className="mt-2 text-sm text-slate-500">
            Create, edit or delete products from your catalogue.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => void handleRefresh()}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Refresh
          </button>
        </div>
      </header>
      <ProductsTable
        products={sortedProducts}
        loading={status === "loading"}
        onDelete={handleDelete}
      />
      <CreateProductModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
        submitting={isSubmitting}
      />
    </div>
  );
};

export default ProductsPage;

