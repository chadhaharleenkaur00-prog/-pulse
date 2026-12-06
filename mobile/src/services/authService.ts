import { apiRequest } from "./api";

export async function requestOTP(phoneNumber: string) {
  return apiRequest("/auth/otp/request", "POST", {
    phoneNumber,
  });
}

export async function verifyOTP(phoneNumber: string, otp: string) {
  return apiRequest("/auth/otp/verify", "POST", {
    phoneNumber,
    otp,
  });
}