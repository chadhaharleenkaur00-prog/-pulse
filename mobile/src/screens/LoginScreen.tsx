import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { AudioLines, ArrowRight } from "lucide-react-native";

const C = {
  bg: "#F6F3EC",
  primary: "#355C4B",
  text: "#292B26",
  muted: "#85857D",
  white: "#FFFEFA",
  border: "#E6DFD3",
  terracotta: "#C47C60",
};

type Props = {
  onOtpRequested: (phone: string, otp?: string) => void;
};

export default function LoginScreen({ onOtpRequested }: Props) {
  const [phone, setPhone] = useState("0000000001");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestOTP = async () => {
    setError("");

    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: `+91${phone}` }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to send OTP.");
      }

      onOtpRequested(`+91${phone}`, result.otp || result.data?.otp);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <AudioLines color={C.white} size={25} />
          </View>
          <Text style={styles.brandName}>Pulse</Text>
        </View>

        <Text style={styles.eyebrow}>YOUR SPACE TO CONNECT</Text>

        <Text style={styles.heading}>
          Meaningful conversations start here.
        </Text>

        <Text style={styles.description}>
          A safe space to talk, a real person to listen. Connect at your own
          pace, one call at a time.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Let's get you started</Text>

          <Text style={styles.cardDescription}>
            Enter your phone number to receive a verification code.
          </Text>

          <Text style={styles.label}>PHONE NUMBER</Text>

          <View style={styles.phoneInput}>
            <Text style={styles.countryCode}>+91</Text>
            <View style={styles.divider} />

            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={(value) =>
                setPhone(value.replace(/\D/g, "").slice(0, 10))
              }
              keyboardType="phone-pad"
              placeholder="Enter phone number"
              placeholderTextColor="#AAAAAA"
              maxLength={10}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.disabledButton]}
            onPress={requestOTP}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <>
                <Text style={styles.buttonText}>Send OTP</Text>
                <ArrowRight color={C.white} size={19} />
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Your conversations are private and judgment-free.
        </Text>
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
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 35,
    marginBottom: 45,
  },
  logo: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "Bold",
    fontSize: 25,
    color: C.text,
  },
  eyebrow: {
    fontFamily: "Bold",
    fontSize: 10,
    color: C.terracotta,
    letterSpacing: 1.7,
    marginBottom: 13,
  },
  heading: {
    fontFamily: "Bold",
    fontSize: 35,
    lineHeight: 43,
    color: C.text,
    marginBottom: 13,
  },
  description: {
    fontFamily: "Regular",
    fontSize: 14,
    lineHeight: 23,
    color: C.muted,
    marginBottom: 28,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 23,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardHeading: {
    fontFamily: "Bold",
    fontSize: 21,
    color: C.text,
    marginBottom: 7,
  },
  cardDescription: {
    fontFamily: "Regular",
    fontSize: 13,
    lineHeight: 20,
    color: C.muted,
    marginBottom: 25,
  },
  label: {
    fontFamily: "Bold",
    fontSize: 10,
    color: C.muted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  phoneInput: {
    height: 55,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    marginBottom: 20,
    backgroundColor: C.white,
  },
  countryCode: {
    fontFamily: "SemiBold",
    color: C.text,
  },
  divider: {
    height: 23,
    width: 1,
    backgroundColor: C.border,
    marginHorizontal: 13,
  },
  input: {
    flex: 1,
    fontFamily: "Medium",
    fontSize: 14,
    color: C.text,
    outlineStyle: "none",
  } as any,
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
  footer: {
    fontFamily: "Regular",
    fontSize: 11,
    color: C.muted,
    textAlign: "center",
    marginTop: 25,
  },
});