import { z } from "zod";

export const createPaymentSchema = z.object({
  customerName: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").max(120),
  customerEmail: z.string().email("E-mail inválido"),
  description: z.string().min(3, "Descrição deve ter pelo menos 3 caracteres").max(240),
  amount: z.number().positive("Valor deve ser maior que zero").max(100000, "Valor máximo excedido"),
  method: z.enum(["pix", "card", "boleto"]).default("pix"),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;