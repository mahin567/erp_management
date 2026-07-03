import { Alert } from '../components/ui.jsx';

export default function Production() {
  return (
    <div className="two-col">
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>New production entry</div>
        <div className="form-group"><label className="form-label">Production date</label><input type="date" defaultValue="2026-06-29" /></div>
        <div className="form-group">
          <label className="form-label">Product</label>
          <select>
            <option>500ml Water Carton</option><option>1L Water Carton</option><option>2L Water Carton</option><option>5 Gallon Jar</option>
          </select>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Quantity</label><input type="number" defaultValue={240} /></div>
          <div className="form-group"><label className="form-label">Unit</label><select><option>Carton</option><option>Bosta</option></select></div>
        </div>
        <div className="form-group"><label className="form-label">Labor cost (৳)</label><input type="number" defaultValue={3600} /></div>
        <div className="form-group"><label className="form-label">Batch note (optional)</label><input placeholder="e.g. Morning shift" /></div>
        <button className="btn btn-primary"><i className="ti ti-check" aria-hidden="true" /> Save production entry</button>
      </div>
      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Auto raw material deduction</div>
          <Alert tone="warning">
            240 cartons × 24 bottles = <strong>5,760 empty bottles</strong> will be deducted from raw material stock.
          </Alert>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Empty bottles before</span>
            <span style={{ fontWeight: 600 }}>39,840</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Deduction</span>
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>−5,760</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Bottles after</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>34,080</span>
          </div>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Today's production summary</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Qty</th><th>Labor ৳</th></tr></thead>
              <tbody>
                <tr><td>500ml Carton</td><td>240 cartons</td><td>৳3,600</td></tr>
                <tr><td>1L Carton</td><td>120 cartons</td><td>৳2,400</td></tr>
                <tr style={{ background: 'var(--bg-page)' }}>
                  <td colSpan={2} style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: 12, fontWeight: 500 }}>Total labor today</td>
                  <td style={{ fontWeight: 600 }}>৳6,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
