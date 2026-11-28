const labels: Record<string, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  DECLINED: "Recusado",
  FAILED: "Falha",
  CANCELLED: "Cancelado",
  REFUNDED: "Estornado",
};

const badgeClass: Record<string, string> = {
  PENDING: "badge badge-pending",
  APPROVED: "badge badge-approved",
  DECLINED: "badge badge-declined",
  FAILED: "badge badge-failed",
  CANCELLED: "badge badge-cancelled",
  REFUNDED: "badge badge-refunded",
};

export default function PaymentStatus({ status }: { status: string }) {
  return (
    <span className={badgeClass[status] ?? "badge"} style={{ animation: status === "PENDING" ? "pulse 1.5s ease-in-out infinite" : "none" }}>
      {labels[status] ?? status}
    </span>
  );
}