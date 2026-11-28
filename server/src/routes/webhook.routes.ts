import { Router } from "express";
import { webhookController } from "../controllers/webhook.controller";

const router = Router();

router.post("/pagsmile", webhookController.pagsmile);

export default router;