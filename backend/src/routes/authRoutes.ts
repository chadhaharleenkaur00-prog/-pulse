import { Router } from "express";
import {
  requestOTPController,
  verifyOTPController,
} from "../controllers/authController";

const router = Router();

router.post("/otp/request", requestOTPController);
router.post("/otp/verify", verifyOTPController);

export default router;