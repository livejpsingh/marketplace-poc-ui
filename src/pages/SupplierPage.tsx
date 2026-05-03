import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supplierAPI } from '../api/client';
import DashboardShell from '../components/DashboardShell';
import useSupplierProducts from '../hooks/useSupplierProducts';

export const SupplierPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const { products } = useSupplierProducts();

  useEffect(() => {
    supplierAPI.getDashboard().then(setData).catch((err: any) => {
      setError(err.response?.data?.message || 'Failed to load supplier dashboard');
    });
  }, []);

  return (
    <DashboardShell title="Supplier Dashboard">
      <section className="ta-grid">
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">My Products</div>
          <div className="ta-kpi-value">{products.length}</div>
        </div>
        <div className="ta-col-3 ta-card">
          <div className="ta-kpi-label">Published</div>
          <div className="ta-kpi-value">{products.filter((p) => p.status === 'PUBLISHED').length}</div>
        </div>
        <div className="ta-col-6 ta-card">
          <div className="ta-toolbar">
            <h3>Next Action</h3>
            <Link className="ta-btn ta-btn-primary" to="/products">Manage Products</Link>
          </div>
          <p style={{ color: '#64748b' }}>Use product management to add new SKUs, update details, and publish catalog entries.</p>
        </div>

        <div className="ta-col-12 ta-card">
          <h3 style={{ marginBottom: 8 }}>Supplier API Overview</h3>
          {error && <div className="ta-error">{error}</div>}
          {!error && <pre style={{ whiteSpace: 'pre-wrap', color: '#475569' }}>{JSON.stringify(data, null, 2)}</pre>}
        </div>
      </section>
    </DashboardShell>
  );
};
