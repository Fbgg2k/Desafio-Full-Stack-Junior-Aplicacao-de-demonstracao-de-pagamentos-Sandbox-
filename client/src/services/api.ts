const API_URL = (import.meta.env.VITE_API_URL as string) || "http://localhost:3001/api";

export interface Payment {
  id: string;
  gateway: string;
  gatewayPaymentId?: string | null;
  customerName: string;
  customerEmail: string;
  description: string;
  amount: number;
  amountInCents: number;
  currency: string;
  method: string;
  status: string;
  simulated: boolean;
  gatewayResponse: any;
  createdAt: string;
  updatedAt: string;
}

export async function createPayment(payload: {
  customerName: string;
  customerEmail: string;
  description: string;
  amount: number;
  method: string;
}) {
  const res = await fetch(`${API_URL}/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Erro ${res.status}`);
  }
  return res.json() as Promise<Payment>;
}

export async function listPayments() {
  const res = await fetch(`${API_URL}/payments`);
  if (!res.ok) throw new Error("Falha ao carregar histórico");
  return res.json() as Promise<Payment[]>;
}

export async function getPayment(id: string) {
  const res = await fetch(`${API_URL}/payments/${id}`);
  if (!res.ok) throw new Error("Pagamento não encontrado");
  return res.json() as Promise<Payment>;
}

export async function refreshPayment(id: string) {
  const res = await fetch(`${API_URL}/payments/${id}/refresh`, { method: "POST" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Erro ${res.status}`);
  }
  return res.json() as Promise<Payment>;
}

export async function healthCheck() {
  const res = await fetch(`${API_URL}/health`);
  return res.ok;
}