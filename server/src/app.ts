import express from "express";
import type { Request } from "express";
import cors from "cors";
import paymentRoutes from "./routes/payment.routes";
import webhookRoutes from "./routes/webhook.routes";
import { errorHandler } from "./middlewares/error-handler";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(
    express.json({
      limit: "32kb",
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: string }).rawBody = buf.toString("utf8");
      },
    }),
  );

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "payflow-demo" });
  });

  app.use("/api/payments", paymentRoutes);
  app.use("/api/webhooks", webhookRoutes);

  app.use(errorHandler);
  return app;
}