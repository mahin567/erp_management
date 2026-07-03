import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext.jsx';

export default function Ledger() {
  const navigate = useNavigate();
  const { getLedgerEntries, getCustomerBalance } = useData();
  const customerCode = 'C-0041';
  const entries = getLedgerEntries(customerCode);
  const balance = getCustomerBalance(customerCode);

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
                {entries.length > 0 ? entries.map((e, i) => (
                  <tr key={i}>
                    <td className="td-muted">{e.date}</td>
                    <td>{e.desc}</td>
                    <td className={e.accentRef ? 'td-accent' : undefined}>{e.ref}</td>
                    <td>{e.debit ? `৳${e.debit.toLocaleString()}` : ''}</td>
                    <td style={e.credit ? { color: 'var(--success)', fontWeight: 500 } : undefined}>{e.credit ? `৳${e.credit.toLocaleString()}` : ''}</td>
                    <td>{`৳${e.balance.toLocaleString()}`}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                      No ledger entries yet.
                    </td>
                  </tr>
                )}
                <tr style={{ background: 'var(--bg-page)' }}>
                  <td colSpan={5} style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingRight: 10 }}>
                    Current balance
                  </td>
                  <td style={{ color: balance > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600, fontSize: 14 }}>
                    {`৳${balance.toLocaleString()}`}
                  </td>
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
