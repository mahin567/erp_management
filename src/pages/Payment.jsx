import { useState } from 'react';

const BALANCE_BEFORE = 17000;

const recentPayments = [
  { date: '15 Jun', amount: '৳12,000', method: 'Cash' },
  { date: '02 Jun', amount: '৳8,000', method: 'bKash' },
  { date: '18 May', amount: '৳15,000', method: 'Bank' },
];

export default function Payment() {
  const [amount, setAmount] = useState(10000);
  const balanceAfter = Math.max(BALANCE_BEFORE - (Number(amount) || 0), 0);

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>Record payment</div>
        <div className="form-group"><label className="form-label">Customer code</label><input defaultValue="C-0041" /></div>
        <div className="form-group"><label className="form-label">Customer name</label><input className="readonly" defaultValue="Rahim Trading Co." readOnly /></div>
        <div className="form-group">
          <label className="form-label">Current balance due</label>
          <input
            defaultValue={`৳${BALANCE_BEFORE.toLocaleString()}`} readOnly
            style={{ background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: 'var(--danger-border)', fontWeight: 600 }}
          />
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Payment date</label><input type="date" defaultValue="2026-06-29" /></div>
          <div className="form-group">
            <label className="form-label">Amount (৳)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Payment method</label>
          <select>
            <option>Cash</option><option>Bank transfer</option><option>bKash</option><option>Cheque</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Reference / note</label>
          <input placeholder="e.g. bKash TrxID or bank ref" />
        </div>
        <button className="btn btn-primary"><i className="ti ti-check" aria-hidden="true" /> Save payment</button>
      </div>

      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>Payment preview</div>
          <div className="payment-summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Balance before</span>
              <span style={{ fontWeight: 600 }}>৳{BALANCE_BEFORE.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Payment amount</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>— ৳{(Number(amount) || 0).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0 0' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Balance after</span>
              <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--warning)' }}>৳{balanceAfter.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Recent payments — Rahim Trading</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Amount</th><th>Method</th></tr></thead>
              <tbody>
                {recentPayments.map((p, i) => (
                  <tr key={i}>
                    <td className="td-muted">{p.date}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 500 }}>{p.amount}</td>
                    <td>{p.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
