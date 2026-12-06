import { Request, Response } from "express";

import {
  getWalletBalance,
  topUpWallet,
  getWalletTransactions,
} from "../services/walletService";

// GET WALLET BALANCE
export function getWalletController(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;
    const walletBalance = getWalletBalance(userId);

    return res.status(200).json({
      message: "Wallet balance retrieved successfully",
      data: walletBalance,
    });
  } catch (error) {
    console.error("Get wallet error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

// TOP UP WALLET
export function topUpWalletController(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;
    const { amountRupees } = req.body;

    if (
      typeof amountRupees !== "number" ||
      !Number.isFinite(amountRupees) ||
      amountRupees <= 0
    ) {
      return res.status(400).json({
        message: "A valid top-up amount is required",
      });
    }

    const updatedWallet = topUpWallet(userId, amountRupees);

    return res.status(200).json({
      message: "Wallet topped up successfully",
      data: updatedWallet,
    });
  } catch (error) {
    console.error("Top-up wallet error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

// GET WALLET TRANSACTION HISTORY
export function getWalletTransactionsController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user!.userId;
    const transactions = getWalletTransactions(userId);

    return res.status(200).json({
      message: "Wallet transactions retrieved successfully",
      transactions,
    });
  } catch (error) {
    console.error("Get wallet transactions error:", error);

    return res.status(500).json({
      message: "Unable to retrieve wallet transactions",
    });
  }
}