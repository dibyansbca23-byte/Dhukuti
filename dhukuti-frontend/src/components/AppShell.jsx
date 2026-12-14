import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Dropdown, Toast, ToastContainer } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import {
  IconCollection,
  IconDashboard,
  IconLoan,
  IconMenu,
  IconMoon,
  IconPortal,
  IconReports,
  IconSettings,
  IconSun,
  IconUsers,
  IconWallet,
} from './Icons';

export const ROLE_MENUS = {
  manager: [
    { path: '/dashboard', label: 'Dashboard', icon: IconDashboard },
    { path: '/members', label: 'Members', icon: IconUsers },
    { path: '/savings', label: 'Savings', icon: IconWallet },
    { path: '/loans', label: 'Loans', icon: IconLoan },
    { path: '/reports', label: 'Reports', icon: IconReports },
    { path: '/settings', label: 'Settings', icon: IconSettings },
  ],
  cashier: [
    { path: '/dashboard', label: 'Dashboard', icon: IconDashboard },
    { path: '/members', label: 'Members', icon: IconUsers },
    { path: '/savings', label: 'Savings', icon: IconWallet },
    { path: '/reconciliation', label: 'Collection', icon: IconCollection },
    { path: '/loans', label: 'Loans', icon: IconLoan },
    { path: '/reports', label: 'Reports', icon: IconReports },
  ],
  collector: [
    { path: '/collection', label: 'Collection', icon: IconCollection },
    { path: '/my-members', label: 'My Members', icon: IconUsers },
  ],
  member: [{ path: '/portal', label: 'Portal', icon: IconPortal }],
};

function getPageTitle(pathname) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/members/new')) return 'Register Member';
  if (pathname.startsWith('/members/')) return 'Member Profile';
  if (pathname.startsWith('/members')) return 'Members';
  if (pathname.startsWith('/savings/')) return 'Account Ledger';
  if (pathname.startsWith('/savings')) return 'Savings Accounts';
  if (pathname.startsWith('/reconciliation')) return 'Collection Reconciliation';
  if (pathname.startsWith('/collection')) return 'Daily Collection';
  if (pathname.startsWith('/my-members')) return 'My Assigned Members';
  if (pathname.startsWith('/loans/apply')) return 'Loan Application & Scoring';
  if (pathname.startsWith('/loans/')) return 'Loan Detail & EMI Schedule';
  if (pathname.startsWith('/loans')) return 'Loans';
  if (pathname.startsWith('/reports')) return 'Reports';
  if (pathname.startsWith('/settings')) return 'Cooperative Settings';
  if (pathname.startsWith('/portal')) return 'Member Portal';
  return 'Dhukuti';
}

export default function AppShell() {
  const { user, logout, backendOffline } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toasts, dismissToast, settings } = useData();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = ROLE_MENUS[user?.role] || [];
  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dhk-shell">
      {/* Desktop / Tablet Collapsible Sidebar */}
      <aside
        className={`dhk-sidebar ${collapsed ? 'collapsed' : ''}`}
        aria-label="Primary navigation"
      >
        <div
          className="d-flex align-items-center justify-content-between px-3 border-bottom"
          style={{ height: 'var(--dhk-topbar-height)', borderColor: 'var(--dhk-border)' }}
        >
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 fw-bold text-white flex-shrink-0"
              style={{
                width: 34,
                height: 34,
                backgroundColor: 'var(--dhk-accent)',
                fontSize: '1rem',
              }}
            >
              ध
            </div>
            {!collapsed && (
              <div className="lh-1">
                <div className="fw-bold" style={{ fontSize: '1rem' }}>
                  Dhukuti
                </div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                  Sahakari MIS
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-muted p-1"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <IconMenu size={18} />
          </button>
        </div>

        <nav className="flex-grow-1 p-2 d-flex flex-column gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `dhk-nav-link ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-top small text-muted" style={{ borderColor: 'var(--dhk-border)' }}>
          {!collapsed ? (
            <div className="d-flex justify-content-between align-items-center">
              <span>FY {settings.fiscalYear} BS</span>
              <span className="dhk-badge dhk-badge-inactive">Demo data</span>
            </div>
          ) : (
            <div className="text-center" title="Demo data">
              <span className="dhk-badge dhk-badge-inactive">D</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="dhk-main-wrap">
        <header className="dhk-topbar">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <div
              className="d-md-none d-flex align-items-center justify-content-center rounded-3 fw-bold text-white flex-shrink-0"
              style={{ width: 30, height: 30, backgroundColor: 'var(--dhk-accent)', fontSize: '0.9rem' }}
            >
              ध
            </div>
            <h1 className="h6 fw-bold mb-0 text-truncate">{pageTitle}</h1>
            <span className="dhk-badge dhk-badge-accent d-none d-sm-inline-flex">
              {user?.roleLabel}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
              <span className="d-none d-md-inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            <Dropdown align="end">
              <Dropdown.Toggle
                variant="outline-secondary"
                size="sm"
                id="user-menu-dropdown"
                className="d-flex align-items-center gap-2"
              >
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center fw-semibold"
                  style={{
                    width: 22,
                    height: 22,
                    fontSize: '0.72rem',
                    backgroundColor: 'var(--dhk-accent-soft)',
                    color: 'var(--dhk-accent-soft-text)',
                  }}
                >
                  {user?.name?.charAt(0) || 'U'}
                </span>
                <span className="d-none d-sm-inline text-truncate" style={{ maxWidth: 140 }}>
                  {user?.name}
                </span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <div className="px-3 py-2 border-bottom">
                  <div className="fw-semibold small">{user?.name}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {user?.email}
                  </div>
                  <div className="mt-1">
                    <span className="dhk-badge dhk-badge-accent">{user?.roleLabel}</span>
                  </div>
                </div>
                <Dropdown.Item onClick={handleLogout} className="text-danger small fw-medium mt-1">
                  Sign out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </header>

        {backendOffline && (
          <div
            className="px-3 py-2 small d-flex align-items-center justify-content-between"
            style={{
              backgroundColor: 'var(--dhk-warning-bg)',
              color: 'var(--dhk-warning)',
              borderBottom: '1px solid var(--dhk-border)',
            }}
            role="status"
          >
            <span className="fw-medium">
              Backend offline, showing demo values
            </span>
            <span className="d-none d-sm-inline" style={{ fontSize: '0.75rem' }}>
              Start Laravel API on port 8000 for live calculations
            </span>
          </div>
        )}

        <main className="flex-grow-1 p-3 p-md-4">
          <Outlet />
        </main>

        <footer
          className="dhk-footer px-3 px-md-4 py-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted"
          style={{ borderColor: 'var(--dhk-border)' }}
        >
          <span>{settings.cooperativeName}</span>
          <span className="d-flex align-items-center gap-2">
            <span className="dhk-badge dhk-badge-inactive">Demo data</span>
            <span>All figures are demonstration data only</span>
          </span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="dhk-mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `dhk-mobile-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Toasts */}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1080 }}>
        {toasts.map((t) => (
          <Toast
            key={t.id}
            onClose={() => dismissToast(t.id)}
            bg={t.variant === 'danger' ? 'danger' : t.variant === 'warning' ? 'warning' : 'success'}
            className="text-white"
          >
            <Toast.Body className="d-flex align-items-center justify-content-between gap-2 small fw-medium">
              <span>{t.message}</span>
              <button
                type="button"
                className="btn-close btn-close-white btn-sm"
                aria-label="Close notification"
                onClick={() => dismissToast(t.id)}
              />
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </div>
  );
}
