import { Router } from "express";
import { paymentController } from "../controllers/payment.controller";

const router = Router();

router.post("/", ...paymentController.create);
router.get("/", paymentController.list);
router.get("/:id", paymentController.getById);
router.post("/:id/refresh", paymentController.refresh);

export default router;