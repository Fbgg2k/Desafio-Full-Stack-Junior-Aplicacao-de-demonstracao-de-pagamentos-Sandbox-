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
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nome do cliente</label>
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required placeholder="Ex: João Silva" />
      </div>
      <div className="form-group">
        <label>E-mail</label>
        <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required placeholder="joao@email.com" />
      </div>
      <div className="form-group">
        <label>Descrição do pedido</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Ex: Pedido de demonstração" />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Valor (R$)</label>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} required placeholder="49.90" />
        </div>
        <div className="form-group">
          <label>Método de pagamento</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="pix">Pix</option>
            <option value="card">Cartão</option>
            <option value="boleto">Boleto</option>
          </select>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: "8px 20px", fontSize: 14 }}>
        {loading && <span className="spinner" />}
        {loading ? "Processando..." : "Criar pagamento"}
      </button>
    </form>
  );
}