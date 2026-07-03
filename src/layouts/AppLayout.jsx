import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';

const TITLES = {
  '/': 'Dashboard',
  '/invoice': 'New invoice — #INV-0842',
  '/ledger': 'Customer ledger',
  '/payment': 'Record payment',
  '/stock': 'Stock overview',
  '/production': 'Production entry',
  '/raw-materials': 'Raw materials',
  '/returns': 'Customer returns',
  '/reports': 'Reports',
};

export default function AppLayout() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] || 'AquaFlow';

  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        <Topbar title={title} />
        <div className="content">
          <div className="screen" key={pathname}>
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
