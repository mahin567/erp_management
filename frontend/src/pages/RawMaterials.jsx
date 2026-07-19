import { useMemo, useState } from 'react';
import { StatCard } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const MATERIALS = ['Empty bottles (raw)', 'Empty Bosta (raw)'];
const UNITS = ['bottles', 'bosta'];

const mapMaterialKey = (material) => (material.toLowerCase().includes('bosta') ? 'bosta' : 'bottles');

export default function RawMaterials() {
  const { rawMaterialStock, rawReceipts, addRawMaterialReceipt } = useData();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [qty, setQty] = useState(0);
  const [unit, setUnit] = useState('bottles');
  const [supplier, setSupplier] = useState('Plastic Corp BD');
  const [cost, setCost] = useState(0);

  const stock = rawMaterialStock.find((item) => item.id === mapMaterialKey(material));
  const totalBottles = rawMaterialStock.find((item) => item.id === 'bottles')?.qty || 0;
  const totalBosta = rawMaterialStock.find((item) => item.id === 'bosta')?.qty || 0;

  const receiptLabel = `${qty ? `+${qty.toLocaleString()} ${unit}` : ''}`;
  const handleSubmit = () => {
    addRawMaterialReceipt({ date, material, qty, unit, supplier, cost });
    setQty(0);
    setCost(0);
  };

  const receiptEntries = useMemo(() => rawReceipts.slice().reverse(), [rawReceipts]);

  return (
    <>
      <div className="three-col">
        <StatCard center icon="bottle" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Total empty bottles" value={totalBottles.toLocaleString()} delta="Live stock" deltaTone="neutral" />
        <StatCard center icon="stack" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Total bosta" value={totalBosta.toLocaleString()} delta="Live stock" deltaTone="neutral" />
        <StatCard center icon="package" iconBg="var(--warning-bg)" iconColor="var(--warning)" label="Estimated capacity" value="Auto" valueColor="var(--warning)" delta="Based on inventory" deltaTone="neutral" />
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Raw material purchase / receipt entry</span>
        </div>
        <div className="form-row" style={{ marginBottom: 12 }}>
          <div className="form-group"><label className="form-label">Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Material</label><select value={material} onChange={(e) => setMaterial(e.target.value)}>{MATERIALS.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="form-group"><label className="form-label">Qty received</label><input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value) || 0)} /></div>
          <div className="form-group"><label className="form-label">Unit</label><select value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="form-group"><label className="form-label">Supplier</label><input value={supplier} onChange={(e) => setSupplier(e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Cost (৳)</label><input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value) || 0)} /></div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={handleSubmit}><i className="ti ti-plus" aria-hidden="true" /> Add stock received</button>
        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table>
            <thead>
              <tr><th>Date</th><th>Material</th><th>Qty received</th><th>Supplier</th><th>Cost (৳)</th><th>Balance after</th></tr>
            </thead>
            <tbody>
              {receiptEntries.length > 0 ? receiptEntries.map((r) => (
                <tr key={r.id}>
                  <td className="td-muted">{r.date}</td>
                  <td>{r.material}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 500 }}>{r.qty.toLocaleString()} {r.unit}</td>
                  <td>{r.supplier}</td>
                  <td>৳{r.cost.toLocaleString()}</td>
                  <td>{r.balance.toLocaleString()}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No raw material receipts yet.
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
