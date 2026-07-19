import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export default function Topbar({ title, onMenuClick }) {
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <button className="btn-ghost btn menu-btn" aria-label="Open menu" onClick={onMenuClick}>
          <i className="ti ti-menu-2" aria-hidden="true" />
        </button>
        <span className="page-title">{title}</span>
      </div>
      <div className="topbar-right">
        <span className="topbar-date">{today}</span>
        <div className="search-wrap">
          <i className="ti ti-search" aria-hidden="true" />
          <input placeholder="Search…" aria-label="Search" />
        </div>
        <button className="notif-btn" aria-label="Notifications">
          <i className="ti ti-bell" aria-hidden="true" />
          <span className="notif-dot" />
        </button>
        <button className="theme-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
          <i className={`ti ti-${dark ? 'sun' : 'moon'}`} aria-hidden="true" />
        </button>
        <button className="btn btn-primary btn-sm new-invoice-btn" onClick={() => navigate('/invoice')}>
          <i className="ti ti-plus" aria-hidden="true" /> <span className="new-invoice-label">New invoice</span>
        </button>
      </div>
    </div>
  );
}
