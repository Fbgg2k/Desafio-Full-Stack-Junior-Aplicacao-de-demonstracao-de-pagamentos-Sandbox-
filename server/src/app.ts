import express from "express";
import cors from "cors";
import paymentRoutes from "./routes/payment.routes";
import { errorHandler } from "./middlewares/error-handler";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "payflow-demo" });
  });

  app.use("/api/payments", paymentRoutes);

  app.use(errorHandler);
  return app;
}