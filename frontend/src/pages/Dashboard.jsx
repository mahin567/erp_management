import { useNavigate } from 'react-router-dom';
import { StatCard, Badge, ProgressRow } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

export default function Dashboard() {
  const navigate = useNavigate();
  const { recentInvoices, stockLevels, stockCards, topCustomers, totalSales, totalOutstanding, finishedStock, productionToday, getInvoicePdfUrl } = useData();

  return (
    <>
      <div className="stats-grid">
        <StatCard
          icon="trending-up" iconBg="var(--accent-bg)" iconColor="var(--accent)"
          label="Today's sales" value={totalSales ? `৳${totalSales.toLocaleString()}` : '৳0'}
          delta={<><i className="ti ti-arrow-up" aria-hidden="true" /> Live total</>} deltaTone="up"
        />
        <StatCard
          icon="alert-circle" iconBg="var(--danger-bg)" iconColor="var(--danger)"
          label="Total outstanding" value={totalOutstanding ? `৳${totalOutstanding.toLocaleString()}` : '৳0'}
          delta={<><i className="ti ti-users" aria-hidden="true" /> Live balance</>} deltaTone="down"
        />
        <StatCard
          icon="package" iconBg="var(--success-bg)" iconColor="var(--success)"
          label="Finished stock" value={finishedStock.toLocaleString()}
          delta={<><i className="ti ti-box" aria-hidden="true" /> Live inventory</>} deltaTone="neutral"
        />
        <StatCard
          icon="building-factory" iconBg="var(--warning-bg)" iconColor="var(--warning)"
          label="Production today" value={productionToday.toLocaleString()}
          delta={<><i className="ti ti-box" aria-hidden="true" /> Live count</>} deltaTone="neutral"
        />
      </div>

      <div className="two-col">
        <div className="card">
          <div className="sec-head">
            <span className="card-title">Recent invoices</span>
            <Badge tone="accent" icon="file-invoice">Live view</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Customer</th><th>Amount</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {recentInvoices.length > 0 ? recentInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="td-accent">{inv.id}</td>
                    <td>{inv.customerName}</td>
                    <td>{`৳${inv.total.toLocaleString()}`}</td>
                    <td><Badge tone="success">{inv.status}</Badge></td>
                    <td>
                      {inv.dbId && (
                        <a href={getInvoicePdfUrl(inv.dbId)} target="_blank" rel="noreferrer" className="btn-ghost btn" style={{ padding: 4 }} aria-label="Download PDF">
                          <i className="ti ti-file-type-pdf" aria-hidden="true" />
                        </a>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                      No invoices yet. Create one from the sidebar or topbar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="sec-head">
            <span className="card-title">Stock levels</span>
            <button className="btn btn-sm btn-ghost" onClick={() => navigate('/stock')}>
              View all <i className="ti ti-arrow-right" aria-hidden="true" />
            </button>
          </div>
          {stockLevels.map((s) => (
            <ProgressRow key={s.label} label={s.label} value={s.value} percent={s.percent} fill={s.fill} valueColor={s.color} />
          ))}
          <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--accent)' }} />OK
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: '#D97706' }} />Low
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: 'var(--danger)' }} />Critical
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="sec-head">
          <span className="card-title">Top customers by outstanding balance</span>
          <button className="btn btn-sm btn-ghost" onClick={() => navigate('/ledger')}>
            Customer ledger <i className="ti ti-external-link" aria-hidden="true" />
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Code</th><th>Customer</th><th>Territory</th><th>Invoiced</th><th>Paid</th><th>Balance due</th><th>Status</th></tr>
            </thead>
            <tbody>
              {topCustomers.length > 0 ? topCustomers.map((c) => (
                <tr key={c.code}>
                  <td className="td-muted">{c.code}</td>
                  <td className="td-bold">{c.name}</td>
                  <td>{c.territory}</td>
                  <td>{c.invoiced}</td>
                  <td>{c.paid}</td>
                  <td style={{ color: `var(--${c.tone === 'success' ? 'success' : c.tone})`, fontWeight: 600 }}>{c.due}</td>
                  <td><Badge tone={c.tone}>{c.status}</Badge></td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
                    No customer activity yet.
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
