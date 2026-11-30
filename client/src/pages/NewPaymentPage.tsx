import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PaymentForm from "../components/PaymentForm";
import QRCodeDisplay from "../components/QRCodeDisplay";
import type { Payment } from "../services/api";

export default function NewPaymentPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<Payment | null>(null);

  if (result) {
    return (
      <div className="card">
        <h2 className="card-title">Pagamento criado</h2>
        <div className="detail-row">
          <span className="detail-label">ID interno</span>
          <span className="detail-value">{result.id}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">ID externo</span>
          <span className="detail-value">{result.gatewayPaymentId || "—"}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Status</span>
          <span className="detail-value">{result.status}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Valor</span>
          <span className="detail-value">{result.currency} {result.amount.toFixed(2)}</span>
        </div>
        {result.simulated && <div className="alert alert-warning" style={{ marginTop: 12 }}>Resultado simulado; nenhuma transação financeira real foi realizada.</div>}
        <QRCodeDisplay payment={result} />
        <details style={{ marginTop: 16 }}>
          <summary>Resposta técnica (JSON)</summary>
          <pre className="json-block">{JSON.stringify(result.gatewayResponse, null, 2)}</pre>
        </details>
        <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => navigate(`/payments/${result.id}`)}>Ver detalhes</button>
          <button className="btn btn-ghost" onClick={() => setResult(null)}>Novo pagamento</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="card-title">Novo pagamento</h2>
      <p className="card-subtitle">Preencha os dados para iniciar uma transação PIX.</p>
      <PaymentForm onSuccess={setResult} />
    </div>
  );
}