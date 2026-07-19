import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { StatCard } from '../components/ui.jsx';

const TABS = ['Daily sales', 'Monthly sales', 'Customer due', 'Stock report', 'Production report', 'Profit & loss'];

export default function Reports() {
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const { state, territorySales } = useData();

  const totalInvoiced = state.invoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalCollected = state.payments.reduce((sum, pay) => sum + pay.amount, 0);
  const invoicesIssued = state.invoices.length;
  const returnsValue = state.returns.reduce((sum, ret) => sum + (ret.valueAmount || 0), 0);

  return (
    <>
      <div className="pill-row">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`pill${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="stats-grid">
        <StatCard label="Total invoiced" value={`৳${totalInvoiced.toLocaleString()}`} delta="Live total" deltaTone="neutral" />
        <StatCard
          label="Total collected" value={`৳${totalCollected.toLocaleString()}`}
          delta={<><i className="ti ti-arrow-up" aria-hidden="true" /> {invoicesIssued ? `${((totalCollected / totalInvoiced) * 100).toFixed(1)}% collection rate` : 'No payments yet'}</>} deltaTone="up"
        />
        <StatCard label="Invoices issued" value={invoicesIssued.toString()} delta="Across customers" deltaTone="neutral" />
        <StatCard
          label="Returns today" value={`৳${returnsValue.toLocaleString()}`}
          delta={<><i className="ti ti-arrow-down" aria-hidden="true" /> {state.returns.length} return entries</>} deltaTone="down"
        />
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Sales by territory — live data</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-sm"><i className="ti ti-download" aria-hidden="true" /> Export CSV</button>
            <button className="btn btn-sm"><i className="ti ti-printer" aria-hidden="true" /> Print</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Territory</th><th>Invoices</th><th>Gross sales</th><th>Returns</th><th>Net sales</th><th>Collected</th><th>Outstanding</th></tr>
            </thead>
            <tbody>
              {territorySales.length > 0 ? territorySales.map((t) => (
                <tr key={t.territory}>
                  <td>{t.territory}</td>
                  <td>{t.invoices}</td>
                  <td>{t.gross}</td>
                  <td>{t.returns}</td>
                  <td>{t.net}</td>
                  <td>{t.collected}</td>
                  <td style={{ color: t.tone, fontWeight: 500 }}>{t.outstanding}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No territory sales data yet.
                  </td>
                </tr>
              )}
              <tr style={{ background: 'var(--bg-page)', fontWeight: 600 }}>
                <td>Total</td>
                <td>{state.invoices.length}</td>
                <td>{`৳${totalInvoiced.toLocaleString()}`}</td>
                <td>{`৳${returnsValue.toLocaleString()}`}</td>
                <td>{`৳${Math.max(0, totalInvoiced - returnsValue).toLocaleString()}`}</td>
                <td>{`৳${totalCollected.toLocaleString()}`}</td>
                <td style={{ color: 'var(--danger)' }}>{`৳${Math.max(0, totalInvoiced - totalCollected).toLocaleString()}`}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
