import { Router } from "express";

import {
  getWalletController,
  topUpWalletController,
} from "../controllers/walletController";

import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

//Get logged-in user's wallet balance
router.get("/", authenticateToken, getWalletController);

//Top up logged-in user's wallet
router.post("/topups", authenticateToken, topUpWalletController);

export default router;