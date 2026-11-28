import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPayment, refreshPayment } from "../services/api";
import type { Payment } from "../services/api";
import PaymentStatus from "../components/PaymentStatus";
import QRCodeDisplay from "../components/QRCodeDisplay";

export default function PaymentDetailsPage() {
  const { id } = useParams();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setPayment(await getPayment(id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleRefresh = async () => {
    if (!id) return;
    setRefreshing(true);
    setError(null);
    try {
      setPayment(await refreshPayment(id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) return <main style={{ padding: 24 }}>Carregando...</main>;
  if (error) return <main style={{ padding: 24, color: "#c53030" }}>{error}</main>;
  if (!payment) return <main style={{ padding: 24 }}>Não encontrado.</main>;

  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <h2>Detalhes do pagamento</h2>
      <p><strong>ID interno:</strong> {payment.id}</p>
      <p><strong>ID externo:</strong> {payment.gatewayPaymentId || "—"}</p>
      <p><strong>Gateway:</strong> {payment.gateway}</p>
      <p><strong>Cliente:</strong> {payment.customerName} ({payment.customerEmail})</p>
      <p><strong>Descrição:</strong> {payment.description}</p>
      <p><strong>Valor:</strong> {payment.currency} {payment.amount.toFixed(2)}</p>
      <p><strong>Método:</strong> {payment.method}</p>
      <p><strong>Status:</strong> <PaymentStatus status={payment.status} /></p>
      <p><strong>Criado em:</strong> {new Date(payment.createdAt).toLocaleString("pt-BR")}</p>
      {payment.simulated && <p style={{ color: "#b7791f" }}>Resultado simulado (Sandbox).</p>}
      <QRCodeDisplay payment={payment} />
      {payment.gatewayResponse && (
        <pre style={{ background: "#f7fafc", padding: 12, overflow: "auto" }}>
          {JSON.stringify(payment.gatewayResponse, null, 2)}
        </pre>
      )}
      <button onClick={handleRefresh} disabled={refreshing}>
        {refreshing ? "Consultando..." : "Atualizar status"}
      </button>
    </main>
  );
}