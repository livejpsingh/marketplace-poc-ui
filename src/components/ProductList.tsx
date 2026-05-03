import React from 'react';
import type { ProductResponse } from '../types/products';

interface Props {
  products: ProductResponse[];
  onEdit: (product: ProductResponse) => void;
}

export const ProductList: React.FC<Props> = ({ products, onEdit }) => {
  if (!products || products.length === 0) {
    return <div className="empty">No products found.</div>;
  }

  return (
    <div className="product-list">
      {products.map((p) => (
        <div className="product-card" key={p.id}>
          <div className="product-row">
            <div className="prod-main">
              <h4>{p.name}</h4>
              <p className="desc">{p.description}</p>
            </div>
            <div className="prod-meta">
              <div className="price">INR {Number(p.price).toFixed(2)}</div>
              <div className="category">{p.category}</div>
              <div className={`status-chip status-${p.status.toLowerCase()}`}>{p.status}</div>
              <div className="created">{new Date(p.createdAt).toLocaleString()}</div>
              <div className="actions-inline">
                <button type="button" onClick={() => onEdit(p)}>Edit</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
