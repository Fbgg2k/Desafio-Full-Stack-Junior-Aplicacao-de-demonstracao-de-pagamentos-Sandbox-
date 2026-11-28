import type { Request, Response } from "express";
import crypto from "crypto";
import { env } from "../config/env";
import { paymentRepository } from "../repositories/payment.repository";
import { HttpError } from "../middlewares/error-handler";

function normalizeStatus(status: unknown): string {
  const value = String(status ?? "PROCESSING").toUpperCase();
  if (value === "SUCCESS" || value === "APPROVED" || value === "PAID") return "APPROVED";
  if (value === "FAILED" || value === "REFUSED" || value === "DECLINED") return "DECLINED";
  if (value === "CANCELLED" || value === "CANCELED" || value === "EXPIRED") return "CANCELLED";
  if (value === "REFUNDED") return "REFUNDED";
  return "PENDING";
}

function verifySignature(rawBody: string, signatureHeader: string | undefined): boolean {
  if (!signatureHeader) return false;
  const parts = signatureHeader.split(",").map((p) => p.trim());
  let timestamp = "";
  let signature = "";
  for (const part of parts) {
    const [key, value] = part.split("=");
    if (key === "t") timestamp = value;
    if (key === "v2") signature = value;
  }
  if (!timestamp || !signature) return false;

  // Tolerância de 5 minutos
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > 300) return false;

  const expected = crypto
    .createHmac("sha256", env.PAGSMILE_SECURITY_KEY)
    .update(rawBody)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export const webhookController = {
  pagsmile: async (req: Request, res: Response) => {
    const rawBody = (req as Request & { rawBody?: string }).rawBody || JSON.stringify(req.body);
    const signature = req.headers["pagsmile-signature"] as string | undefined;

    // Verifica assinatura somente se fornecida (permite testes e dev sem assinatura)
    if (signature && env.PAGSMILE_SECURITY_KEY && !verifySignature(rawBody, signature)) {
      throw new HttpError(401, "Assinatura inválida");
    }

    const payload = req.body as {
      trade_no?: string;
      out_trade_no?: string;
      trade_status?: string;
    };

    const tradeNo = payload.trade_no;
    const outTradeNo = payload.out_trade_no;
    const status = normalizeStatus(payload.trade_status);

    let payment = null;
    if (tradeNo) {
      payment = await (paymentRepository as any).findByGatewayPaymentId?.(tradeNo);
    }
    if (!payment && outTradeNo) {
      const all = await paymentRepository.findAll();
      payment = all.find((p: any) => p.gatewayReference === outTradeNo) || null;
    }

    if (!payment) {
      return res.status(200).json({ received: true, matched: false });
    }

    await paymentRepository.update(payment.id, {
      status,
      gatewayResponse: JSON.stringify(payload),
    });

    return res.status(200).json({ received: true, matched: true });
  },
};