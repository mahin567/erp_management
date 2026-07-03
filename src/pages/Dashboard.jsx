import { useNavigate } from 'react-router-dom';
import { StatCard, Badge, ProgressRow } from '../components/ui.jsx';

const recentInvoices = [
  { id: '#INV-0841', customer: 'Rahim Trading', amount: '৳12,400', status: 'Confirmed', tone: 'success' },
  { id: '#INV-0840', customer: 'Karim Stores', amount: '৳8,200', status: 'Confirmed', tone: 'success' },
  { id: '#INV-0839', customer: 'Dhaka Agro', amount: '৳21,600', status: 'Pending', tone: 'warning' },
  { id: '#INV-0838', customer: 'Mirpur Depot', amount: '৳6,800', status: 'Confirmed', tone: 'success' },
  { id: '#INV-0837', customer: 'S.K. Enterprise', amount: '৳15,200', status: 'Confirmed', tone: 'success' },
];

const stockLevels = [
  { label: '500ml Carton', value: '1,440', percent: 72, fill: 'fill-ok' },
  { label: '1L Carton', value: '820', percent: 55, fill: 'fill-ok' },
  { label: '2L Carton', value: '310', percent: 30, fill: 'fill-warn', color: 'var(--warning)' },
  { label: '5 Gallon Jar', value: '270', percent: 18, fill: 'fill-danger', color: 'var(--danger)' },
  { label: 'Empty Bosta', value: '142', percent: 60, fill: 'fill-ok' },
];

const topCustomers = [
  { code: 'C-0041', name: 'Rahim Trading Co.', territory: 'Gazipur', invoiced: '৳88,000', paid: '৳71,000', due: '৳17,000', status: 'Overdue', tone: 'danger' },
  { code: 'C-0019', name: 'Karim Stores', territory: 'Mirpur', invoiced: '৳1,20,400', paid: '৳1,08,000', due: '৳12,400', status: 'Due', tone: 'warning' },
  { code: 'C-0052', name: 'Dhaka Agro Supply', territory: 'Uttara', invoiced: '৳64,000', paid: '৳55,200', due: '৳8,800', status: 'Due', tone: 'warning' },
  { code: 'C-0007', name: 'Mirpur Depot Ltd', territory: 'Mirpur', invoiced: '৳2,10,000', paid: '৳2,07,400', due: '৳2,600', status: 'Current', tone: 'success' },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <>
      <div className="stats-grid">
        <StatCard
          icon="trending-up" iconBg="var(--accent-bg)" iconColor="var(--accent)"
          label="Today's sales" value="৳84,200"
          delta={<><i className="ti ti-arrow-up" aria-hidden="true" /> +12% vs yesterday</>} deltaTone="up"
        />
        <StatCard
          icon="alert-circle" iconBg="var(--danger-bg)" iconColor="var(--danger)"
          label="Total outstanding" value="৳3,42,500"
          delta={<><i className="ti ti-users" aria-hidden="true" /> 18 customers overdue</>} deltaTone="down"
        />
        <StatCard
          icon="package" iconBg="var(--success-bg)" iconColor="var(--success)"
          label="Finished stock" value="2,840"
          delta={<><i className="ti ti-box" aria-hidden="true" /> cartons available</>} deltaTone="neutral"
        />
        <StatCard
          icon="building-factory" iconBg="var(--warning-bg)" iconColor="var(--warning)"
          label="Production today" value="480"
          delta={<><i className="ti ti-box" aria-hidden="true" /> cartons produced</>} deltaTone="neutral"
        />
      </div>

      <div className="two-col">
        <div className="card">
          <div className="sec-head">
            <span className="card-title">Recent invoices</span>
            <Badge tone="accent" icon="file-invoice">Today: 14</Badge>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Customer</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="td-accent">{inv.id}</td>
                    <td>{inv.customer}</td>
                    <td>{inv.amount}</td>
                    <td><Badge tone={inv.tone}>{inv.status}</Badge></td>
                  </tr>
                ))}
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
              {topCustomers.map((c) => (
                <tr key={c.code}>
                  <td className="td-muted">{c.code}</td>
                  <td className="td-bold">{c.name}</td>
                  <td>{c.territory}</td>
                  <td>{c.invoiced}</td>
                  <td>{c.paid}</td>
                  <td style={{ color: `var(--${c.tone === 'success' ? 'success' : c.tone})`, fontWeight: 600 }}>{c.due}</td>
                  <td><Badge tone={c.tone}>{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
