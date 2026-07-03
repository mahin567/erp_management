import { Badge } from '../components/ui.jsx';

const stockCards = [
  { icon: 'package', name: '500ml Carton', qty: '1,440', unit: 'cartons', percent: 72, fill: 'fill-ok' },
  { icon: 'package', name: '1L Carton', qty: '820', unit: 'cartons', percent: 55, fill: 'fill-ok' },
  { icon: 'package', name: '2L Carton', qty: '310', unit: 'cartons', percent: 30, fill: 'fill-warn', color: 'var(--warning)', iconBg: 'var(--warning-bg)', iconColor: 'var(--warning)' },
  { icon: 'droplet', name: '5 Gallon Jar', qty: '270', unit: 'pcs', percent: 18, fill: 'fill-danger', color: 'var(--danger)', iconBg: 'var(--danger-bg)', iconColor: 'var(--danger)' },
  { icon: 'bottle', name: 'Empty bottles (raw)', qty: '34,080', unit: 'bottles', percent: 60, fill: 'fill-ok' },
  { icon: 'stack', name: 'Empty Bosta (raw)', qty: '142', unit: 'bosta', percent: 60, fill: 'fill-ok' },
];

const movements = [
  { time: '29 Jun, 09:12', product: '500ml Carton', type: 'Production in', tone: 'success', change: '+240 cartons', color: 'var(--success)', ref: 'Batch #B-112', balance: '1,440' },
  { time: '29 Jun, 10:35', product: '500ml Carton', type: 'Invoice out', tone: 'danger', change: '−20 cartons', color: 'var(--danger)', ref: '#INV-0841', balance: '1,420' },
  { time: '29 Jun, 11:04', product: '1L Carton', type: 'Return in', tone: 'accent', change: '+5 cartons', color: 'var(--accent)', ref: 'RTN-042', balance: '825' },
  { time: '29 Jun, 13:22', product: '1L Carton', type: 'Invoice out', tone: 'danger', change: '−10 cartons', color: 'var(--danger)', ref: '#INV-0842', balance: '815' },
];

export default function Stock() {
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
              {movements.map((m, i) => (
                <tr key={i}>
                  <td className="td-muted">{m.time}</td>
                  <td>{m.product}</td>
                  <td><Badge tone={m.tone}>{m.type}</Badge></td>
                  <td style={{ color: m.color, fontWeight: 500 }}>{m.change}</td>
                  <td>{m.ref}</td>
                  <td>{m.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
