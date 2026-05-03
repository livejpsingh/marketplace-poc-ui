import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardShell from '../components/DashboardShell';
import useSupplierProducts from '../hooks/useSupplierProducts';
import type { ProductResponse, ProductStatus } from '../types/products';

const defaultForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  status: 'DRAFT' as ProductStatus,
};

const statusClass = (status: ProductStatus) => {
  if (status === 'PUBLISHED') return 'ta-badge ta-badge-published';
  if (status === 'INACTIVE') return 'ta-badge ta-badge-inactive';
  return 'ta-badge ta-badge-draft';
};

export const ProductManagement: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const openAddFromRoute = location.pathname === '/products/add';

  const { products, loading, error, query, setQuery, create, update, refresh } = useSupplierProducts();
  const [form, setForm] = React.useState(defaultForm);
  const [editingId, setEditingId] = React.useState<string | number | null>(null);
  const [formError, setFormError] = React.useState('');
  const [showForm, setShowForm] = React.useState(openAddFromRoute);

  React.useEffect(() => {
    setShowForm(openAddFromRoute || editingId !== null);
  }, [openAddFromRoute, editingId]);

  const startEdit = (product: ProductResponse) => {
    setEditingId(product.id);
    setShowForm(true);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      status: product.status,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(defaultForm);
    setFormError('');
    setShowForm(false);
    if (location.pathname === '/products/add') {
      navigate('/products');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const price = Number(form.price);
    if (!form.name.trim() || !form.description.trim() || !form.category.trim() || !price || price <= 0) {
      setFormError('Please fill all fields with valid values.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim(),
      status: form.status,
    };
    if (editingId !== null) {
      await update(editingId, payload);
    } else {
      await create(payload);
    }
    resetForm();
  };

  return (
    <DashboardShell title="Product List">
      <section className="ta-card">
        <div className="ta-toolbar">
          <div>
            <h3>Products List</h3>
            <p style={{ color: '#64748b', fontSize: 13 }}>Track your store's progress to boost your sales.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="ta-btn" type="button">Export</button>
            <button className="ta-btn ta-btn-primary" type="button" onClick={() => { setShowForm(true); navigate('/products/add'); }}>
              + Add Product
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={submit} className="ta-card" style={{ marginBottom: 12 }}>
            <div className="ta-grid">
              <div className="ta-col-4"><input className="ta-input" placeholder="Product Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></div>
              <div className="ta-col-4"><input className="ta-input" placeholder="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} /></div>
              <div className="ta-col-4"><input className="ta-input" type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} /></div>
              <div className="ta-col-8"><textarea className="ta-textarea" placeholder="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} /></div>
              <div className="ta-col-4">
                <select className="ta-select" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ProductStatus }))}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
            {formError && <div className="ta-error" style={{ marginTop: 8 }}>{formError}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="ta-btn ta-btn-primary" type="submit" disabled={loading}>{editingId !== null ? 'Update Product' : 'Save Product'}</button>
              <button className="ta-btn" type="button" onClick={resetForm}>Cancel</button>
            </div>
          </form>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input className="ta-input" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ maxWidth: 280 }} />
          <button className="ta-btn" type="button">Filter</button>
          <button className="ta-btn" type="button" onClick={refresh}>Refresh</button>
        </div>

        {error && <div className="ta-error" style={{ marginBottom: 10 }}>{error}</div>}

        <div className="ta-table-wrap">
          <table className="ta-table">
            <thead>
              <tr>
                <th>Products</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Created At</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.supplierEmail || '-'}</td>
                  <td>INR {Number(p.price).toLocaleString()}</td>
                  <td><span className={statusClass(p.status)}>{p.status === 'PUBLISHED' ? 'In Stock' : 'Out of Stock'}</span></td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td><button className="ta-btn" onClick={() => startEdit(p)}>...</button></td>
                </tr>
              ))}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={7}>No products yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="ta-pagination">
          <div className="ta-page">‹</div>
          <div className="ta-page active">1</div>
          <div className="ta-page">2</div>
          <div className="ta-page">3</div>
          <div className="ta-page">›</div>
        </div>
      </section>
    </DashboardShell>
  );
};

export default ProductManagement;
