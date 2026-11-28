import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <h1>PayFlow Demo</h1>
      <p>Plataforma de demonstração de pagamentos em ambiente Sandbox.</p>
      <p style={{ color: "#b7791f", fontWeight: 600 }}>
        Ambiente de testes — nenhuma transação financeira real é realizada.
      </p>
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Link to="/payments/new">
          <button>Iniciar pagamento</button>
        </Link>
        <Link to="/payments">
          <button>Ver histórico</button>
        </Link>
      </div>
    </main>
  );
}