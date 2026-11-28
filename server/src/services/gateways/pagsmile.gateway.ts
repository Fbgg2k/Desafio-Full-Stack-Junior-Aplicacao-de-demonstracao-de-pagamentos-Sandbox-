import axios, { AxiosError } from "axios";
import { env } from "../../config/env";
import type {
  PaymentGateway,
  CreatePaymentGatewayInput,
  GatewayPaymentResult,
} from "./payment-gateway.interface";

function normalizeStatus(status: unknown): string {
  const value = String(status ?? "PROCESSING").toUpperCase();
  if (value === "SUCCESS" || value === "APPROVED" || value === "PAID") return "APPROVED";
  if (value === "FAILED" || value === "REFUSED" || value === "DECLINED") return "DECLINED";
  if (value === "CANCELLED" || value === "CANCELED" || value === "EXPIRED") return "CANCELLED";
  if (value === "REFUNDED") return "REFUNDED";
  return "PENDING";
}

function pagsmileMethod(method: string): string {
  if (method === "card") return "CreditCard";
  if (method === "boleto") return "Boleto";
  return "PIX";
}

function timestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export class PagsmileGateway implements PaymentGateway {
  name = "pagsmile";
  private baseUrl = (env.PAGSMILE_BASE_URL || "https://gateway-test.pagsmile.com").replace(/\/$/, "");
  private appId = env.PAGSMILE_APP_ID || "";
  private securityKey = env.PAGSMILE_SECURITY_KEY || "";

  private authHeader() {
    const token = Buffer.from(`${this.appId}:${this.securityKey}`).toString("base64");
    return `Basic ${token}`;
  }

  async createPayment(input: CreatePaymentGatewayInput): Promise<GatewayPaymentResult> {
    try {
      const body = {
        app_id: this.appId,
        timestamp: timestamp(),
        out_trade_no: input.reference,
        method: pagsmileMethod(input.method),
        order_currency: input.currency,
        order_amount: (input.amountInCents / 100).toFixed(2),
        subject: input.description.slice(0, 128),
        content: input.description.slice(0, 255),
        notify_url: "https://example.com/notify",
        buyer_id: "buyer_payflow",
        customer: {
          name: input.customerName,
          email: input.customerEmail,
          phone: "5511987654321",
          identify: { number: "11032341882", type: "CPF" },
        },
        address: {
          zip_code: "38082365",
          state: "Minas Gerais",
          city: "Uberaba",
          street: "Rua Teste",
          street_number: "1",
          neighborhood: "Centro",
        },
        user_ip: "127.0.0.1",
        region: "BRA",
        website_url: "https://example.com",
      };

      const response = await axios.post(`${this.baseUrl}/trade/pay`, body, {
        headers: {
          Authorization: this.authHeader(),
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });

      const data = response.data ?? {};
      if (data.code && data.code !== "10000") {
        throw new Error(`Pagsmile error ${data.code}: ${data.msg || "falha"} (${data.sub_code || ""}: ${data.sub_msg || ""})`);
      }

      return {
        gatewayPaymentId: data.trade_no ? String(data.trade_no) : undefined,
        status: normalizeStatus(data.trade_status),
        simulated: true,
        raw: data,
        paymentData: {
          qrCode: data.qr_code,
          qrCodeUrl: data.qr_code_url,
          qrCodeImg: data.qr_code_img,
          payUrl: data.pay_url,
          barcode: data.barcode,
        },
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      const message =
        (axiosError.response?.data as { msg?: string; sub_msg?: string } | undefined)?.sub_msg ||
        (axiosError.response?.data as { msg?: string } | undefined)?.msg ||
        axiosError.message ||
        "Falha ao comunicar com o gateway";
      throw new Error(`Gateway error${status ? ` (${status})` : ""}: ${message}`);
    }
  }

  async getPayment(gatewayPaymentId: string): Promise<GatewayPaymentResult> {
    // Pagsmile query uses out_trade_no or trade_no. We'll query by trade_no.
    try {
      const body = {
        app_id: this.appId,
        timestamp: timestamp(),
        trade_no: gatewayPaymentId,
      };
      const response = await axios.post(`${this.baseUrl}/trade/query`, body, {
        headers: {
          Authorization: this.authHeader(),
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });
      const data = response.data ?? {};
      if (data.code && data.code !== "10000") {
        throw new Error(`Pagsmile error ${data.code}: ${data.msg || "falha"} (${data.sub_code || ""}: ${data.sub_msg || ""})`);
      }
      return {
        gatewayPaymentId: data.trade_no ? String(data.trade_no) : gatewayPaymentId,
        status: normalizeStatus(data.trade_status),
        simulated: true,
        raw: data,
        paymentData: {
          qrCode: data.qr_code,
          qrCodeUrl: data.qr_code_url,
          qrCodeImg: data.qr_code_img,
          payUrl: data.pay_url,
          barcode: data.barcode,
        },
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      const message =
        (axiosError.response?.data as { msg?: string; sub_msg?: string } | undefined)?.sub_msg ||
        (axiosError.response?.data as { msg?: string } | undefined)?.msg ||
        axiosError.message ||
        "Falha ao consultar o gateway";
      throw new Error(`Gateway error${status ? ` (${status})` : ""}: ${message}`);
    }
  }
}