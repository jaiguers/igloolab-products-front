'use client';

import { useState } from 'react';
import Swal from 'sweetalert2';
import { ProductPayload } from '@/types/product';

interface CreateProductModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: ProductPayload) => Promise<void>;
  submitting: boolean;
}

const defaultForm: ProductPayload = {
  name: '',
  description: '',
  price: 0,
};

const CreateProductModal = ({ open, onClose, onSubmit, submitting }: CreateProductModalProps) => {
  const [form, setForm] = useState<ProductPayload>(defaultForm);

  if (!open) {
    return null;
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'price' ? Number(value) : value,
    }));
  };

  const handleClose = () => {
    setForm(defaultForm);
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedDescription = form.description.trim();
    const priceValue = Number(form.price);

    const hasValidDecimals = (value: number) => Number.isInteger(Math.round(value * 100));

    if (!trimmedName) {
      void Swal.fire({
        icon: 'warning',
        title: 'Validation error',
        text: 'Name is required.',
      });
      return;
    }

    if (trimmedName.length > 120) {
      void Swal.fire({
        icon: 'warning',
        title: 'Validation error',
        text: 'Name cannot exceed 120 characters.',
      });
      return;
    }

    if (trimmedDescription.length > 500) {
      void Swal.fire({
        icon: 'warning',
        title: 'Validation error',
        text: 'Description cannot exceed 500 characters.',
      });
      return;
    }

    if (Number.isNaN(priceValue) || priceValue <= 0) {
      void Swal.fire({
        icon: 'warning',
        title: 'Validation error',
        text: 'Price must be a positive number.',
      });
      return;
    }

    if (!hasValidDecimals(priceValue)) {
      void Swal.fire({
        icon: 'warning',
        title: 'Validation error',
        text: 'Price must have up to two decimal places.',
      });
      return;
    }

    try {
      await onSubmit({
        name: trimmedName,
        description: trimmedDescription,
        price: Number(priceValue.toFixed(2)),
      });
      void Swal.fire({
        icon: 'success',
        title: 'Product created',
        timer: 1500,
        showConfirmButton: false,
      });
      handleClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create product';
      void Swal.fire({
        icon: 'error',
        title: 'Create product failed',
        text: message,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h3 className="text-xl font-semibold text-slate-800">Create product</h3>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        <form className="space-y-4 pt-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-600">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="Product name"
              required
              maxLength={120}
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-600">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="mt-1 h-24 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="Product description"
              maxLength={500}
            />
          </div>
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-slate-600">
              Price
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min={0.01}
              step={0.01}
              value={form.price}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="0.00"
              required
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProductModal;

