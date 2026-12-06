import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

export function generateToken(user: {
  id: number;
  phone_number: string;
  role: string;
}) {
  return jwt.sign(
    {
      userId: user.id,
      phoneNumber: user.phone_number,
      role: user.role,
    },
    process.env.JWT_SECRET!,
    {
      expiresIn: "1d",
    }
  );
}