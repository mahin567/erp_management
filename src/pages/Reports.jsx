import { useState } from 'react';
import { StatCard } from '../components/ui.jsx';

const TABS = ['Daily sales', 'Monthly sales', 'Customer due', 'Stock report', 'Production report', 'Profit & loss'];

const territorySales = [
  { territory: 'Gazipur', invoices: 4, gross: '৳28,400', returns: '৳2,000', net: '৳26,400', collected: '৳18,000', outstanding: '৳8,400', tone: 'var(--warning)' },
  { territory: 'Mirpur', invoices: 5, gross: '৳32,800', returns: '৳1,200', net: '৳31,600', collected: '৳28,000', outstanding: '৳3,600', tone: 'var(--success)' },
  { territory: 'Uttara', invoices: 3, gross: '৳15,200', returns: '৳900', net: '৳14,300', collected: '৳12,000', outstanding: '৳2,300', tone: 'var(--success)' },
  { territory: 'Tongi', invoices: 2, gross: '৳7,800', returns: '৳0', net: '৳7,800', collected: '৳4,000', outstanding: '৳3,800', tone: 'var(--warning)' },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState(TABS[0]);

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
        <StatCard label="Total invoiced" value="৳84,200" delta="29 Jun 2026" deltaTone="neutral" />
        <StatCard
          label="Total collected" value="৳62,000"
          delta={<><i className="ti ti-arrow-up" aria-hidden="true" /> 73.6% collection rate</>} deltaTone="up"
        />
        <StatCard label="Invoices issued" value="14" delta="across 9 territories" deltaTone="neutral" />
        <StatCard
          label="Returns today" value="৳4,100"
          delta={<><i className="ti ti-arrow-down" aria-hidden="true" /> 3 return entries</>} deltaTone="down"
        />
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Sales by territory — 29 Jun 2026</span>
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
              {territorySales.map((t) => (
                <tr key={t.territory}>
                  <td>{t.territory}</td>
                  <td>{t.invoices}</td>
                  <td>{t.gross}</td>
                  <td>{t.returns}</td>
                  <td>{t.net}</td>
                  <td>{t.collected}</td>
                  <td style={{ color: t.tone, fontWeight: 500 }}>{t.outstanding}</td>
                </tr>
              ))}
              <tr style={{ background: 'var(--bg-page)', fontWeight: 600 }}>
                <td>Total</td><td>14</td><td>৳84,200</td><td>৳4,100</td><td>৳80,100</td><td>৳62,000</td>
                <td style={{ color: 'var(--danger)' }}>৳18,100</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
