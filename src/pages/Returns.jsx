import { Alert } from '../components/ui.jsx';

const recentReturns = [
  { date: '25 Jun', customer: 'Rahim Trading', product: '1L Carton', qty: 5, value: '৳2,000' },
  { date: '20 Jun', customer: 'Karim Stores', product: '500ml Carton', qty: 12, value: '৳5,760' },
  { date: '18 Jun', customer: 'Dhaka Agro', product: '2L Carton', qty: 3, value: '৳2,100' },
];

export default function Returns() {
  return (
    <div className="two-col">
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>Customer return entry</div>
        <div className="form-group"><label className="form-label">Customer code</label><input defaultValue="C-0041" /></div>
        <div className="form-group"><label className="form-label">Customer name</label><input className="readonly" defaultValue="Rahim Trading Co." readOnly /></div>
        <div className="form-group">
          <label className="form-label">Reference invoice (optional)</label>
          <select>
            <option>#INV-0820 — 29 Jun</option><option>#INV-0791 — 10 Jun</option><option>Manual entry</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Product returned</label>
          <select><option>1L Water Carton</option><option>500ml Water Carton</option></select>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Quantity</label><input type="number" defaultValue={5} /></div>
          <div className="form-group"><label className="form-label">Unit</label><select><option>Carton</option><option>Bottle</option></select></div>
        </div>
        <div className="form-group"><label className="form-label">Return reason</label><input placeholder="e.g. Damaged in transit" /></div>
        <button className="btn btn-primary"><i className="ti ti-check" aria-hidden="true" /> Confirm return</button>
      </div>
      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Effect of this return</div>
          <Alert tone="success">
            Stock of <strong>1L cartons</strong> will increase by 5 cartons (auto).
          </Alert>
          <Alert tone="info">
            Customer due will decrease by <strong>৳2,000</strong> (5 × ৳400 rate auto-calculated).
          </Alert>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Recent returns</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Qty</th><th>Value</th></tr></thead>
              <tbody>
                {recentReturns.map((r, i) => (
                  <tr key={i}>
                    <td className="td-muted">{r.date}</td>
                    <td>{r.customer}</td>
                    <td>{r.product}</td>
                    <td>{r.qty}</td>
                    <td>{r.value}</td>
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
