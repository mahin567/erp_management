import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

const TITLES = {
  '/': 'Dashboard',
  '/invoice': 'New invoice — #INV-0842',
  '/ledger': 'Customer ledger',
  '/payment': 'Record payment',
  '/stock': 'Stock overview',
  '/production': 'Production entry',
  '/raw-materials': 'Raw materials',
  '/products': 'Products (admin)',
  '/returns': 'Customer returns',
  '/reports': 'Reports',
};

export default function AppLayout() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] || 'AquaFlow';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Close the mobile drawer automatically whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  return (
    <div className="shell">
      <Sidebar open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      {mobileNavOpen && <div className="sidebar-overlay" onClick={() => setMobileNavOpen(false)} />}
      <main className="main">
        <Topbar title={title} onMenuClick={() => setMobileNavOpen((v) => !v)} />
        <div className="content">
          <div className="screen" key={pathname}>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </div>
      </main>
    </div>
  );
}
