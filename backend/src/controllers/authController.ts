import { Request, Response } from "express";
import {
  requestOTP,
  verifyOTP,
} from "../services/authService";

export async function requestOTPController(
  req: Request,
  res: Response
) {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        message: "Phone number is required",
      });
    }

    const result = await requestOTP(phoneNumber);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to generate OTP",
    });
  }
}

export async function verifyOTPController(
  req: Request,
  res: Response
) {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({
        message: "Phone number and OTP are required",
      });
    }

    const result = await verifyOTP(phoneNumber, otp);

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "OTP verification failed",
    });
  }
}