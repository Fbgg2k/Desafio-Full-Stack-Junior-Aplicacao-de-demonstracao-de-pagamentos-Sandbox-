import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

  if (loading) return <div className="card"><p>Carregando...</p></div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!payment) return <div className="card"><p>Não encontrado.</p></div>;

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h2 className="card-title" style={{ margin: 0 }}>Detalhes do pagamento</h2>
        <PaymentStatus status={payment.status} />
      </div>
      <div className="detail-row">
        <span className="detail-label">ID interno</span>
        <span className="detail-value">{payment.id}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">ID externo</span>
        <span className="detail-value">{payment.gatewayPaymentId || "—"}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Gateway</span>
        <span className="detail-value">{payment.gateway}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Cliente</span>
        <span className="detail-value">{payment.customerName} ({payment.customerEmail})</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Descrição</span>
        <span className="detail-value">{payment.description}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Valor</span>
        <span className="detail-value">{payment.currency} {payment.amount.toFixed(2)}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Método</span>
        <span className="detail-value">{payment.method}</span>
      </div>
      <div className="detail-row">
        <span className="detail-label">Criado em</span>
        <span className="detail-value">{new Date(payment.createdAt).toLocaleString("pt-BR")}</span>
      </div>
      {payment.simulated && <div className="alert alert-warning" style={{ marginTop: 12 }}>Resultado simulado; nenhuma transação financeira real foi realizada.</div>}
      <QRCodeDisplay payment={payment} />
      {payment.gatewayResponse && (
        <details style={{ marginTop: 16 }}>
          <summary>Resposta técnica (JSON)</summary>
          <pre className="json-block">{JSON.stringify(payment.gatewayResponse, null, 2)}</pre>
        </details>
      )}
      <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={handleRefresh} disabled={refreshing}>
          {refreshing && <span className="spinner" />}
          {refreshing ? "Consultando..." : "Atualizar status"}
        </button>
        <Link to="/payments" className="btn btn-ghost">← Voltar ao histórico</Link>
      </div>
    </div>
  );
}