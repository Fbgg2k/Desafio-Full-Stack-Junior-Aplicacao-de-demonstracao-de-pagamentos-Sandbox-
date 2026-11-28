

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
  const isPending = status === "PENDING";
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
        animation: isPending ? "pulse 1.5s ease-in-out infinite" : "none",
      }}
    >
      {labels[status] ?? status}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </span>
  );
}