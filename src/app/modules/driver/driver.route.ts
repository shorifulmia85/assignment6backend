import { Router } from "express";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../auth/auth.interface";
import { driverController } from "./driver.controller";

const router = Router();

router.get(
  "/pending-driver",
  checkAuth(Role?.ADMIN),
  driverController.pendingDriver
);
router.patch(
  "/driveStatus/:id",
  checkAuth(Role.ADMIN),
  driverController.approvedDriverStatus
);
router.patch("/status", checkAuth(Role.DRIVER), driverController.setAvailable);
export const DriverRoutes = router;
