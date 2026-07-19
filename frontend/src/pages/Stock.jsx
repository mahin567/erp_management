import { Badge } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

export default function Stock() {
  const { stockCards, stockMovements } = useData();

  return (
    <>
      <div className="stock-grid">
        {stockCards.map((s) => (
          <div className="stock-card" key={s.name}>
            <div className="stock-icon-wrap" style={s.iconBg ? { background: s.iconBg, color: s.iconColor } : undefined}>
              <i className={`ti ti-${s.icon}`} aria-hidden="true" />
            </div>
            <div className="stock-name">{s.name}</div>
            <div>
              <span className="stock-qty" style={s.color ? { color: s.color } : undefined}>{s.qty}</span>
              <span className="stock-unit">{s.unit}</span>
            </div>
            <div className="mini-bar"><div className={`mini-fill ${s.fill}`} style={{ width: `${s.percent}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Stock movement log</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="date" style={{ width: 'auto' }} defaultValue="2026-06-29" />
            <select style={{ width: 'auto' }}>
              <option>All types</option><option>Production in</option><option>Invoice out</option><option>Return in</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date &amp; time</th><th>Product</th><th>Type</th><th>Qty change</th><th>Reason / ref</th><th>Balance after</th></tr>
            </thead>
            <tbody>
              {stockMovements.length > 0 ? stockMovements.map((m, i) => (
                <tr key={i}>
                  <td className="td-muted">{m.time || m.date}</td>
                  <td>{m.product}</td>
                  <td><Badge tone={m.tone}>{m.type}</Badge></td>
                  <td style={{ color: m.color || (m.type === 'Invoice out' ? 'var(--danger)' : 'var(--success)'), fontWeight: 500 }}>{m.change}</td>
                  <td>{m.ref}</td>
                  <td>{m.balance}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No stock movements yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
