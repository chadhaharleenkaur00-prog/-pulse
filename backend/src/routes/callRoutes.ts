import { Router } from "express";

import {
  startCallController,
  heartbeatCallController,
  endCallController,
  getCallHistoryController,
} from "../controllers/callController";

import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

// Get logged-in user's call history
router.get("/history", authenticateToken, getCallHistoryController);

// Start a call
router.post("/", authenticateToken, startCallController);

// Process billing heartbeat
router.post("/:id/heartbeat", authenticateToken, heartbeatCallController);

// End a call
router.post("/:id/end", authenticateToken, endCallController);

export default router;