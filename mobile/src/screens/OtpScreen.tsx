import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { ArrowRight, Copy, Check, AudioLines } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const C = {
  bg: "#F6F3EC",
  primary: "#355C4B",
  blue: "#355C4B",
  green: "#355C4B",
  text: "#292B26",
  muted: "#85857D",
  white: "#FFFEFA",
  border: "#E6DFD3",
  terracotta: "#C47C60",
};

type Props = {
  phoneNumber: string;
  devOtp?: string;
  onBack: () => void;
  onVerified: () => void;
};

export default function OtpScreen({
  phoneNumber,
  devOtp,
  onBack,
  onVerified,
}: Props) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const verifyOTP = async () => {
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, otp }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Invalid OTP.");
      }

      if (!result.token) {
        throw new Error("Authentication token was not received.");
      }

      await AsyncStorage.setItem("token", result.token);
      onVerified();
    } catch (err: any) {
      setError(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const copyOTP = async () => {
    if (!devOtp) return;

    await Clipboard.setStringAsync(String(devOtp));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>

        
        <View style={styles.brandRow}>
        <View style={styles.logo}>
            <AudioLines size={21} color={C.white} />
        </View>
        <Text style={styles.brand}>Pulse</Text>
        </View>

        <Text style={styles.eyebrow}>ALMOST THERE</Text>

        <Text style={styles.heading}>Verify your number</Text>

        <Text style={styles.description}>
          Enter the 6-digit verification code sent to{" "}
          <Text style={styles.phoneNumber}>{phoneNumber}</Text>.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>ENTER 6-DIGIT OTP</Text>

          <TextInput
            style={styles.otpInput}
            value={otp}
            onChangeText={(value) =>
              setOtp(value.replace(/\D/g, "").slice(0, 6))
            }
            keyboardType="number-pad"
            placeholder="000000"
            placeholderTextColor="#AAAAAA"
            maxLength={6}
          />

          {devOtp ? (
            <View style={styles.devOtpBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.devOtpLabel}>DEVELOPMENT OTP</Text>
                <Text style={styles.devOtpValue}>{devOtp}</Text>
              </View>

              <TouchableOpacity onPress={copyOTP} style={styles.copyButton}>
                {copied ? (
                  <Check size={17} color={C.green} />
                ) : (
                  <Copy size={17} color={C.primary} />
                )}

                <Text style={styles.copyText}>
                  {copied ? "Copied" : "Copy"}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.disabledButton]}
            onPress={verifyOTP}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <>
                <Text style={styles.buttonText}>Verify and continue</Text>
                <ArrowRight color={C.white} size={19} />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>Change phone number</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
    justifyContent: "center",
    padding: 24,
  },
  content: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
  },
 brandRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: 10,
  marginBottom: 40,
},

logo: {
  width: 40,
  height: 40,
  borderRadius: 12,
  backgroundColor: C.primary,
  alignItems: "center",
  justifyContent: "center",
},

brand: {
  fontFamily: "Bold",
  fontSize: 25,
  color: C.text,
  marginBottom: 0,
},
  eyebrow: {
    fontFamily: "Bold",
    fontSize: 10,
    color: C.terracotta,
    letterSpacing: 1.7,
    marginBottom: 12,
  },
  heading: {
    fontFamily: "Bold",
    fontSize: 30,
    color: C.text,
    marginBottom: 10,
  },
  description: {
    fontFamily: "Regular",
    fontSize: 14,
    lineHeight: 22,
    color: C.muted,
    marginBottom: 28,
  },
  phoneNumber: {
    fontFamily: "SemiBold",
    color: C.text,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 23,
    borderWidth: 1,
    borderColor: C.border,
  },
  label: {
    fontFamily: "Bold",
    fontSize: 10,
    color: C.muted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  otpInput: {
    height: 58,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    paddingHorizontal: 15,
    fontFamily: "Bold",
    fontSize: 23,
    color: C.text,
    letterSpacing: 8,
    textAlign: "center",
    marginBottom: 17,
    outlineStyle: "none",
  } as any,
  devOtpBox: {
    backgroundColor: "#F0EEE6",
    borderRadius: 10,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },
  devOtpLabel: {
    fontFamily: "Bold",
    fontSize: 9,
    letterSpacing: 1,
    color: C.muted,
    marginBottom: 4,
  },
  devOtpValue: {
    fontFamily: "Bold",
    fontSize: 20,
    letterSpacing: 3,
    color: C.primary,
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    padding: 8,
  },
  copyText: {
    fontFamily: "SemiBold",
    fontSize: 11,
    color: C.primary,
  },
  button: {
    height: 54,
    backgroundColor: C.primary,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    fontFamily: "SemiBold",
    fontSize: 14,
    color: C.white,
  },
  error: {
    color: "#B44D4D",
    fontFamily: "Medium",
    fontSize: 12,
    marginBottom: 12,
  },
  backButton: {
    alignItems: "center",
    marginTop: 20,
  },
  backText: {
    fontFamily: "SemiBold",
    fontSize: 11,
    color: C.primary,
  },

});