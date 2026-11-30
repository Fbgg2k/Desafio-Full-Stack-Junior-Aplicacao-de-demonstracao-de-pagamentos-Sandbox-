import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="hero">
      <h1>PayFlow Demo</h1>
      <p>
        Simule pagamentos PIX e acompanhe o histórico localmente, sem configurar um gateway externo.
      </p>
      <div className="sandbox-banner">
        ⚠️ Demonstração local — nenhuma transação financeira real é realizada.
      </div>
      <div className="action-cards">
        <Link to="/payments/new" style={{ textDecoration: "none" }}>
          <div className="action-card">
            <h3>💳 Novo pagamento</h3>
            <p>Inicie uma transação PIX em segundos.</p>
          </div>
        </Link>
        <Link to="/payments" style={{ textDecoration: "none" }}>
          <div className="action-card">
            <h3>📋 Histórico</h3>
            <p>Consulte todas as transações realizadas.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}