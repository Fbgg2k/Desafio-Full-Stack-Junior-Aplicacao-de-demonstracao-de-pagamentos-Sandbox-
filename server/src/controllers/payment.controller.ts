import type { Request, Response } from "express";
import { paymentService } from "../services/payment.service";
import { validateBody } from "../middlewares/validate";
import { createPaymentSchema } from "../schemas/payment.schema";

export const paymentController = {
  create: [
    validateBody(createPaymentSchema),
    async (req: Request, res: Response) => {
      const result = await paymentService.create(req.body);
      res.status(201).json(result);
    },
  ],
  list: async (_req: Request, res: Response) => {
    const items = await paymentService.list();
    res.json(items);
  },
  getById: async (req: Request, res: Response) => {
    const item = await paymentService.findById(String(req.params.id));
    res.json(item);
  },
  refresh: async (req: Request, res: Response) => {
    const item = await paymentService.refresh(String(req.params.id));
    res.json(item);
  },
};