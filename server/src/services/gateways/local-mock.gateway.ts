import { randomUUID } from "crypto";
import type {
  CreatePaymentGatewayInput,
  PaymentGateway,
} from "./payment-gateway.interface";

export class LocalMockGateway implements PaymentGateway {
  readonly name = "local-mock";

  async createPayment(input: CreatePaymentGatewayInput) {
    const gatewayPaymentId = `mock_${randomUUID()}`;

    return {
      gatewayPaymentId,
      status: "PENDING",
      simulated: true,
      raw: {
        gateway: this.name,
        trade_no: gatewayPaymentId,
        trade_status: "PROCESSING",
        amount_in_cents: input.amountInCents,
        method: input.method,
        message: "Simulação local; nenhuma chamada externa ou movimentação financeira.",
      },
    };
  }

  async getPayment(gatewayPaymentId: string) {
    return {
      gatewayPaymentId,
      status: "APPROVED",
      simulated: true,
      raw: {
        gateway: this.name,
        trade_no: gatewayPaymentId,
        trade_status: "SUCCESS",
        message: "Pagamento aprovado apenas para fins de demonstração local.",
      },
    };
  }
}
