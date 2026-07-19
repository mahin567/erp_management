import { useState } from 'react';
import { Alert, StatCard } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const UNITS = ['Carton', 'Bottle', 'KG', 'Liter', 'Piece'];

export default function Products() {
  const { products, addProduct, updateProduct, deleteProduct } = useData();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [rate, setRate] = useState(0);
  const [stock, setStock] = useState(0);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({});

  const totalCatalogValue = products.reduce((sum, p) => sum + p.rate * p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock <= 0).length;

  const handleAdd = async () => {
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    setError('');
    try {
      await addProduct({ name: name.trim(), unit, rate, stock });
      setName('');
      setRate(0);
      setStock(0);
    } catch (e) {
      setError(e.message || 'Could not add product — is the Catalog service running?');
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditDraft({ name: product.name, unit: product.unit, rate: product.rate, stock: product.stock });
  };

  const saveEdit = async (id) => {
    await updateProduct(id, editDraft);
    setEditingId(null);
  };

  return (
    <>
      <div className="three-col">
        <StatCard center icon="package" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Total products" value={products.length} delta="In catalog" deltaTone="neutral" />
        <StatCard center icon="currency-taka" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Catalog stock value" value={`৳${totalCatalogValue.toLocaleString()}`} delta="Rate × stock" deltaTone="neutral" />
        <StatCard center icon="alert-triangle" iconBg={lowStockCount ? 'var(--danger-bg)' : 'var(--accent-bg)'} iconColor={lowStockCount ? 'var(--danger)' : 'var(--accent)'} label="Out of stock" value={lowStockCount} delta="Products at 0" deltaTone={lowStockCount ? 'down' : 'neutral'} />
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Add new product</span>
          <span className="badge badge-neutral">Catalog service</span>
        </div>
        <div className="form-row-3" style={{ marginBottom: 12 }}>
          <div className="form-group">
            <label className="form-label">Product name</label>
            <input placeholder="e.g. HUMIC (500GM * 20)" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Rate (৳)</label>
            <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} />
          </div>
        </div>
        <div className="form-row" style={{ marginBottom: 12 }}>
          <div className="form-group">
            <label className="form-label">Opening stock</label>
            <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value) || 0)} />
          </div>
        </div>
        {error && <Alert tone="danger">{error}</Alert>}
        <button className="btn btn-primary btn-sm" onClick={handleAdd}>
          <i className="ti ti-plus" aria-hidden="true" /> Add product
        </button>
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Product catalog</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Product</th><th>Unit</th><th>Rate (৳)</th><th>Stock</th><th /></tr>
            </thead>
            <tbody>
              {products.length > 0 ? products.map((p) => (
                <tr key={p.id}>
                  {editingId === p.id ? (
                    <>
                      <td><input value={editDraft.name} onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))} /></td>
                      <td>
                        <select value={editDraft.unit} onChange={(e) => setEditDraft((d) => ({ ...d, unit: e.target.value }))}>
                          {UNITS.map((u) => <option key={u}>{u}</option>)}
                        </select>
                      </td>
                      <td><input type="number" value={editDraft.rate} onChange={(e) => setEditDraft((d) => ({ ...d, rate: Number(e.target.value) || 0 }))} /></td>
                      <td><input type="number" value={editDraft.stock} onChange={(e) => setEditDraft((d) => ({ ...d, stock: Number(e.target.value) || 0 }))} /></td>
                      <td style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-primary btn-sm" onClick={() => saveEdit(p.id)}><i className="ti ti-check" aria-hidden="true" /></button>
                        <button className="btn btn-sm" onClick={() => setEditingId(null)}><i className="ti ti-x" aria-hidden="true" /></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="td-bold">{p.name}</td>
                      <td className="td-muted">{p.unit}</td>
                      <td>৳{p.rate.toLocaleString()}</td>
                      <td style={p.stock <= 0 ? { color: 'var(--danger)', fontWeight: 500 } : undefined}>{p.stock.toLocaleString()}</td>
                      <td style={{ display: 'flex', gap: 4 }}>
                        <button className="btn-ghost btn" style={{ padding: 4 }} aria-label="Edit" onClick={() => startEdit(p)}>
                          <i className="ti ti-pencil" aria-hidden="true" />
                        </button>
                        <button
                          className="btn-ghost btn" style={{ padding: 4, color: 'var(--danger)' }} aria-label="Delete"
                          onClick={() => window.confirm(`Delete "${p.name}"?`) && deleteProduct(p.id)}
                        >
                          <i className="ti ti-trash" aria-hidden="true" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No products yet — add one above, or run the catalog service's <code>seed_products</code> management command.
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
