import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PaymentForm from "../components/PaymentForm";
import type { Payment } from "../services/api";

export default function NewPaymentPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<Payment | null>(null);

  if (result) {
    return (
      <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
        <h2>Pagamento criado</h2>
        <p>ID interno: {result.id}</p>
        <p>Status: {result.status}</p>
        {result.gatewayPaymentId && <p>ID externo: {result.gatewayPaymentId}</p>}
        {result.simulated && <p style={{ color: "#b7791f" }}>Resultado simulado (Sandbox).</p>}
        {result.gatewayResponse?.pix_code || result.gatewayResponse?.pixCode ? (
          <pre style={{ background: "#f7fafc", padding: 12, overflow: "auto" }}>
            {JSON.stringify(result.gatewayResponse, null, 2)}
          </pre>
        ) : null}
        <button onClick={() => navigate(`/payments/${result.id}`)}>Ver detalhes</button>
      </main>
    );
  }

  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <h2>Novo pagamento</h2>
      <PaymentForm onSuccess={setResult} />
    </main>
  );
}