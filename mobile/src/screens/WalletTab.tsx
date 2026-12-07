import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import {
  Wallet,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  AudioLines,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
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

const PAGE_SIZE = 5;

type Transaction = {
  id: number;
  amountRupees: number;
  type: "credit" | "debit";
  description: string;
  createdAt: string;
};

export default function WalletTab() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadWallet = useCallback(async () => {
    try {
      const [walletResult, transactionResult] = await Promise.all([
        apiRequest("/wallet"),
        apiRequest("/wallet/transactions"),
      ]);

      const walletData = walletResult.data ?? walletResult;

      setBalance(
        walletData.balanceRupees ??
          (walletData.balancePaise ?? 0) / 100
      );

      setTransactions(
        transactionResult.transactions ??
          transactionResult.data ??
          []
      );
    } catch (e: any) {
      setMessage(e.message || "Unable to load wallet activity.");
    } finally {
      setLoading(false);
    }
  }, []);

  const topUp = async (amount: number) => {
    try {
      setAdding(true);
      setMessage("");

      await apiRequest("/wallet/topups", "POST", {
        amountRupees: amount,
      });

      await loadWallet();
      setCurrentPage(1);
      setMessage(`₹${amount} added successfully.`);
    } catch (e: any) {
      setMessage(e.message || "Top-up failed.");
    } finally {
      setAdding(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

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

  const totalPages = Math.max(
    1,
    Math.ceil(transactions.length / PAGE_SIZE)
  );

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const visibleTransactions = transactions.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const refreshWallet = async () => {
    setLoading(true);
    setMessage("");
    setCurrentPage(1);
    await loadWallet();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
     <View style={styles.brandHeader}>
        <View style={styles.brandLeft}>
            <View style={styles.logo}>
            <AudioLines size={20} color={C.white} />
            </View>
            <Text style={styles.brandName}>Pulse</Text>
        </View>
        <Wallet color={C.primary} size={23} />
        </View>

<Text style={styles.title}>Your wallet</Text>

      <Text style={styles.subtitle}>
        Connection on your terms, a little balance and endless possibilities.
      </Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available balance</Text>

        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.balance}>
            ₹
            {balance.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        )}

        <Text style={styles.balanceFooter}>
          Your money, always in your control.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.addButton, adding && styles.disabledButton]}
        onPress={() => topUp(1)}
        disabled={adding}
      >
        {adding ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <Plus color="white" size={19} />
            <Text style={styles.addText}>Add ₹1</Text>
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.quickLabel}>QUICK TOP-UP</Text>

      <View style={styles.quickRow}>
        {[5, 10, 20].map((amount) => (
          <TouchableOpacity
            key={amount}
            style={styles.quickButton}
            onPress={() => topUp(amount)}
            disabled={adding}
          >
            <Text style={styles.quickText}>+ ₹{amount}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {message !== "" && (
        <Text style={styles.message}>{message}</Text>
      )}

      <View style={styles.divider} />

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Wallet activity</Text>
          <Text style={styles.subtitle}>
            A clear view of every transaction.
          </Text>
        </View>

        <TouchableOpacity
          onPress={refreshWallet}
          disabled={loading}
        >
          <RefreshCw color={C.blue} size={19} />
        </TouchableOpacity>
      </View>

      <View style={styles.activityCard}>
        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color={C.blue} />
            <Text style={styles.emptyText}>Loading transactions...</Text>
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <AudioLines color={C.muted} size={25} />
            <Text style={styles.emptyText}>
              No transactions yet. Your wallet activity will appear here.
            </Text>
          </View>
        ) : (
          <>
            {visibleTransactions.map((transaction) => {
              const isCredit = transaction.type === "credit";

              return (
                <View key={transaction.id} style={styles.transactionRow}>
                  <View
                    style={[
                      styles.iconBox,
                      isCredit ? styles.creditIcon : styles.debitIcon,
                    ]}
                  >
                    {isCredit ? (
                      <ArrowDownLeft color={C.green} size={20} />
                    ) : (
                      <ArrowUpRight color={C.terracotta} size={20} />
                    )}
                  </View>

                  <View style={styles.transactionDetails}>
                    <Text style={styles.activityTitle}>
                      {transaction.description}
                    </Text>
                    <Text style={styles.activitySubtitle}>
                      {formatDate(transaction.createdAt)}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.amount,
                      isCredit ? styles.creditAmount : styles.debitAmount,
                    ]}
                  >
                    {isCredit ? "+" : "-"}₹
                    {transaction.amountRupees.toFixed(2)}
                  </Text>
                </View>
              );
            })}

            <View style={styles.pagination}>
              <TouchableOpacity
                style={[
                  styles.pageButton,
                  currentPage === 1 && styles.pageButtonDisabled,
                ]}
                onPress={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={currentPage === 1}
              >
                <ChevronLeft
                  size={17}
                  color={currentPage === 1 ? C.muted : C.blue}
                />
                <Text
                  style={[
                    styles.pageButtonText,
                    currentPage === 1 && styles.pageButtonTextDisabled,
                  ]}
                >
                  Previous
                </Text>
              </TouchableOpacity>

              <Text style={styles.pageIndicator}>
                {currentPage} / {totalPages}
              </Text>

              <TouchableOpacity
                style={[
                  styles.pageButton,
                  currentPage === totalPages && styles.pageButtonDisabled,
                ]}
                onPress={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                disabled={currentPage === totalPages}
              >
                <Text
                  style={[
                    styles.pageButtonText,
                    currentPage === totalPages &&
                      styles.pageButtonTextDisabled,
                  ]}
                >
                  Next
                </Text>
                <ChevronRight
                  size={17}
                  color={currentPage === totalPages ? C.muted : C.blue}
                />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <Text style={styles.footer}>
        Your balance is always transparent.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
  },
  content: {
    padding: 23,
    paddingBottom: 45,
  },
  header: {
    marginTop: 35,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontFamily: "Bold",
    fontSize: 29,
    color: C.text,
  },
  subtitle: {
    fontFamily: "Regular",
    fontSize: 13,
    lineHeight: 21,
    color: C.muted,
    marginTop: 8,
  },
  balanceCard: {
    backgroundColor: C.blue,
    borderRadius: 20,
    padding: 24,
    minHeight: 165,
    justifyContent: "space-between",
    marginTop: 27,
  },
  balanceLabel: {
    fontFamily: "Medium",
    color: "#DCE8F3",
    fontSize: 14,
  },
  balance: {
    fontFamily: "Bold",
    fontSize: 36,
    color: C.white,
    marginVertical: 18,
  },
  balanceFooter: {
    fontFamily: "Regular",
    color: "#DCE8F3",
    fontSize: 11,
  },
  addButton: {
    height: 53,
    backgroundColor: C.blue,
    borderRadius: 12,
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },
  disabledButton: {
    opacity: 0.65,
  },
  addText: {
    fontFamily: "SemiBold",
    color: C.white,
    fontSize: 15,
  },
  quickLabel: {
    fontFamily: "Bold",
    color: C.muted,
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 22,
    marginBottom: 11,
  },
  quickRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickButton: {
    flex: 1,
    height: 48,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  quickText: {
    fontFamily: "SemiBold",
    color: C.blue,
    fontSize: 14,
  },
  message: {
    fontFamily: "Medium",
    color: C.green,
    fontSize: 12,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginTop: 30,
    marginBottom: 27,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: "Bold",
    fontSize: 19,
    color: C.text,
  },
  activityCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 16,
    marginTop: 18,
  },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 11,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  creditIcon: {
    backgroundColor: "#EAF4EF",
  },
  debitIcon: {
    backgroundColor: "#F9EEEE",
  },
  transactionDetails: {
    flex: 1,
  },
  activityTitle: {
    fontFamily: "SemiBold",
    color: C.text,
    fontSize: 12,
  },
  activitySubtitle: {
    fontFamily: "Regular",
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },
  amount: {
    fontFamily: "Bold",
    fontSize: 13,
  },
  creditAmount: {
    color: C.green,
  },
  debitAmount: {
    color: C.terracotta,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  pageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingVertical: 7,
  },
  pageButtonDisabled: {
    opacity: 0.45,
  },
  pageButtonText: {
    fontFamily: "SemiBold",
    color: C.blue,
    fontSize: 12,
  },
  pageButtonTextDisabled: {
    color: C.muted,
  },
  pageIndicator: {
    fontFamily: "Medium",
    color: C.muted,
    fontSize: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 28,
    gap: 10,
  },
  emptyText: {
    fontFamily: "Regular",
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
  },
  footer: {
    fontFamily: "Medium",
    color: C.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 28,
  },
  brandHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 12,
  marginBottom: 25,
},
brandLeft: {
  flexDirection: "row",
  alignItems: "center",
  gap: 9,
},
logo: {
  width: 36,
  height: 36,
  borderRadius: 11,
  backgroundColor: C.primary,
  alignItems: "center",
  justifyContent: "center",
},
brandName: {
  fontFamily: "Bold",
  fontSize: 21,
  color: C.text,
}
});