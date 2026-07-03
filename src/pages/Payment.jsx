import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';

export default function Payment() {
  const [amount, setAmount] = useState(10000);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState('Cash');
  const [note, setNote] = useState('');
  const customerCode = 'C-0041';

  const { addPayment, getCustomerBalance, recentPayments } = useData();
  const balanceBefore = getCustomerBalance(customerCode);
  const balanceAfter = Math.max(balanceBefore - (Number(amount) || 0), 0);

  const handleSubmit = () => {
    addPayment({
      date: paymentDate,
      customerCode,
      customerName: 'Rahim Trading Co.',
      method,
      amount,
      note,
    });
    setAmount(0);
    setNote('');
  };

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
          <div className="form-group"><label className="form-label">Payment date</label><input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} /></div>
          <div className="form-group">
            <label className="form-label">Amount (৳)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Payment method</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>Cash</option><option>Bank transfer</option><option>bKash</option><option>Cheque</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Reference / note</label>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. bKash TrxID or bank ref" />
        </div>
        <button className="btn btn-primary" onClick={handleSubmit}><i className="ti ti-check" aria-hidden="true" /> Save payment</button>
      </div>

      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>Payment preview</div>
          <div className="payment-summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Balance before</span>
              <span style={{ fontWeight: 600 }}>৳{balanceBefore.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Payment amount</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>— ৳{amount.toLocaleString()}</span>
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
                {recentPayments.length > 0 ? recentPayments.map((p, i) => (
                  <tr key={i}>
                    <td className="td-muted">{p.date}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 500 }}>৳{p.amount.toLocaleString()}</td>
                    <td>{p.method}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
