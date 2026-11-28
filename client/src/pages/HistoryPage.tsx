import { useEffect, useState } from "react";
import { listPayments } from "../services/api";
import type { Payment } from "../services/api";
import PaymentCard from "../components/PaymentCard";

export default function HistoryPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setItems(await listPayments());
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="card"><p>Carregando...</p></div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h3>Nenhum pagamento encontrado</h3>
        <p>Crie seu primeiro pagamento para vê-lo aqui.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="card-title" style={{ marginBottom: 16 }}>Histórico de pagamentos</h2>
      {items.map((p) => (
        <PaymentCard key={p.id} payment={p} />
      ))}
    </div>
  );
}