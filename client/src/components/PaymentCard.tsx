import { Link } from "react-router-dom";
import type { Payment } from "../services/api";
import PaymentStatus from "./PaymentStatus";

export default function PaymentCard({ payment }: { payment: Payment }) {
  return (
    <div className="payment-card">
      <div className="payment-card-header">
        <p className="payment-card-title">{payment.description}</p>
        <PaymentStatus status={payment.status} />
      </div>
      <p className="payment-card-meta">
        {payment.customerName} — {payment.customerEmail}
      </p>
      <p className="payment-card-amount">
        {payment.currency} {payment.amount.toFixed(2)}
      </p>
      <p className="payment-card-meta">
        {new Date(payment.createdAt).toLocaleString("pt-BR")}
      </p>
      <Link to={`/payments/${payment.id}`} className="btn btn-secondary" style={{ display: "inline-block", marginTop: 8 }}>
        Ver detalhes →
      </Link>
    </div>
  );
}