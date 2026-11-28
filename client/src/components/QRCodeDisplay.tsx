import type { Payment } from "../services/api";

export default function QRCodeDisplay({ payment }: { payment: Payment }) {
  const data = payment.gatewayResponse;
  const qrImg = data?.qr_code_img as string | undefined;
  const qrUrl = data?.qr_code_url as string | undefined;
  const qrCode = data?.qr_code as string | undefined;
  const payUrl = data?.pay_url as string | undefined;

  if (!qrImg && !qrUrl && !qrCode) return null;

  return (
    <div className="qr-container">
      <h3 style={{ marginTop: 0, marginBottom: 12 }}>Pagamento PIX</h3>
      {qrImg ? (
        <img src={qrImg} alt="QR Code PIX" style={{ width: 220, height: 220 }} />
      ) : qrUrl ? (
        <img src={qrUrl} alt="QR Code PIX" style={{ width: 220, height: 220 }} />
      ) : null}
      {qrCode && (
        <details style={{ marginTop: 12, textAlign: "left" }}>
          <summary>Código PIX (copiar)</summary>
          <textarea
            readOnly
            value={qrCode}
            style={{ width: "100%", marginTop: 8, fontSize: 12, fontFamily: "monospace" }}
            rows={4}
          />
        </details>
      )}
      {payUrl && (
        <p style={{ marginTop: 12 }}>
          <a href={payUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            Abrir página de pagamento
          </a>
        </p>
      )}
      <p style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 12 }}>
        QR Code expira em 2 horas. Ambiente de testes.
      </p>
    </div>
  );
}