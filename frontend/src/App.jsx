import { Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Invoice from './pages/Invoice.jsx';
import Ledger from './pages/Ledger.jsx';
import Payment from './pages/Payment.jsx';
import Stock from './pages/Stock.jsx';
import Production from './pages/Production.jsx';
import RawMaterials from './pages/RawMaterials.jsx';
import Returns from './pages/Returns.jsx';
import Reports from './pages/Reports.jsx';
import Products from './pages/Products.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/ledger" element={<Ledger />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/stock" element={<Stock />} />
        <Route path="/production" element={<Production />} />
        <Route path="/raw-materials" element={<RawMaterials />} />
        <Route path="/products" element={<Products />} />
        <Route path="/returns" element={<Returns />} />
        <Route path="/reports" element={<Reports />} />
      </Route>
    </Routes>
  );
}
