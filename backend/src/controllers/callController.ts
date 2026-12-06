import { Request, Response } from "express";

import {
  startCall,
  heartbeatCall,
  endCall,
  getCallHistory,
} from "../services/callService";

// START CALL
export function startCallController(req: Request, res: Response) {
  try {
    const callerId = req.user!.userId;
    const { listener_id } = req.body;

    if (!listener_id || !Number.isInteger(listener_id)) {
      return res.status(400).json({
        message: "Valid listener ID is required",
      });
    }

    const result = startCall(callerId, listener_id);

    return res.status(201).json({
      message: "Call started successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Unable to start call",
    });
  }
}

// HEARTBEAT
export function heartbeatCallController(req: Request, res: Response) {
  try {
    const callerId = req.user!.userId;
    const callId = Number(req.params.id);

    if (!Number.isInteger(callId) || callId <= 0) {
      return res.status(400).json({
        message: "Invalid call ID",
      });
    }

    const result = heartbeatCall(callId, callerId);

    return res.status(200).json({
      message: "Heartbeat processed",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Heartbeat failed",
    });
  }
}

// END CALL
export function endCallController(req: Request, res: Response) {
  try {
    const callerId = req.user!.userId;
    const callId = Number(req.params.id);

    if (!Number.isInteger(callId) || callId <= 0) {
      return res.status(400).json({
        message: "Invalid call ID",
      });
    }

    const result = endCall(callId, callerId);

    return res.status(200).json({
      message: "Call ended successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Unable to end call",
    });
  }
}

// GET CALL HISTORY
export function getCallHistoryController(req: Request, res: Response) {
  try {
    const callerId = req.user!.userId;
    const calls = getCallHistory(callerId);

    return res.status(200).json({
      message: "Call history retrieved successfully",
      calls,
    });
  } catch (error) {
    console.error("Get call history error:", error);

    return res.status(500).json({
      message: "Unable to retrieve call history",
    });
  }
}