import { useNavigate } from 'react-router-dom';

const entries = [
  { date: '2026-06-01', desc: 'Opening balance', ref: '—', debit: '', credit: '', balance: '৳5,000' },
  { date: '2026-06-10', desc: 'Invoice — 30 cartons 500ml', ref: '#INV-0791', accentRef: true, debit: '৳14,400', credit: '', balance: '৳19,400' },
  { date: '2026-06-15', desc: 'Payment received', ref: '—', debit: '', credit: '৳12,000', balance: '৳7,400' },
  { date: '2026-06-22', desc: 'Invoice — 20 cartons 1L', ref: '#INV-0820', accentRef: true, debit: '৳11,600', credit: '', balance: '৳19,000' },
  { date: '2026-06-25', desc: 'Return — 5 cartons 1L', ref: 'RTN-042', debit: '', credit: '৳2,000', balance: '৳17,000' },
];

export default function Ledger() {
  const navigate = useNavigate();

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 }}>
        <div className="search-wrap" style={{ maxWidth: 280 }}>
          <i className="ti ti-search" aria-hidden="true" />
          <input placeholder="Search customer name or code…" />
        </div>
        <select style={{ width: 'auto' }}>
          <option>All territories</option><option>Gazipur</option><option>Mirpur</option><option>Uttara</option>
        </select>
        <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }}>
          <i className="ti ti-download" aria-hidden="true" /> Export
        </button>
      </div>

      <div className="card ledger-card">
        <div className="ledger-banner">
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-text)' }}>
              Rahim Trading Co. <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 12 }}>· C-0041 · Gazipur</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Customer since Jan 2024 · 01711-000000</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Balance due</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--danger)' }}>৳17,000</div>
          </div>
        </div>
        <div className="ledger-body">
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Description</th><th>Invoice #</th><th>Debit (due +)</th><th>Credit (paid)</th><th>Balance</th></tr>
              </thead>
              <tbody>
                {entries.map((e, i) => (
                  <tr key={i}>
                    <td className="td-muted">{e.date}</td>
                    <td>{e.desc}</td>
                    <td className={e.accentRef ? 'td-accent' : undefined}>{e.ref}</td>
                    <td>{e.debit}</td>
                    <td style={e.credit ? { color: 'var(--success)', fontWeight: 500 } : undefined}>{e.credit}</td>
                    <td>{e.balance}</td>
                  </tr>
                ))}
                <tr style={{ background: 'var(--bg-page)' }}>
                  <td colSpan={5} style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingRight: 10 }}>
                    Current balance
                  </td>
                  <td style={{ color: 'var(--danger)', fontWeight: 600, fontSize: 14 }}>৳17,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ padding: '12px 16px 14px', display: 'flex', gap: 8, borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/payment')}>
            <i className="ti ti-cash" aria-hidden="true" /> Record payment
          </button>
          <button className="btn btn-sm" onClick={() => navigate('/invoice')}>
            <i className="ti ti-file-invoice" aria-hidden="true" /> New invoice
          </button>
          <button className="btn btn-sm"><i className="ti ti-printer" aria-hidden="true" /> Print statement</button>
        </div>
      </div>
    </>
  );
}
