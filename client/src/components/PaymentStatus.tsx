

const labels: Record<string, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  DECLINED: "Recusado",
  FAILED: "Falha",
  CANCELLED: "Cancelado",
  REFUNDED: "Estornado",
};

const colors: Record<string, string> = {
  PENDING: "#b7791f",
  APPROVED: "#2f855a",
  DECLINED: "#c53030",
  FAILED: "#c53030",
  CANCELLED: "#718096",
  REFUNDED: "#2b6cb0",
};

export default function PaymentStatus({ status }: { status: string }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 10px",
        borderRadius: 999,
        color: "#fff",
        background: colors[status] ?? "#718096",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {labels[status] ?? status}
    </span>
  );
}