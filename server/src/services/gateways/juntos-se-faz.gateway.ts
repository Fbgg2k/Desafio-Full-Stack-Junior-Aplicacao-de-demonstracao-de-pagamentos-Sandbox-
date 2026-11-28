import axios, { AxiosError } from "axios";
import { env } from "../../config/env";
import type {
  PaymentGateway,
  CreatePaymentGatewayInput,
  GatewayPaymentResult,
} from "./payment-gateway.interface";

function normalizeStatus(status: unknown): string {
  const value = String(status ?? "pending").toLowerCase();
  if (value === "approved") return "APPROVED";
  if (value === "declined") return "DECLINED";
  if (value === "failed") return "FAILED";
  if (value === "cancelled" || value === "canceled") return "CANCELLED";
  if (value === "refunded") return "REFUNDED";
  return "PENDING";
}

export class JuntosSeFazGateway implements PaymentGateway {
  name = "juntos-se-faz";
  private baseUrl = env.JUNTOS_SE_FAZ_BASE_URL.replace(/\/$/, "");
  private token = env.JUNTOS_SE_FAZ_TOKEN;

  private headers() {
    return {
      Authorization: `Bearer ${this.token}`,
      "Content-Type": "application/json",
    };
  }

  async createPayment(input: CreatePaymentGatewayInput): Promise<GatewayPaymentResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/payments`,
        {
          amount: input.amountInCents / 100,
          currency: input.currency,
          reference: input.reference,
          method: input.method,
          name: input.customerName,
          email: input.customerEmail,
          description: input.description,
        },
        { headers: this.headers(), timeout: 10000 },
      );

      const data = response.data ?? {};
      return {
        gatewayPaymentId: data.id ? String(data.id) : undefined,
        status: normalizeStatus(data.status),
        simulated: data.simulated === true || data.environment === "staging",
        raw: data,
        paymentData: data.pix_code ? { pixCode: data.pix_code } : undefined,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      const message =
        (axiosError.response?.data as { error?: string } | undefined)?.error ??
        axiosError.message ??
        "Falha ao comunicar com o gateway";
      throw new Error(`Gateway error${status ? ` (${status})` : ""}: ${message}`);
    }
  }

  async getPayment(gatewayPaymentId: string): Promise<GatewayPaymentResult> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/payments/${encodeURIComponent(gatewayPaymentId)}`,
        { headers: this.headers(), timeout: 10000 },
      );
      const data = response.data ?? {};
      return {
        gatewayPaymentId: data.id ? String(data.id) : gatewayPaymentId,
        status: normalizeStatus(data.status),
        simulated: data.simulated === true || data.environment === "staging",
        raw: data,
        paymentData: data.pix_code ? { pixCode: data.pix_code } : undefined,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      const message =
        (axiosError.response?.data as { error?: string } | undefined)?.error ??
        axiosError.message ??
        "Falha ao consultar o gateway";
      throw new Error(`Gateway error${status ? ` (${status})` : ""}: ${message}`);
    }
  }
}