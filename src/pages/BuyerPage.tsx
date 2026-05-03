import React from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardShell from '../components/DashboardShell';
import { useProducts } from '../hooks/useProducts';
import '../styles/BuyerCatalog.css';

export const BuyerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { products, loading, error, query, setQuery } = useProducts();
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');
  const [selectedProduct, setSelectedProduct] = React.useState<(typeof products)[number] | null>(null);
  const [mobile, setMobile] = React.useState('');
  const [mobileError, setMobileError] = React.useState('');

  const categories = React.useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category))).filter(Boolean);
    return ['All', ...unique];
  }, [products]);

  const filtered = React.useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  React.useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory('All');
      setQuery(categoryParam);
    }
  }, [searchParams, setQuery]);

  return (
    <DashboardShell title="Product List">
      <section className="bc-head ta-card">
        <div className="bc-topline">B2B Marketplace &gt; Search Products</div>
        <h2>Plywoods <span>({filtered.length}+ products available)</span></h2>
        <div className="bc-search-row">
          <input
            className="ta-input"
            placeholder="Search product by name or description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="ta-btn">Near Me</button>
        </div>
        <div className="bc-chip-row">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`bc-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
              type="button"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {error && <div className="ta-error">{error}</div>}
      {loading && <div className="ta-card">Loading products...</div>}

      {!loading && (
        <section className="bc-grid">
          {filtered.map((p) => (
            <article key={p.id} className="bc-card">
              <div className="bc-image">
                <div className="bc-supplier-tag">Leading Supplier</div>
                <div className="bc-image-title">{p.category}</div>
                <div className="bc-image-count">+4</div>
              </div>
              <h3>{p.name}</h3>
              <div className="bc-price">₹ {Number(p.price).toLocaleString()} <span>/sq ft</span></div>
              <button className="bc-contact-btn" type="button" onClick={() => setSelectedProduct(p)}>Contact Supplier</button>
              <div className="bc-meta">
                <div><span>Thickness</span><strong>{(Number(p.price) % 30) + 12} mm</strong></div>
                <div><span>Wood Type</span><strong>Hardwood</strong></div>
                <div><span>Usage/Application</span><strong>Furniture</strong></div>
                <div><span>Color</span><strong>Brown</strong></div>
                <div><span>Supplier</span><strong>{p.supplierEmail || '-'}</strong></div>
                <button className="bc-call-btn" type="button">Call Now</button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && <div className="ta-card">No products found.</div>}
        </section>
      )}

      {selectedProduct && (
        <div className="bc-modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="bc-modal" onClick={(e) => e.stopPropagation()}>
            <button className="bc-modal-close" type="button" onClick={() => setSelectedProduct(null)}>x</button>
            <div className="bc-modal-left">
              <div className="bc-modal-image">{selectedProduct.category}</div>
              <h4>{selectedProduct.name}</h4>
              <div className="bc-modal-price">₹ {Number(selectedProduct.price).toLocaleString()}<span>/sq ft</span></div>
              <p>{selectedProduct.supplierEmail || 'Verified Supplier'}</p>
            </div>
            <div className="bc-modal-right">
              <h3>Login to get best deals instantly</h3>
              <p>Just one step to connect with verified seller</p>
              <div className="bc-phone-row">
                <span>+91</span>
                <input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Enter your Mobile"
                />
              </div>
              {mobileError && <div className="bc-phone-error">{mobileError}</div>}
              <button
                className="bc-continue-btn"
                type="button"
                onClick={() => {
                  if (mobile.length !== 10) {
                    setMobileError('Please enter a valid 10-digit mobile number.');
                    return;
                  }
                  setMobileError('');
                  setSelectedProduct(null);
                  setMobile('');
                }}
              >
                Continue
              </button>
              <small>Almost done! Just verify your mobile</small>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
