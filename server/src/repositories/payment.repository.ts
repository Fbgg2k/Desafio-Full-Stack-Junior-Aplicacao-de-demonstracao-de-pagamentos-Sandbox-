import { PrismaClient } from "@prisma/client";
import { env } from "../config/env";

const prisma = new PrismaClient({
  datasources: { db: { url: env.DATABASE_URL } },
});

export interface CreatePaymentRecord {
  customerName: string;
  customerEmail: string;
  description: string;
  amountInCents: number;
  currency: string;
  method: string;
  status: string;
  gateway: string;
  gatewayPaymentId?: string;
  gatewayReference: string;
  gatewayResponse?: string;
  simulated: boolean;
}

export const paymentRepository = {
  async create(data: CreatePaymentRecord) {
    return prisma.payment.create({ data });
  },
  async update(id: string, data: Partial<CreatePaymentRecord> & { status?: string }) {
    return prisma.payment.update({ where: { id }, data });
  },
  async findById(id: string) {
    return prisma.payment.findUnique({ where: { id } });
  },
  async findByGatewayPaymentId(gatewayPaymentId: string) {
    return prisma.payment.findFirst({ where: { gatewayPaymentId } });
  },
  async findAll() {
    return prisma.payment.findMany({ orderBy: { createdAt: "desc" } });
  },
};

export { prisma };