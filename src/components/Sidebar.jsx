import { NavLink } from 'react-router-dom';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/', icon: 'layout-dashboard', label: 'Dashboard', end: true }],
  },
  {
    label: 'Sales',
    items: [
      { to: '/invoice', icon: 'file-invoice', label: 'New invoice' },
      { to: '/ledger', icon: 'users', label: 'Customer ledger' },
      { to: '/payment', icon: 'cash', label: 'Payments' },
    ],
  },
  {
    label: 'Inventory',
    items: [
      { to: '/stock', icon: 'package', label: 'Stock overview' },
      { to: '/production', icon: 'building-factory', label: 'Production entry' },
      { to: '/raw-materials', icon: 'bottle', label: 'Raw materials' },
      { to: '/returns', icon: 'arrow-back-up', label: 'Returns' },
    ],
  },
  {
    label: 'Analytics',
    items: [{ to: '/reports', icon: 'chart-bar', label: 'Reports' }],
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" role="navigation" aria-label="Main navigation">
      <div className="logo-area">
        <div className="logo-mark">
          <i className="ti ti-droplet-filled" aria-hidden="true" />
        </div>
        <div>
          <div className="logo-name">AquaFlow</div>
          <div className="logo-sub">Management System</div>
        </div>
      </div>

      <nav className="nav">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <i className={`ti ti-${item.icon}`} aria-hidden="true" /> {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">AD</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="user-name">Admin User</div>
          <div className="user-role">Administrator</div>
        </div>
        <button
          className="btn-ghost btn"
          style={{ width: 28, height: 28, padding: 0, justifyContent: 'center', borderRadius: '50%' }}
          aria-label="Settings"
        >
          <i className="ti ti-settings" style={{ fontSize: 15 }} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
