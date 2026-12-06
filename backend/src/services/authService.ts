import db from "../database/db";
import bcrypt from "bcryptjs";
import { generateToken } from "./tokenService";

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function requestOTP(phoneNumber: string) {
  // Check whether the user exists
  const user = db.prepare(`
    SELECT id, phone_number, role
    FROM users
    WHERE phone_number = ?
  `).get(phoneNumber);

  if (!user) {
    throw new Error("User not registered");
  }

  //Generate OTP
  const otp = generateOTP();

  //Hash OTP
  const otpHash = await bcrypt.hash(otp, 10);

  //Set expiry to 5 minutes
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  // Store OTP in database
  db.prepare(`
    INSERT INTO otps (phone_number, otp_hash, expires_at)
    VALUES (?, ?, ?)
  `).run(phoneNumber, otpHash, expiresAt);

  // Return mock OTP for development
  return {
    message: "OTP generated successfully",
    otp,
  };
}

export async function verifyOTP(phoneNumber: string, enteredOTP: string) {

  //Find the latest OTP for this phone number
  const otpRecord = db.prepare(`
    SELECT id, otp_hash, expires_at, verified
    FROM otps
    WHERE phone_number = ?
    ORDER BY created_at DESC, id DESC
    LIMIT 1
  `).get(phoneNumber) as {
    id: number;
    otp_hash: string;
    expires_at: string;
    verified: number;
  } | undefined;

  //Check whether an OTP exists
  if (!otpRecord) {
    throw new Error("OTP not found. Please request a new OTP.");
  }

  //Check whether OTP was already used
  if (otpRecord.verified === 1) {
    throw new Error("OTP has already been used.");
  }

  //Check expiry
  if (Date.now() >= new Date(otpRecord.expires_at).getTime()) {
    throw new Error("OTP has expired.");
  }

  //Compare entered OTP with stored hash
  const isValid = await bcrypt.compare(
    enteredOTP,
    otpRecord.otp_hash
  );

  if (!isValid) {
    throw new Error("Invalid OTP.");
  }

   // Find the user
  const user = db.prepare(`
    SELECT id, phone_number, role
    FROM users
    WHERE phone_number = ?
    `).get(phoneNumber) as {
    id: number;
    phone_number: string;
    role: string;
    } | undefined;

  if (!user) {
    throw new Error("User not found");
    }

    // 7. Mark OTP as verified
  db.prepare(`
    UPDATE otps
    SET verified = 1
    WHERE id = ?
  `).run(otpRecord.id);

    // 8. Generate JWT
   const token = generateToken(user);

    // 9. Return token and user details
   return {
    message: "OTP verified successfully!",
    token,
    user: {
        id: user.id,
        phone_number: user.phone_number,
        role: user.role,
    },
  };
}