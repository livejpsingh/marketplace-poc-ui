import React from 'react';
import DashboardShell from '../components/DashboardShell';
import { useProducts } from '../hooks/useProducts';

const sparkPath = (values: number[], w = 140, h = 42, ox = 0, oy = 0) => {
  if (!values.length) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  return values
    .map((v, i) => {
      const x = ox + (i / (values.length - 1)) * w;
      const y = oy + h - ((v - min) / range) * (h - 6) - 3;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
};

export const DashboardPage: React.FC = () => {
  const { products, loading, error, query, setQuery, refresh } = useProducts();
  const published = products.length;
  const revenue = published * 3250;
  const sales = published * 41;
  const refundRate = published ? 1.2 : 0;

  const s1 = [12, 13, 15, 14, 16, 12, 11, 13, 12, 14, 15, 13];
  const s2 = [8, 9, 11, 10, 12, 11, 10, 11, 10, 12, 11, 13];
  const s3 = [6, 7, 8, 7, 9, 8, 7, 8, 7, 8, 9, 8];
  const monthlyA = [12, 13, 14, 13, 12, 14, 15, 16, 15, 16, 17, 18];
  const monthlyB = [7, 7, 8, 7, 7, 8, 8, 9, 8, 8, 9, 9];

  return (
    <DashboardShell title="Dashboard">
      <section className="ta-grid">
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">Total Revenue</div>
          <div className="ta-kpi-sub">↑ 32% vs last month</div>
          <div className="ta-kpi-value">INR {revenue.toLocaleString()}</div>
          <svg className="ta-kpi-spark" viewBox="0 0 140 42" fill="none">
            <path d={sparkPath(s1)} stroke="#22c55e" strokeWidth="2" />
          </svg>
        </div>
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">Total Sales</div>
          <div className="ta-kpi-sub">↑ 32% vs last month</div>
          <div className="ta-kpi-value">{sales.toLocaleString()}</div>
          <svg className="ta-kpi-spark" viewBox="0 0 140 42" fill="none">
            <path d={sparkPath(s2)} stroke="#7c3aed" strokeWidth="2" />
          </svg>
        </div>
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">Published Products</div>
          <div className="ta-kpi-sub">↑ 32% vs last month</div>
          <div className="ta-kpi-value">{published}</div>
          <svg className="ta-kpi-spark" viewBox="0 0 140 42" fill="none">
            <path d={sparkPath(s3)} stroke="#0ea5e9" strokeWidth="2" />
          </svg>
        </div>
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">Refund Rate</div>
          <div className="ta-kpi-sub">↑ 32% vs last month</div>
          <div className="ta-kpi-value">{refundRate}%</div>
          <svg className="ta-kpi-spark" viewBox="0 0 140 42" fill="none">
            <path d={sparkPath([4, 5, 4, 5, 3, 4, 3, 4, 3, 3, 4, 3])} stroke="#ef4444" strokeWidth="2" />
          </svg>
        </div>
      </section>

      <section className="ta-card">
        <div className="ta-toolbar">
          <h3>Users & Revenue Statistics</h3>
          <button className="ta-btn" onClick={refresh}>Refresh</button>
        </div>
        <p style={{ color: '#64748b', marginBottom: 10 }}>Visualize month-to-month progress and engagement.</p>
        <input
          className="ta-input"
          placeholder="Search by name or description"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        {error && <div className="ta-error">{error}</div>}
        <div className="ta-chart-wrap">
          <svg className="ta-chart" viewBox="0 0 900 280" preserveAspectRatio="none">
            <line x1="40" y1="230" x2="880" y2="230" stroke="#e2e8f0" />
            <line x1="40" y1="180" x2="880" y2="180" stroke="#e2e8f0" />
            <line x1="40" y1="130" x2="880" y2="130" stroke="#e2e8f0" />
            <line x1="40" y1="80" x2="880" y2="80" stroke="#e2e8f0" />
            <path d={sparkPath(monthlyA, 820, 170, 40, 40)} stroke="#4f46e5" strokeWidth="3" fill="none" />
            <path d={sparkPath(monthlyB, 820, 170, 40, 65)} stroke="#93c5fd" strokeWidth="3" fill="none" />
            <text x="40" y="255" fill="#64748b" fontSize="12">Jan</text>
            <text x="160" y="255" fill="#64748b" fontSize="12">Mar</text>
            <text x="280" y="255" fill="#64748b" fontSize="12">May</text>
            <text x="400" y="255" fill="#64748b" fontSize="12">Jul</text>
            <text x="520" y="255" fill="#64748b" fontSize="12">Sep</text>
            <text x="640" y="255" fill="#64748b" fontSize="12">Nov</text>
            <text x="760" y="255" fill="#64748b" fontSize="12">Dec</text>
          </svg>
        </div>
        <div className="ta-table-wrap">
          <table className="ta-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Supplier</th>
                <th>Price</th>
                <th>Added</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.supplierEmail || '-'}</td>
                  <td>INR {Number(product.price).toLocaleString()}</td>
                  <td>{new Date(product.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={5}>No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
};
