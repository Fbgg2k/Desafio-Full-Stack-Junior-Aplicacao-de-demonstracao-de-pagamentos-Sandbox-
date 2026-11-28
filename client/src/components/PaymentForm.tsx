import { useState } from "react";
import { createPayment } from "../services/api";
import type { Payment } from "../services/api";

export default function PaymentForm({ onSuccess }: { onSuccess: (p: Payment) => void }) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("pix");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const value = Number(amount.replace(",", "."));
    if (!customerName || !customerEmail || !description || !value || value <= 0) {
      setError("Preencha todos os campos corretamente.");
      return;
    }
    setLoading(true);
    try {
      const payment = await createPayment({
        customerName,
        customerEmail,
        description,
        amount: value,
        method,
      });
      onSuccess(payment);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, maxWidth: 480 }}>
      <label>
        Nome do cliente
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
      </label>
      <label>
        E-mail
        <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required />
      </label>
      <label>
        Descrição do pedido
        <input value={description} onChange={(e) => setDescription(e.target.value)} required />
      </label>
      <label>
        Valor (R$)
        <input value={amount} onChange={(e) => setAmount(e.target.value)} required />
      </label>
      <label>
        Método de pagamento
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="pix">Pix</option>
          <option value="card">Cartão</option>
          <option value="boleto">Boleto</option>
        </select>
      </label>
      {error && <p style={{ color: "#c53030", fontWeight: 500 }}>{error}</p>}
      <button
        type="submit"
        disabled={loading}
        style={{
          background: loading ? "#a0aec0" : "#2b6cb0",
          color: "#fff",
          border: "none",
          padding: "10px 16px",
          borderRadius: 6,
          cursor: loading ? "not-allowed" : "pointer",
          fontWeight: 600,
        }}
      >
        {loading ? "Processando pagamento..." : "Criar pagamento"}
      </button>
    </form>
  );
}