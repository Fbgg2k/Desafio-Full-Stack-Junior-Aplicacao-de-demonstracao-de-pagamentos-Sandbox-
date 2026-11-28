export interface CreatePaymentGatewayInput {
  customerName: string;
  customerEmail: string;
  description: string;
  amountInCents: number;
  currency: string;
  method: string;
  reference: string;
}

export interface GatewayPaymentResult {
  gatewayPaymentId?: string;
  status: string;
  simulated: boolean;
  raw: unknown;
  paymentData?: unknown;
}

export interface PaymentGateway {
  name: string;
  createPayment(input: CreatePaymentGatewayInput): Promise<GatewayPaymentResult>;
  getPayment?(gatewayPaymentId: string): Promise<GatewayPaymentResult>;
}