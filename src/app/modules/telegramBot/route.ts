import { Router } from "express";
import { TelegramController } from "./controller";

const router = Router();
router.post("/auth", TelegramController.createTelegramUser);

export const TelegramRoutes = router;
