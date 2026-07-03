import { StatCard } from '../components/ui.jsx';

const receipts = [
  { date: '2026-06-28', material: 'Empty bottles (500ml)', qty: '+14,400 bottles', supplier: 'Plastic Corp BD', cost: '৳28,800', balance: '34,080' },
  { date: '2026-06-20', material: 'Empty bottles (1L)', qty: '+9,600 bottles', supplier: 'Plastic Corp BD', cost: '৳22,080', balance: '19,680' },
  { date: '2026-06-15', material: 'Caps & labels', qty: '+50,000 pcs', supplier: 'Label House', cost: '৳12,500', balance: '58,200' },
];

export default function RawMaterials() {
  return (
    <>
      <div className="three-col">
        <StatCard center icon="bottle" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Total empty bottles" value="34,080" delta="= 142 bosta × 240" deltaTone="neutral" />
        <StatCard center icon="stack" iconBg="var(--accent-bg)" iconColor="var(--accent)" label="Total bosta" value="142" delta="1 bosta = 20 cartons" deltaTone="neutral" />
        <StatCard center icon="package" iconBg="var(--warning-bg)" iconColor="var(--warning)" label="Estimated capacity" value="1,420" valueColor="var(--warning)" delta="cartons possible" deltaTone="neutral" />
      </div>

      <div className="card">
        <div className="sec-head" style={{ marginBottom: 12 }}>
          <span className="card-title">Raw material purchase / receipt entry</span>
          <button className="btn btn-primary btn-sm"><i className="ti ti-plus" aria-hidden="true" /> Add stock received</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Material</th><th>Qty received</th><th>Supplier</th><th>Cost (৳)</th><th>Balance after</th></tr>
            </thead>
            <tbody>
              {receipts.map((r, i) => (
                <tr key={i}>
                  <td className="td-muted">{r.date}</td>
                  <td>{r.material}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 500 }}>{r.qty}</td>
                  <td>{r.supplier}</td>
                  <td>{r.cost}</td>
                  <td>{r.balance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
