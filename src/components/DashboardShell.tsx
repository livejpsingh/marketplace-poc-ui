import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { UserRole } from '../types';
import '../styles/TailAdminLike.css';

// --- Utility for human-readable roles ---
const mapRoleToLabel = (role: UserRole): string => {
  switch (role) {
    case UserRole.BUYER: return 'Buyer';
    case UserRole.SUPPLIER: return 'Supplier';
    default: return role;
  }
};

// --- Type for configurable profile menu items ---
interface ProfileMenuItem {
  label: string;
  action: () => void;
  danger?: boolean;
}

interface Props {
  title: string;
  subtitle?: string;               // 1. Configurable subtitle
  children: React.ReactNode;
  onSearchFocus?: () => void;      // 2. Optional search handler (prevents decorative input)
  profileMenuItems?: ProfileMenuItem[]; // 3. Fully customisable profile menu
}

export const DashboardShell: React.FC<Props> = ({
  title,
  subtitle,
  children,
  onSearchFocus,
  profileMenuItems,
}) => {
  const navigate = useNavigate();
  const { user, logout, hasRole } = useAuth();

  // --- State ---
  // 4. Persist sidebar state in localStorage (survives reload)
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    const saved = localStorage.getItem('sidebar_open');
    return saved ? JSON.parse(saved) : true;
  });

  const [openProfile, setOpenProfile] = useState(false);

  // 5. Ref for outside‑click detection on profile dropdown
  const profileContainerRef = useRef<HTMLDivElement>(null);

  // --- Effects ---
  // 6. Close profile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        openProfile &&
        profileContainerRef.current &&
        !profileContainerRef.current.contains(e.target as Node)
      ) {
        setOpenProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openProfile]);

  // Persist sidebar state when it changes
  useEffect(() => {
    localStorage.setItem('sidebar_open', JSON.stringify(sidebarOpen));
  }, [sidebarOpen]);

  // --- Handlers ---
  const toggleSidebar = useCallback(
    () => setSidebarOpen((prev) => !prev),
    []
  );

  const toggleProfileMenu = useCallback(
    () => setOpenProfile((prev) => !prev),
    []
  );

  // 7. Async logout to avoid race conditions (make sure your logout returns a Promise)
  const onLogout = useCallback(async () => {
    await logout();
    navigate('/login');
  }, [logout, navigate]);

  // 8. Default profile menu items when none provided – all navigate to real routes
  const defaultProfileItems: ProfileMenuItem[] = [
    { label: 'Edit profile', action: () => navigate('/profile/edit') },
    { label: 'Account settings', action: () => navigate('/account/settings') },
    { label: 'Support', action: () => navigate('/support') },
    { label: 'Sign out', action: onLogout, danger: true },
  ];

  const items = profileMenuItems ?? defaultProfileItems;

  // --- Derived data ---
  const displayName = user?.fullName || user?.email?.split('@')[0] || 'User';
  const userRolesDisplay = user?.roles?.map(mapRoleToLabel).join(', ') || '-';

  // --- Render ---
  return (
    <div className="ta-root">
      {/* Sidebar */}
      <aside className={`ta-sidebar ${!sidebarOpen ? 'ta-sidebar-closed' : ''}`}>
        <div className="ta-brand">B2B Portal</div>
        <nav className="ta-nav">
          <div className="ta-menu-title">MENU</div>
          <NavLink to="/dashboard" className="ta-link">Dashboard</NavLink>
          <NavLink to="/categories" className="ta-link">Categories</NavLink>
          {hasRole(UserRole.BUYER) && <NavLink to="/buyer" className="ta-link">Buyer</NavLink>}
          {hasRole(UserRole.SUPPLIER) && <NavLink to="/supplier" className="ta-link">Supplier</NavLink>}

          {hasRole(UserRole.SUPPLIER) && (
            <>
              <div className="ta-menu-group">B2B E-commerce</div>
              <NavLink to="/products" end className="ta-sublink">Products</NavLink>
              <NavLink to="/products/add" className="ta-sublink">Add Product</NavLink>
            </>
          )}
        </nav>
      </aside>

      {/* Main area */}
      <section className="ta-main">
        <header className="ta-header">
          <div className="ta-header-left">
            {/* 9. Toggle icon changes based on state */}
            <button
              className="ta-icon-btn"
              type="button"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-expanded={sidebarOpen}
              onClick={toggleSidebar}
            >
              {sidebarOpen ? '✕' : '☰'}
            </button>

            {/* 10. Search bar: functional only if onSearchFocus prop is provided */}
            <div className="ta-search-wrap">
              {onSearchFocus ? (
                <>
                  <input
                    className="ta-search"
                    placeholder="Search or type command..."
                    onFocus={onSearchFocus}
                  />
                  <span className="ta-search-kbd">Ctrl K</span>
                </>
              ) : (
                <input
                  className="ta-search"
                  placeholder="Search coming soon"
                  disabled
                  title="Command palette not yet available"
                />
              )}
            </div>
          </div>

          <div className="ta-header-right">
            {/* Theme toggle – placeholder with disabled state and tooltip */}
            <button
              className="ta-icon-btn"
              type="button"
              aria-label="Toggle theme (coming soon)"
              disabled
              title="Theme switching – coming soon"
            >
              ◐
            </button>

            {/* Alerts – placeholder */}
            <button
              className="ta-icon-btn"
              type="button"
              aria-label="Notifications (coming soon)"
              disabled
              title="Notifications – coming soon"
            >
              🔔
            </button>

            {/* Profile chip with accessible dropdown */}
            <div className="ta-user-area" ref={profileContainerRef}>
              <button
                id="profile-menu-button"
                className="ta-user-chip"
                type="button"
                aria-expanded={openProfile}
                aria-haspopup="menu"
                aria-controls="profile-menu"
                onClick={toggleProfileMenu}
              >
                {displayName}
              </button>

              {openProfile && (
                <div
                  id="profile-menu"
                  className="ta-profile-menu"
                  role="menu"
                  aria-labelledby="profile-menu-button"
                >
                  <div className="ta-profile-head">
                    <strong>{displayName}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <div className="ta-profile-roles">Roles: {userRolesDisplay}</div>

                  {/* 11. Fully configurable profile menu items */}
                  {items.map((item, idx) => (
                    <button
                      key={idx}
                      className={`ta-profile-item${item.danger ? ' ta-profile-danger' : ''}`}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        item.action();
                        setOpenProfile(false); // close dropdown after action
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="ta-content">
          <div className="ta-page-head">
            <h1>{title}</h1>
            {/* 12. Dynamic subtitle fallback */}
            <p>{subtitle ?? 'Track revenue, performance, and catalog growth in real-time'}</p>
          </div>
          {children}
        </main>
      </section>
    </div>
  );
};

export default DashboardShell;