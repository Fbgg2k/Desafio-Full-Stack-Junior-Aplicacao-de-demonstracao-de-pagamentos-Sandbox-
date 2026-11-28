import { randomUUID } from "crypto";
import { createGateway } from "./gateways/gateway.factory";
import { paymentRepository } from "../repositories/payment.repository";
import { HttpError } from "../middlewares/error-handler";
import type { CreatePaymentInput } from "../schemas/payment.schema";

const gateway = createGateway();

function toApi(payment: any) {
  return {
    id: payment.id,
    gateway: payment.gateway,
    gatewayPaymentId: payment.gatewayPaymentId,
    customerName: payment.customerName,
    customerEmail: payment.customerEmail,
    description: payment.description,
    amount: payment.amountInCents / 100,
    amountInCents: payment.amountInCents,
    currency: payment.currency,
    method: payment.method,
    status: payment.status,
    simulated: payment.simulated,
    gatewayResponse: payment.gatewayResponse ? safeParse(payment.gatewayResponse) : null,
    createdAt: payment.createdAt,
    updatedAt: payment.updatedAt,
  };
}

function safeParse(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export const paymentService = {
  async create(input: CreatePaymentInput) {
    const amountInCents = Math.round(input.amount * 100);
    if (amountInCents <= 0) throw new HttpError(400, "Valor inválido");

    const reference = `payflow_${randomUUID()}`;

    const record = await paymentRepository.create({
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      description: input.description,
      amountInCents,
      currency: "BRL",
      method: input.method,
      status: "PENDING",
      gateway: gateway.name,
      gatewayReference: reference,
      simulated: false,
    });

    try {
      const result = await gateway.createPayment({
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        description: input.description,
        amountInCents,
        currency: "BRL",
        method: input.method,
        reference,
      });

      const updated = await paymentRepository.update(record.id, {
        status: result.status,
        gatewayPaymentId: result.gatewayPaymentId,
        gatewayResponse: JSON.stringify(result.raw),
        simulated: result.simulated,
      });

      return toApi({ ...updated, gatewayResponse: JSON.stringify(result.raw) });
    } catch (error) {
      await paymentRepository.update(record.id, {
        status: "FAILED",
        gatewayResponse: JSON.stringify({ error: (error as Error).message }),
        simulated: false,
      });
      throw new HttpError(502, (error as Error).message);
    }
  },

  async list() {
    const items = await paymentRepository.findAll();
    return items.map(toApi);
  },

  async findById(id: string) {
    const payment = await paymentRepository.findById(id);
    if (!payment) throw new HttpError(404, "Pagamento não encontrado");
    return toApi(payment);
  },

  async refresh(id: string) {
    const payment = await paymentRepository.findById(id);
    if (!payment) throw new HttpError(404, "Pagamento não encontrado");
    if (!payment.gatewayPaymentId) {
      throw new HttpError(400, "Pagamento sem identificador externo para consulta");
    }

    try {
      const result = await gateway.getPayment!(payment.gatewayPaymentId);
      const updated = await paymentRepository.update(payment.id, {
        status: result.status,
        gatewayResponse: JSON.stringify(result.raw),
        simulated: result.simulated,
      });
      return toApi({ ...updated, gatewayResponse: JSON.stringify(result.raw) });
    } catch (error) {
      throw new HttpError(502, (error as Error).message);
    }
  },
};