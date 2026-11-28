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

  if (loading) return <main style={{ padding: 24 }}>Carregando...</main>;
  if (error) return <main style={{ padding: 24, color: "#c53030" }}>{error}</main>;
  if (items.length === 0) return <main style={{ padding: 24 }}>Nenhum pagamento encontrado.</main>;

  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <h2>Histórico de pagamentos</h2>
      {items.map((p) => (
        <PaymentCard key={p.id} payment={p} />
      ))}
    </main>
  );
}