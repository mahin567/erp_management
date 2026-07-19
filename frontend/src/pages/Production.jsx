import { useEffect, useMemo, useState } from 'react';
import { Alert } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const UNITS = ['Carton', 'Bosta'];
const RAW_USAGE = {
  '500ml Water Carton': { label: 'Empty bottles', key: 'bottles', qtyPerUnit: 24 },
  '1L Water Carton': { label: 'Empty bottles', key: 'bottles', qtyPerUnit: 24 },
  '2L Water Carton': { label: 'Empty bottles', key: 'bottles', qtyPerUnit: 24 },
  '5 Gallon Jar': { label: 'Empty Bosta', key: 'bosta', qtyPerUnit: 1 },
};

export default function Production() {
  const { addProduction, products, rawMaterialStock, productionEntries } = useData();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [product, setProduct] = useState('');

  useEffect(() => {
    if (!product && products.length > 0) setProduct(products[0].name);
  }, [products, product]);
  const [qty, setQty] = useState(0);
  const [unit, setUnit] = useState(UNITS[0]);
  const [laborCost, setLaborCost] = useState(0);
  const [note, setNote] = useState('');

  const rawUsage = RAW_USAGE[product];
  const deduction = qty * (rawUsage?.qtyPerUnit || 0);
  const rawMaterial = rawMaterialStock.find((item) => item.id === rawUsage?.key);

  const todayEntries = useMemo(
    () => productionEntries.filter((entry) => entry.date === new Date().toISOString().slice(0, 10)),
    [productionEntries]
  );
  const totalLabor = todayEntries.reduce((sum, entry) => sum + (entry.laborCost || 0), 0);

  const handleSubmit = () => {
    addProduction({ date, product, qty, unit, laborCost, note });
    setQty(0);
    setLaborCost(0);
    setNote('');
  };

  return (
    <div className="two-col">
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>New production entry</div>
        <div className="form-group"><label className="form-label">Production date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="form-group">
          <label className="form-label">Product</label>
          <select value={product} onChange={(e) => setProduct(e.target.value)}>
            {products.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
          </select>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Quantity</label><input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value) || 0)} /></div>
          <div className="form-group"><label className="form-label">Unit</label><select value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>
        <div className="form-group"><label className="form-label">Labor cost (৳)</label><input type="number" value={laborCost} onChange={(e) => setLaborCost(Number(e.target.value) || 0)} /></div>
        <div className="form-group"><label className="form-label">Batch note (optional)</label><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Morning shift" /></div>
        <button className="btn btn-primary" onClick={handleSubmit}><i className="ti ti-check" aria-hidden="true" /> Save production entry</button>
      </div>
      <div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Auto raw material deduction</div>
          <Alert tone="warning">
            {qty} {unit.toLowerCase()} × {rawUsage?.qtyPerUnit || 0} {rawUsage?.label || 'units'} = <strong>{deduction.toLocaleString()} {rawUsage?.key}</strong> will be deducted from raw material stock.
          </Alert>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{rawUsage?.label || 'Raw material'} before</span>
            <span style={{ fontWeight: 600 }}>{rawMaterial ? rawMaterial.qty.toLocaleString() : 0}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Deduction</span>
            <span style={{ color: 'var(--danger)', fontWeight: 600 }}>−{deduction.toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0' }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>After</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{Math.max(0, (rawMaterial?.qty || 0) - deduction).toLocaleString()}</span>
          </div>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 10 }}>Today's production summary</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Qty</th><th>Labor ৳</th></tr></thead>
              <tbody>
                {todayEntries.length > 0 ? todayEntries.map((entry) => (
                  <tr key={entry.id}><td>{entry.product}</td><td>{entry.qty} {entry.unit.toLowerCase()}</td><td>৳{entry.laborCost.toLocaleString()}</td></tr>
                )) : (
                  <tr><td colSpan={3} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>No production entries for today.</td></tr>
                )}
                <tr style={{ background: 'var(--bg-page)' }}>
                  <td colSpan={2} style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: 12, fontWeight: 500 }}>Total labor today</td>
                  <td style={{ fontWeight: 600 }}>৳{totalLabor.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
