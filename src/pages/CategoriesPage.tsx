import React from 'react';
import { Link } from 'react-router-dom';
import DashboardShell from '../components/DashboardShell';
import '../styles/Categories.css';

type CategoryGroup = {
  title: string;
  image: string;
  items: string[];
};

const groups: CategoryGroup[] = [
  { title: 'Paints, Wall Putty & Varnishes', image: 'linear-gradient(135deg,#7c3aed,#60a5fa)', items: ['Acrylic Thinner', 'Car Paints', 'Acrylic Paints', 'Aluminum Polish', 'Varnish Remover'] },
  { title: 'Building & Construction Machines', image: 'linear-gradient(135deg,#0ea5e9,#22c55e)', items: ['Industrial Soil Compactor', 'Cement Mixers', 'Construction Tools', 'Concrete Vibrator', 'Earth Rammer'] },
  { title: 'Adhesives, Glue and Sealants', image: 'linear-gradient(135deg,#f59e0b,#ef4444)', items: ['Adhesive Systems', 'Glue Applicators', 'Pressure Sensitive Adhesives', 'Automotive Adhesives', 'Flooring Adhesive'] },
  { title: 'Building & Real Estate Developers', image: 'linear-gradient(135deg,#2563eb,#0891b2)', items: ['Resurfacing Services', 'Airport Runway Construction', 'Basketball Court Construction', 'Building Consultants', 'Building Demolition'] },
  { title: 'Cranes, Forklift & Lifting Machines', image: 'linear-gradient(135deg,#14b8a6,#06b6d4)', items: ['Plastic Pulleys', 'Forklift Trucks', 'V-Belt Pulleys', 'Electric Pallet Trucks', 'Hydraulic Brakes'] },
  { title: 'Wood, Plywood, Veneer & Laminates', image: 'linear-gradient(135deg,#b45309,#f97316)', items: ['Laminated Plywood', 'Hardwood Plywood', 'Timber Logs', 'Veneer Plywood', 'Compact Laminates'] },
  { title: 'Doors and Windows', image: 'linear-gradient(135deg,#6366f1,#8b5cf6)', items: ['Window Panels', 'Moulded Panel Doors', 'Carved Wood Doors', 'Stained Glass Window', 'Insulating Doors'] },
  { title: 'Metal Pipe & Plumbing Fittings', image: 'linear-gradient(135deg,#334155,#0f172a)', items: ['Tube Clamps', 'Hydraulic Fittings', 'Elbow Fittings', 'Pipe Joints', 'Tee Fittings'] },
  { title: 'Brackets, Holder & Hardware Fittings', image: 'linear-gradient(135deg,#64748b,#94a3b8)', items: ['Brass Hardware Fittings', 'Brass Builder Hardware', 'Sheet Metal Fittings', 'Wire Rope Clips', 'Iron Brackets'] },
];

export const CategoriesPage: React.FC = () => {
  return (
    <DashboardShell title="Building & Construction">
      <section className="cat-grid">
        {groups.map((group) => (
          <article key={group.title} className="cat-card">
            <h3>{group.title}</h3>
            <div className="cat-card-body">
              <div className="cat-thumb" style={{ background: group.image }} />
              <ul>
                {group.items.map((item) => (
                  <li key={item}>
                    <Link to={`/buyer?category=${encodeURIComponent(group.title)}`}>{item}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </DashboardShell>
  );
};

export default CategoriesPage;
