import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import {
  AudioLines,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  Wallet,
  Phone,
  RefreshCw,
} from "lucide-react-native";

import { apiRequest } from "../services/api";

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

type WalletScreenProps = {
  onStartCall: () => void;
  startingCall: boolean;
  callError: string;
  callResult: any;
  onDismissCallResult: () => void;
};

type CallHistoryItem = {
  callId: number;
  listenerName: string;
  status: string;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  billedMinutes: number;
  amountRupees: number;
};

export default function WalletScreen({
  onStartCall,
  startingCall,
  callError,
  callResult,
  onDismissCallResult,
}: WalletScreenProps) {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [walletError, setWalletError] = useState("");

  const [callHistory, setCallHistory] = useState<CallHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const fetchWallet = useCallback(async () => {
    try {
      const response = await apiRequest("/wallet");
      const data = response.data ?? response;

      if (data.balanceRupees !== undefined) {
        setBalance(Number(data.balanceRupees));
      } else if (data.balancePaise !== undefined) {
        setBalance(Number(data.balancePaise) / 100);
      }
    } catch (error: any) {
      setWalletError(error.message || "Unable to load wallet.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCallHistory = useCallback(async () => {
    try {
      setHistoryError("");

      const response = await apiRequest("/calls/history");

      setCallHistory(
        response.calls ?? response.data ?? []
      );
    } catch (error: any) {
      setHistoryError(error.message || "Unable to load call history.");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWallet();
    fetchCallHistory();
  }, [fetchWallet, fetchCallHistory]);

  // Refresh wallet and call history when a call finishes.
  useEffect(() => {
    if (callResult) {
      fetchWallet();
      fetchCallHistory();
    }
  }, [callResult, fetchWallet, fetchCallHistory]);

  const addMoney = async (amount: number) => {
    if (topUpLoading) return;

    setTopUpLoading(true);
    setWalletError("");

    try {
      await apiRequest("/wallet/topups", "POST", {
        amountRupees: amount,
      });

      await fetchWallet();
    } catch (error: any) {
      setWalletError(error.message || "Unable to add money.");
    } finally {
      setTopUpLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes === 0) {
      return `${remainingSeconds}s`;
    }

    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <AudioLines size={21} color={C.white} />
            </View>
            <Text style={styles.brandName}>Pulse</Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>H</Text>
          </View>
        </View>

        {/* INTRO */}
        <Text style={styles.eyebrow}>YOUR SPACE TO CONNECT</Text>

        <Text style={styles.greeting}>Good evening.</Text>

        <Text style={styles.subtitle}>
          A little connection can make a big difference.
        </Text>

        {/* BALANCE CARD */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <View style={styles.walletIcon}>
              <Wallet size={19} color={C.white} />
            </View>

            <Text style={styles.balanceLabel}>
              AVAILABLE BALANCE
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator
              color={C.white}
              style={{ marginVertical: 20 }}
            />
          ) : (
            <Text style={styles.balanceAmount}>
              ₹{balance.toFixed(2)}
            </Text>
          )}

          <Text style={styles.balanceDescription}>
            Your next conversation starts here.
          </Text>
        </View>

        {/* TOP UP */}
        <TouchableOpacity
          style={styles.addMoneyButton}
          onPress={() => addMoney(1)}
          disabled={topUpLoading}
        >
          {topUpLoading ? (
            <ActivityIndicator color={C.white} />
          ) : (
            <>
              <Plus size={19} color={C.white} />
              <Text style={styles.addMoneyText}>Add ₹1</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.quickAmounts}>
          {[5, 10, 20].map((amount) => (
            <TouchableOpacity
              key={amount}
              style={styles.amountButton}
              onPress={() => addMoney(amount)}
              disabled={topUpLoading}
            >
              <Text style={styles.amountText}>₹{amount}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {walletError ? (
          <Text style={styles.errorText}>{walletError}</Text>
        ) : null}

        {/* CALL RESULT */}
        {callResult ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Call ended</Text>

            <Text style={styles.resultDescription}>
              Final wallet balance: ₹
              {Number(callResult.balanceRupees).toFixed(2)}
            </Text>

            {callResult.reason ? (
              <Text style={styles.resultDescription}>
                {callResult.reason}
              </Text>
            ) : null}

            <TouchableOpacity onPress={onDismissCallResult}>
              <Text style={styles.dismissText}>Okay</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* SEPARATOR */}
        <View style={styles.separator} />

        {/* LISTENER SECTION */}
        <Text style={styles.sectionTitle}>
          Start a conversation
        </Text>

        <Text style={styles.sectionSubtitle}>
          A real person, a moment just for you.
        </Text>

        <View style={styles.listenerCard}>
          <View style={styles.listenerHeader}>
            <View style={styles.listenerAvatar}>
              <Text style={styles.listenerInitial}>A</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.listenerName}>Asha</Text>

              <View style={styles.availableRow}>
                <View style={styles.availableDot} />
                <Text style={styles.availableText}>Available</Text>
              </View>
            </View>
          </View>

          <Text style={styles.listenerDescription}>
            Ready to connect. A good listener, a fresh perspective.
          </Text>

          <View style={styles.listenerDivider} />

          <View style={styles.privacyRow}>
            <ShieldCheck size={18} color={C.green} />
            <Text style={styles.privacyText}>
              Private and judgment-free
            </Text>
          </View>

          {callError ? (
            <Text style={styles.errorText}>{callError}</Text>
          ) : null}

          <TouchableOpacity
            style={[
              styles.callButton,
              startingCall && styles.disabledButton,
            ]}
            onPress={onStartCall}
            disabled={startingCall}
          >
            {startingCall ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <>
                <Phone size={18} color={C.white} />
                <Text style={styles.callButtonText}>Let's talk</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* REAL CALL HISTORY */}
        <View style={styles.activityHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent activity</Text>
            <Text style={styles.historySubtitle}>
              Your previous conversations.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              setHistoryLoading(true);
              fetchCallHistory();
            }}
            disabled={historyLoading}
          >
            <RefreshCw size={18} color={C.blue} />
          </TouchableOpacity>
        </View>

        <View style={styles.activityCard}>
          {historyLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={C.blue} />
              <Text style={styles.emptyText}>
                Loading call history...
              </Text>
            </View>
          ) : historyError ? (
            <View style={styles.emptyState}>
              <Text style={styles.errorText}>{historyError}</Text>
            </View>
          ) : callHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <AudioLines size={25} color={C.muted} />
              <Text style={styles.emptyText}>
                No conversations yet. Your call history will appear here.
              </Text>
            </View>
          ) : (
            callHistory.map((call, index) => (
              <View key={call.callId}>
                <View style={styles.activityRow}>
                  <View style={styles.activityIcon}>
                    <Phone size={18} color={C.blue} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityTitle}>
                      Conversation with {call.listenerName}
                    </Text>

                    <Text style={styles.activitySubtitle}>
                      {formatDate(call.startedAt)}
                    </Text>

                    <Text style={styles.activitySubtitle}>
                      {formatDuration(call.durationSeconds)} ·{" "}
                      {call.status}
                    </Text>
                  </View>

                  <Text style={styles.debitAmount}>
                    −₹{Number(call.amountRupees).toFixed(2)}
                  </Text>
                </View>

                {index !== callHistory.length - 1 && (
                  <View style={styles.activityDivider} />
                )}
              </View>
            ))
          )}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <ShieldCheck size={17} color={C.green} />
          <Text style={styles.footerText}>
            Your balance is always managed securely.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  content: {
    paddingBottom: 35,
  },
  container: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    paddingHorizontal: 23,
    paddingTop: 25,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 35,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  logo: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: C.blue,
    justifyContent: "center",
    alignItems: "center",
  },
  brandName: {
    fontFamily: "Bold",
    fontSize: 22,
    color: C.text,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#E6EDF4",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontFamily: "Bold",
    color: C.blue,
    fontSize: 15,
  },
  eyebrow: {
    fontFamily: "Bold",
    fontSize: 10,
    color: C.blue,
    letterSpacing: 1.5,
    marginBottom: 9,
  },
  greeting: {
    fontFamily: "Bold",
    fontSize: 31,
    color: C.text,
    marginBottom: 7,
  },
  subtitle: {
    fontFamily: "Regular",
    fontSize: 13,
    color: C.muted,
    marginBottom: 24,
  },
  balanceCard: {
    backgroundColor: C.blue,
    borderRadius: 18,
    padding: 22,
    marginBottom: 15,
  },
  balanceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  walletIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.17)",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceLabel: {
    fontFamily: "Bold",
    fontSize: 10,
    letterSpacing: 1,
    color: "#E6EDF4",
  },
  balanceAmount: {
    fontFamily: "Bold",
    fontSize: 37,
    color: C.white,
    marginTop: 17,
  },
  balanceDescription: {
    fontFamily: "Regular",
    fontSize: 11,
    color: "#E6EDF4",
    marginTop: 5,
  },
  addMoneyButton: {
    height: 51,
    backgroundColor: C.blue,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addMoneyText: {
    fontFamily: "SemiBold",
    fontSize: 14,
    color: C.white,
  },
  quickAmounts: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  amountButton: {
    flex: 1,
    height: 42,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  amountText: {
    fontFamily: "SemiBold",
    fontSize: 13,
    color: C.text,
  },
  separator: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 27,
  },
  sectionTitle: {
    fontFamily: "Bold",
    fontSize: 19,
    color: C.text,
  },
  sectionSubtitle: {
    fontFamily: "Regular",
    fontSize: 12,
    color: C.muted,
    marginTop: 5,
    marginBottom: 17,
  },
  historySubtitle: {
    fontFamily: "Regular",
    fontSize: 11,
    color: C.muted,
    marginTop: 5,
  },
  listenerCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 17,
  },
  listenerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listenerAvatar: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: "#E6EDF4",
    alignItems: "center",
    justifyContent: "center",
  },
  listenerInitial: {
    fontFamily: "Bold",
    fontSize: 21,
    color: C.blue,
  },
  listenerName: {
    fontFamily: "Bold",
    fontSize: 16,
    color: C.text,
  },
  availableRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  availableDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.green,
  },
  availableText: {
    fontFamily: "Medium",
    fontSize: 11,
    color: C.green,
  },
  listenerDescription: {
    fontFamily: "Regular",
    fontSize: 12,
    lineHeight: 19,
    color: C.muted,
    marginTop: 15,
  },
  listenerDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 15,
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 17,
  },
  privacyText: {
    fontFamily: "Medium",
    fontSize: 11,
    color: C.muted,
  },
  callButton: {
    height: 49,
    borderRadius: 10,
    backgroundColor: C.blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  callButtonText: {
    fontFamily: "SemiBold",
    fontSize: 13,
    color: C.white,
  },
  disabledButton: {
    opacity: 0.65,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 29,
    marginBottom: 13,
  },
  activityCard: {
    backgroundColor: C.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 15,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    gap: 11,
  },
  activityIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  activityTitle: {
    fontFamily: "SemiBold",
    fontSize: 12,
    color: C.text,
  },
  activitySubtitle: {
    fontFamily: "Regular",
    fontSize: 10,
    color: C.muted,
    marginTop: 4,
  },
  debitAmount: {
    fontFamily: "Bold",
    fontSize: 12,
    color: C.text,
  },
  activityDivider: {
    height: 1,
    backgroundColor: C.border,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 28,
    gap: 10,
  },
  emptyText: {
    fontFamily: "Regular",
    fontSize: 11,
    lineHeight: 18,
    color: C.muted,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 22,
  },
  footerText: {
    fontFamily: "Regular",
    fontSize: 10,
    color: C.muted,
  },
  errorText: {
    fontFamily: "Medium",
    fontSize: 11,
    color: C.terracotta,
    marginTop: 10,
  },
  resultCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 13,
    padding: 15,
    marginTop: 15,
  },
  resultTitle: {
    fontFamily: "Bold",
    fontSize: 16,
    color: C.text,
  },
  resultDescription: {
    fontFamily: "Regular",
    fontSize: 12,
    color: C.muted,
    marginTop: 6,
  },
  dismissText: {
    fontFamily: "SemiBold",
    color: C.blue,
    fontSize: 12,
    marginTop: 12,
  },
});