/* Small, reusable presentational pieces shared across pages. */

export function StatCard({ icon, iconBg, iconColor, label, value, valueColor, delta, deltaTone = 'neutral', center = false }) {
  return (
    <div className="stat-card" style={center ? { textAlign: 'center' } : undefined}>
      {icon && (
        <div
          className="stat-icon"
          style={{ background: iconBg, color: iconColor, ...(center ? { margin: '0 auto 10px' } : {}) }}
        >
          <i className={`ti ti-${icon}`} aria-hidden="true" />
        </div>
      )}
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={valueColor ? { color: valueColor } : undefined}>{value}</div>
      {delta && (
        <div className={`stat-delta ${deltaTone}`}>
          {typeof delta === 'string' ? delta : delta}
        </div>
      )}
    </div>
  );
}

export function Badge({ tone = 'neutral', icon, children }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon && <i className={`ti ti-${icon}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Alert({ tone = 'info', icon, children }) {
  const defaultIcon = { info: 'info-circle', success: 'check', warning: 'alert-triangle', danger: 'alert-circle' }[tone];
  return (
    <div className={`alert alert-${tone}`}>
      <i className={`ti ti-${icon || defaultIcon}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function ProgressRow({ label, value, percent, fill = 'fill-ok', valueColor }) {
  return (
    <div className="progress-row">
      <span className="progress-label">{label}</span>
      <div className="progress-track">
        <div className={`progress-fill ${fill}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="progress-val" style={valueColor ? { color: valueColor } : undefined}>{value}</span>
    </div>
  );
}

export function Card({ title, action, children, className = '', style }) {
  return (
    <div className={`card ${className}`} style={style}>
      {(title || action) && (
        <div className="sec-head" style={{ marginBottom: 12 }}>
          {title && <span className="card-title">{title}</span>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
