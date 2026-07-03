import { useMemo, useState } from 'react';
import { Alert } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const PRODUCTS = ['1L Water Carton', '500ml Water Carton', '2L Water Carton', '5 Gallon Jar'];
const UNITS = ['Carton', 'Bottle'];
const PRICE_BY_PRODUCT = {
  '1L Water Carton': 400,
  '500ml Water Carton': 340,
  '2L Water Carton': 700,
  '5 Gallon Jar': 1800,
};

export default function Returns() {
  const { addReturn, returns: returnEntries } = useData();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [customerCode, setCustomerCode] = useState('C-0041');
  const [product, setProduct] = useState(PRODUCTS[0]);
  const [qty, setQty] = useState(0);
  const [unit, setUnit] = useState('Carton');
  const [ref, setRef] = useState('');
  const [reason, setReason] = useState('');

  const value = qty * (PRICE_BY_PRODUCT[product] || 0);
  const displayValue = `৳${value.toLocaleString()}`;

  const entries = useMemo(() => returnEntries.slice().reverse(), [returnEntries]);

  const handleSubmit = () => {
    addReturn({
      date,
      customerCode,
      customerName: 'Rahim Trading Co.',
      territory: 'Gazipur',
      product,
      qty,
      unit,
      value,
      ref: ref || `RTN-${Date.now()}`,
    });
    setQty(0);
    setRef('');
    setReason('');
  };

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>Customer return entry</div>
        <div className="form-group"><label className="form-label">Customer code</label><input value={customerCode} onChange={(e) => setCustomerCode(e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Customer name</label><input className="readonly" value="Rahim Trading Co." readOnly /></div>
        <div className="form-group">
          <label className="form-label">Reference invoice (optional)</label>
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="#INV-0820" />
        </div>
        <div className="form-group">
          <label className="form-label">Product returned</label>
          <select value={product} onChange={(e) => setProduct(e.target.value)}>{PRODUCTS.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Quantity</label><input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value) || 0)} /></div>
          <div className="form-group"><label className="form-label">Unit</label><select value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>
        <div className="form-group"><label className="form-label">Return reason</label><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Damaged in transit" /></div>
        <button className="btn btn-primary" onClick={handleSubmit}><i className="ti ti-check" aria-hidden="true" /> Confirm return</button>
      </div>
      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Effect of this return</div>
          <Alert tone="success">
            Stock of <strong>{product}</strong> will increase by {qty} {unit.toLowerCase()} automatically.
          </Alert>
          <Alert tone="info">
            Customer due will decrease by <strong>{displayValue}</strong>.
          </Alert>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Recent returns</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Qty</th><th>Value</th></tr></thead>
              <tbody>
                {entries.length > 0 ? entries.map((r) => (
                  <tr key={r.id}>
                    <td className="td-muted">{r.date}</td>
                    <td>{r.customerName}</td>
                    <td>{r.product}</td>
                    <td>{r.qty}</td>
                    <td>{r.value}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                      No returns recorded yet.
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
