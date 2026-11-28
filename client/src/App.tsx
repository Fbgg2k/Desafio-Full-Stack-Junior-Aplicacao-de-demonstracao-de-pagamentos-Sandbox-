import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import HomePage from "./pages/HomePage";
import NewPaymentPage from "./pages/NewPaymentPage";
import PaymentDetailsPage from "./pages/PaymentDetailsPage";
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <header className="app-header">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <span className="brand">PayFlow Demo</span>
            <nav>
              <Link to="/">Início</Link>
              <Link to="/payments/new">Novo pagamento</Link>
              <Link to="/payments">Histórico</Link>
            </nav>
          </div>
        </header>
        <main className="app-main">
          <div className="container">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/payments/new" element={<NewPaymentPage />} />
              <Route path="/payments/:id" element={<PaymentDetailsPage />} />
              <Route path="/payments" element={<HistoryPage />} />
            </Routes>
          </div>
        </main>
        <footer className="app-footer">
          PayFlow Demo — Ambiente de testes (Sandbox). Nenhuma transação financeira real é realizada.
        </footer>
      </div>
    </BrowserRouter>
  );
}