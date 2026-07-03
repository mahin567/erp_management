import { useMemo, useState } from 'react';
import { Alert } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const PRODUCTS = ['500ml Water (Carton)', '1L Water (Carton)', '2L Water (Carton)', '5 Gallon Jar'];
const UNITS = ['Carton', 'Bottle'];

let nextId = 1;

export default function Invoice() {
  const { addInvoice, getCustomerBalance } = useData();
  const [lines, setLines] = useState([{ id: 0, product: PRODUCTS[0], qty: 1, unit: 'Carton', rate: 0 }]);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [discountType, setDiscountType] = useState('General');
  const [customerCode, setCustomerCode] = useState('C-0041');

  const addLine = () => setLines((ls) => [...ls, { id: nextId++, product: PRODUCTS[0], qty: 1, unit: 'Carton', rate: 0 }]);
  const removeLine = (id) => setLines((ls) => ls.filter((l) => l.id !== id));
  const updateLine = (id, patch) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const subtotal = useMemo(() => lines.reduce((sum, l) => sum + l.qty * l.rate, 0), [lines]);
  const currentBalance = getCustomerBalance(customerCode);

  const handleSubmit = () => {
    addInvoice({
      date: invoiceDate,
      discountType,
      customerCode,
      customerName: 'Rahim Trading Co.',
      territory: 'Gazipur',
      lines,
    });
    setLines([{ id: nextId++, product: PRODUCTS[0], qty: 1, unit: 'Carton', rate: 0 }]);
  };

  return (
    <>
      <div className="card">
        <div className="sec-head" style={{ marginBottom: 16 }}>
          <span className="card-title">Invoice details</span>
          <span className="badge badge-neutral">Live invoice</span>
        </div>
        <div className="form-row" style={{ marginBottom: 0 }}>
          <div className="form-group">
            <label className="form-label">Invoice date</label>
            <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Discount type</label>
            <select value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
              <option>General</option><option>Tour</option><option>Gift</option><option>Cash</option>
            </select>
          </div>
        </div>
        <div className="form-row" style={{ marginBottom: 0 }}>
          <div className="form-group">
            <label className="form-label">Customer code</label>
            <input type="text" placeholder="e.g. C-0041" value={customerCode} onChange={(e) => setCustomerCode(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Customer name (auto-filled)</label>
            <input className="readonly" type="text" value="Rahim Trading Co." readOnly />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Territory</label>
            <input className="readonly" type="text" value="Gazipur" readOnly />
          </div>
          <div className="form-group">
            <label className="form-label">Current balance due</label>
            <input
              type="text" value={`৳${currentBalance.toLocaleString()}`} readOnly
              style={{ background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: 'var(--danger-border)', fontWeight: 600 }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Line items</span>
          <button className="btn btn-sm" onClick={addLine}>
            <i className="ti ti-plus" aria-hidden="true" /> Add row
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 32px', gap: 8, padding: '0 0 8px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Product</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Qty / unit</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Rate (৳)</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Amount</span>
          <span />
        </div>

        {lines.map((line) => (
          <div className="inv-line" key={line.id}>
            <select value={line.product} onChange={(e) => updateLine(line.id, { product: e.target.value })}>
              {PRODUCTS.map((p) => <option key={p}>{p}</option>)}
            </select>
            <div style={{ display: 'flex', gap: 4 }}>
              <input
                type="number" value={line.qty} style={{ width: 52 }}
                onChange={(e) => updateLine(line.id, { qty: Number(e.target.value) || 0 })}
              />
              <select
                style={{ width: 72 }} value={line.unit}
                onChange={(e) => updateLine(line.id, { unit: e.target.value })}
              >
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <input
              type="number" value={line.rate}
              onChange={(e) => updateLine(line.id, { rate: Number(e.target.value) || 0 })}
            />
            <span style={{ fontSize: 14, fontWeight: 600 }}>৳{(line.qty * line.rate).toLocaleString()}</span>
            <button className="btn-ghost btn" style={{ padding: 4, color: 'var(--text-muted)' }} aria-label="Remove row" onClick={() => removeLine(line.id)}>
              <i className="ti ti-trash" aria-hidden="true" />
            </button>
          </div>
        ))}

        <div className="inv-total">
          <div className="inv-total-col"><div className="label">Subtotal</div><div className="val">৳{subtotal.toLocaleString()}</div></div>
          <div className="inv-total-col"><div className="label">Discount</div><div className="val" style={{ color: 'var(--success)' }}>— ৳0</div></div>
          <div className="inv-total-col" style={{ borderLeft: '1px solid var(--border)', paddingLeft: 28 }}>
            <div className="label">Total</div>
            <div className="val" style={{ fontSize: 18, color: 'var(--accent)' }}>৳{subtotal.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button className="btn btn-primary" onClick={handleSubmit}><i className="ti ti-check" aria-hidden="true" /> Confirm &amp; save</button>
        <button className="btn"><i className="ti ti-printer" aria-hidden="true" /> Print preview</button>
        <button className="btn btn-danger" onClick={() => setLines([{ id: nextId++, product: PRODUCTS[0], qty: 1, unit: 'Carton', rate: 0 }])}>
          <i className="ti ti-x" aria-hidden="true" /> Discard
        </button>
      </div>

      <Alert tone="info">
        On confirmation: stock reduces by the quantities above; customer due increases by ৳{subtotal.toLocaleString()}.
      </Alert>
    </>
  );
}
