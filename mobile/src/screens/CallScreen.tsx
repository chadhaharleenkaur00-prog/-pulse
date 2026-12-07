import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { PhoneOff, AudioLines, ShieldCheck, CheckCircle2 } from "lucide-react-native";

import {
  sendHeartbeat,
  endCall,
  CallResponse,
} from "../services/callService";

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
  callId: number;
  initialBalance: number;
  onCallEnded: (result: CallResponse) => void;
};

export default function CallScreen({
  callId,
  initialBalance,
  onCallEnded,
}: Props) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [balance, setBalance] = useState(initialBalance);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");
  const [callEnded, setCallEnded] = useState(false);

  const endedRef = useRef(false);
  const busyRef = useRef(false);
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const finishCall = (result: CallResponse) => {
    if (endedRef.current) return;

    endedRef.current = true;

    setElapsedSeconds(result.elapsedSeconds ?? 0);
    setBalance(result.balanceRupees ?? 0);
    setEnding(false);
    setCallEnded(true);
    setError("");

    // Keep the success message visible before returning to the previous screen.
    completionTimerRef.current = setTimeout(() => {
      onCallEnded(result);
    }, 2500);
  };

  useEffect(() => {
    const heartbeat = async () => {
      if (endedRef.current || busyRef.current) return;

      busyRef.current = true;

      try {
        const result = await sendHeartbeat(callId);

        if (result.status === "ended") {
          finishCall(result);
          return;
        }

        setElapsedSeconds(result.elapsedSeconds ?? 0);
        setBalance(result.balanceRupees ?? 0);
      } catch (err: any) {
        setError(err.message || "Unable to update call.");
      } finally {
        busyRef.current = false;
      }
    };

    heartbeat();

    const interval = setInterval(heartbeat, 1000);

    return () => {
      clearInterval(interval);

      if (completionTimerRef.current) {
        clearTimeout(completionTimerRef.current);
      }
    };
  }, [callId, onCallEnded]);

  const handleEndCall = async () => {
    if (endedRef.current || ending || busyRef.current) return;

    setEnding(true);

    try {
      const result = await endCall(callId);
      finishCall(result);
    } catch (err: any) {
      setError(err.message || "Unable to end call.");
      setEnding(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  // Automatic or manual call completion screen.
  if (callEnded) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.successIcon}>
            <CheckCircle2 size={48} color={C.green} />
          </View>

          <Text style={styles.successTitle}>
            Call ended successfully
          </Text>

          <Text style={styles.successSubtitle}>
            Thank you for spending time with Pulse.
          </Text>

          <View style={styles.timerCard}>
            <Text style={styles.label}>CALL DURATION</Text>
            <Text style={styles.timer}>
              {formatTime(elapsedSeconds)}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>REMAINING BALANCE</Text>
            <Text style={styles.balance}>
              ₹{balance.toFixed(2)}
            </Text>
          </View>

          <Text style={styles.footer}>
            Returning to your home screen...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>Pulse</Text>

        <View style={styles.avatar}>
          <AudioLines size={38} color={C.blue} />
        </View>

        <Text style={styles.listenerName}>Asha</Text>
        <Text style={styles.status}>You're connected</Text>

        <View style={styles.timerCard}>
          <Text style={styles.label}>CALL DURATION</Text>
          <Text style={styles.timer}>
            {formatTime(elapsedSeconds)}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>REMAINING BALANCE</Text>
          <Text style={styles.balance}>₹{balance.toFixed(2)}</Text>
        </View>

        <View style={styles.privacy}>
          <ShieldCheck color={C.green} size={19} />
          <Text style={styles.privacyText}>
            Your conversation is private.
          </Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={styles.endButton}
          onPress={handleEndCall}
          disabled={ending}
        >
          {ending ? (
            <ActivityIndicator color={C.white} />
          ) : (
            <>
              <PhoneOff size={20} color={C.white} />
              <Text style={styles.endButtonText}>End call</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.footer}>
          Take your time. We're here to listen.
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
    alignItems: "center",
  },
  brand: {
    fontFamily: "Bold",
    fontSize: 24,
    color: C.text,
    marginBottom: 55,
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#E6EDF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  listenerName: {
    fontFamily: "Bold",
    fontSize: 27,
    color: C.text,
  },
  status: {
    fontFamily: "Medium",
    fontSize: 13,
    color: C.green,
    marginTop: 5,
    marginBottom: 35,
  },
  timerCard: {
    width: "100%",
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  label: {
    fontFamily: "Bold",
    fontSize: 10,
    letterSpacing: 1.2,
    color: C.muted,
  },
  timer: {
    fontFamily: "Bold",
    fontSize: 42,
    color: C.text,
    marginTop: 8,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: C.border,
    marginVertical: 22,
  },
  balance: {
    fontFamily: "Bold",
    fontSize: 27,
    color: C.blue,
    marginTop: 8,
  },
  privacy: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 25,
    marginBottom: 35,
  },
  privacyText: {
    fontFamily: "Medium",
    fontSize: 12,
    color: C.muted,
  },
  endButton: {
    width: "100%",
    height: 55,
    borderRadius: 12,
    backgroundColor: C.terracotta,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  endButtonText: {
    fontFamily: "SemiBold",
    fontSize: 15,
    color: C.white,
  },
  error: {
    fontFamily: "Medium",
    color: C.terracotta,
    fontSize: 12,
    marginBottom: 12,
  },
  successIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#E5ECE5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  successTitle: {
    fontFamily: "Bold",
    fontSize: 23,
    color: C.text,
    textAlign: "center",
    marginBottom: 10,
  },
  successSubtitle: {
    fontFamily: "Medium",
    fontSize: 13,
    color: C.muted,
    textAlign: "center",
    marginBottom: 35,
  },
  footer: {
    fontFamily: "Regular",
    fontSize: 11,
    color: C.muted,
    marginTop: 22,
  },
});