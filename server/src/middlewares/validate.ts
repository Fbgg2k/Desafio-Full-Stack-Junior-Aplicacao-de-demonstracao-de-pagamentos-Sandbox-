import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

export function validateBody(schema: z.ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Dados inválidos",
        details: result.error.flatten(),
      });
    }
    req.body = result.data;
    next();
  };
}