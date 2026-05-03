import React, { useState } from 'react';
import type { CreateProductRequest, ProductResponse, ProductStatus, UpdateProductRequest } from '../types/products';

interface Props {
  selectedProduct?: ProductResponse | null;
  onCreate: (payload: CreateProductRequest) => Promise<void>;
  onUpdate: (id: string | number, payload: UpdateProductRequest) => Promise<void>;
  onCancelEdit: () => void;
}

export const ProductForm: React.FC<Props> = ({ selectedProduct, onCreate, onUpdate, onCancelEdit }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<ProductStatus>('DRAFT');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (selectedProduct) {
      setName(selectedProduct.name);
      setDescription(selectedProduct.description);
      setPrice(String(selectedProduct.price));
      setCategory(selectedProduct.category);
      setStatus(selectedProduct.status);
      return;
    }
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setStatus('DRAFT');
  }, [selectedProduct]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    else if (name.length > 120) e.name = 'Name must be <= 120 chars';

    if (!description.trim()) e.description = 'Description is required';
    else if (description.length > 1200) e.description = 'Description must be <= 1200 chars';

    const priceNum = Number(price);
    if (!price || isNaN(priceNum)) e.price = 'Price is required';
    else if (priceNum <= 0) e.price = 'Price must be greater than 0';

    if (!category.trim()) e.category = 'Category is required';
    else if (category.length > 80) e.category = 'Category must be <= 80 chars';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const reset = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setStatus('DRAFT');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category: category.trim(),
        status,
      };
      if (selectedProduct) {
        await onUpdate(selectedProduct.id, payload);
      } else {
        await onCreate(payload);
      }
      reset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h3>{selectedProduct ? 'Edit Product' : 'Add Product'}</h3>
      <div className="field">
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />
        {errors.name && <div className="error">{errors.name}</div>}
      </div>

      <div className="field">
        <label>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1200} />
        {errors.description && <div className="error">{errors.description}</div>}
      </div>

      <div className="field">
        <label>Price</label>
        <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" step="0.01" />
        {errors.price && <div className="error">{errors.price}</div>}
      </div>

      <div className="field">
        <label>Category</label>
        <input value={category} onChange={(e) => setCategory(e.target.value)} maxLength={80} />
        {errors.category && <div className="error">{errors.category}</div>}
      </div>

      <div className="field">
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="actions">
        <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : (selectedProduct ? 'Update Product' : 'Add Product')}</button>
        {selectedProduct && (
          <button type="button" className="btn-light" onClick={onCancelEdit} disabled={submitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ProductForm;
