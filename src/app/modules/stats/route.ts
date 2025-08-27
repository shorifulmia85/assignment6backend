import { Router } from "express";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../auth/auth.interface";
import { statsController } from "./controller";

const router = Router();

router.get(
  "/",
  checkAuth(Role.ADMIN, Role.DRIVER, Role.RIDER),
  statsController.getAnalytics
);

export const StatsRoutes = router;
