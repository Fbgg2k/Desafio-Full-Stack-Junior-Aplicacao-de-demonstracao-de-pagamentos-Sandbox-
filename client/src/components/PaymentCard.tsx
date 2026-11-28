import { Link } from "react-router-dom";
import type { Payment } from "../services/api";
import PaymentStatus from "./PaymentStatus";

export default function PaymentCard({ payment }: { payment: Payment }) {
  return (
    <article
      style={{
        border: "1px solid #e2e8f0",
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
        background: "#fff",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>{payment.description}</strong>
        <PaymentStatus status={payment.status} />
      </div>
      <p style={{ margin: "8px 0", color: "#4a5568" }}>
        {payment.customerName} — {payment.customerEmail}
      </p>
      <p style={{ margin: "4px 0" }}>
        <strong>Valor:</strong> {payment.currency} {payment.amount.toFixed(2)}
      </p>
      <p style={{ margin: "4px 0", fontSize: 12, color: "#718096" }}>
        {new Date(payment.createdAt).toLocaleString("pt-BR")}
      </p>
      <Link to={`/payments/${payment.id}`}>Ver detalhes</Link>
    </article>
  );
}