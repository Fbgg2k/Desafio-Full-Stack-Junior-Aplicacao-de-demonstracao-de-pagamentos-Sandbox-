import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import HomePage from "./pages/HomePage";
import NewPaymentPage from "./pages/NewPaymentPage";
import PaymentDetailsPage from "./pages/PaymentDetailsPage";
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: 12, borderBottom: "1px solid #e2e8f0", display: "flex", gap: 12 }}>
        <Link to="/">Início</Link>
        <Link to="/payments/new">Novo pagamento</Link>
        <Link to="/payments">Histórico</Link>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/payments/new" element={<NewPaymentPage />} />
        <Route path="/payments/:id" element={<PaymentDetailsPage />} />
        <Route path="/payments" element={<HistoryPage />} />
      </Routes>
    </BrowserRouter>
  );
}