import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

import { useFonts } from "expo-font";

import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";

import {
  Home,
  Wallet,
  UserRound,
} from "lucide-react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import LoginScreen from "./src/screens/LoginScreen";
import OtpScreen from "./src/screens/OtpScreen";
import WalletScreen from "./src/screens/WalletScreen";
import WalletTab from "./src/screens/WalletTab";
import ProfileTab from "./src/screens/ProfileTab";
import CallScreen from "./src/screens/CallScreen";

import {
  startCall,
  CallResponse,
} from "./src/services/callService";

const C = {
  bg: "#F5F3EF",
  blue: "#2A5C8F",
  muted: "#858585",
  white: "#FFFFFF",
  border: "#E2DDD6",
};

export default function App() {
  const [fontsLoaded] = useFonts({
    Regular: DMSans_400Regular,
    Medium: DMSans_500Medium,
    SemiBold: DMSans_600SemiBold,
    Bold: DMSans_700Bold,
  });

  const [phoneNumber, setPhoneNumber] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  const [activeTab, setActiveTab] = useState("home");

  const [activeCall, setActiveCall] = useState<{
    callId: number;
    balance: number;
  } | null>(null);

  const [callResult, setCallResult] =
    useState<CallResponse | null>(null);

  const [startingCall, setStartingCall] = useState(false);
  const [callError, setCallError] = useState("");

  const handleStartCall = async () => {
    if (startingCall || activeCall) return;

    setStartingCall(true);
    setCallError("");
    setCallResult(null);

    try {
      const result = await startCall(2);

      setActiveCall({
        callId: result.callId,
        balance: result.balanceRupees,
      });
    } catch (error: any) {
      setCallError(error.message || "Unable to start call.");
    } finally {
      setStartingCall(false);
    }
  };

  const handleCallEnded = useCallback((result: CallResponse) => {
    setActiveCall(null);
    setCallResult(result);
  }, []);

  const signOut = async () => {
    await AsyncStorage.removeItem("token");

    setLoggedIn(false);
    setOtpSent(false);
    setPhoneNumber("");
    setDevOtp("");
    setActiveTab("home");
    setActiveCall(null);
    setCallResult(null);
    setCallError("");
  };

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={C.blue} />
      </View>
    );
  }

  // LOGIN
  if (!loggedIn && !otpSent) {
    return (
      <SafeAreaView style={styles.container}>
        <LoginScreen
          onOtpRequested={(phone, otp) => {
            setPhoneNumber(phone);
            setDevOtp(otp || "");
            setOtpSent(true);
          }}
        />
      </SafeAreaView>
    );
  }

  // OTP
  if (!loggedIn && otpSent) {
    return (
      <SafeAreaView style={styles.container}>
        <OtpScreen
          phoneNumber={phoneNumber}
          devOtp={devOtp}
          onBack={() => {
            setOtpSent(false);
            setDevOtp("");
          }}
          onVerified={() => {
            setLoggedIn(true);
            setActiveTab("home");
          }}
        />
      </SafeAreaView>
    );
  }

  // ACTIVE CALL
  if (activeCall) {
    return (
      <SafeAreaView style={styles.container}>
        <CallScreen
          callId={activeCall.callId}
          initialBalance={activeCall.balance}
          onCallEnded={handleCallEnded}
        />
      </SafeAreaView>
    );
  }

  // MAIN APPLICATION
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screen}>
        {activeTab === "home" && (
          <WalletScreen
            onStartCall={handleStartCall}
            startingCall={startingCall}
            callError={callError}
            callResult={callResult}
            onDismissCallResult={() => setCallResult(null)}
          />
        )}

        {activeTab === "wallet" && <WalletTab />}

        {activeTab === "profile" && (
          <ProfileTab
            phoneNumber={phoneNumber}
            onSignOut={signOut}
          />
        )}
      </View>

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab("home")}
        >
          <Home
            size={21}
            color={activeTab === "home" ? C.blue : C.muted}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "home" && styles.selected,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab("wallet")}
        >
          <Wallet
            size={21}
            color={activeTab === "wallet" ? C.blue : C.muted}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "wallet" && styles.selected,
            ]}
          >
            Wallet
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab("profile")}
        >
          <UserRound
            size={21}
            color={activeTab === "profile" ? C.blue : C.muted}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "profile" && styles.selected,
            ]}
          >
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  loading: {
    flex: 1,
    backgroundColor: C.bg,
    justifyContent: "center",
    alignItems: "center",
  },

  screen: {
    flex: 1,
  },

  bottomNav: {
    height: 68,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 5,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  navText: {
    fontFamily: "Medium",
    fontSize: 10,
    color: C.muted,
  },

  selected: {
    color: C.blue,
    fontFamily: "Bold",
  },
});